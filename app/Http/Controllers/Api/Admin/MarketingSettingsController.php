<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\MarketingSetting;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;

class MarketingSettingsController extends Controller
{
    public function show(): JsonResponse
    {
        return $this->answer(MarketingSetting::current());
    }

    public function update(Request $request): JsonResponse
    {
        $data = $request->validate([
            'link' => ['sometimes', 'required', 'string', 'max:500', 'regex:~^https://[^/?#@\s]+/api/webhooks/leads/chat\?key=[A-Za-z0-9]{40,}$~'],
            'chat_enabled' => ['sometimes', 'boolean'],
        ], ['link.regex' => 'That is not a website chat link. Make one in the marketing app, under Lead agent, Website chat, and paste all of it.']);
        $s = MarketingSetting::current();
        $s->fill($data)->save();
        Cache::forget('chat.rests');

        return $this->answer($s->fresh());
    }

    /** Asks the marketing app whether it knows this key. It starts no chat. */
    public function test(): JsonResponse
    {
        $s = MarketingSetting::current();
        try {
            $body = json_encode(['check' => true]);
            $res = Http::acceptJson()->timeout(8)->withHeaders(['X-Packrs-Signature' => 'sha256='.hash_hmac('sha256', $body, $s->key())])
                ->withBody($body, 'application/json')->post((string) $s->chatUrl());

            return response()->json(['ok' => $res->successful() && $res->json('ok') === true, 'chat' => (bool) $res->json('chat')]);
        } catch (\Throwable $e) {
            report($e);

            return response()->json(['ok' => false, 'chat' => false]);
        }
    }

    /** The link itself never goes back to the browser. */
    private function answer(MarketingSetting $s): JsonResponse
    {
        return response()->json(['data' => ['chat_enabled' => (bool) $s->chat_enabled, 'has_link' => filled($s->link), 'host' => $s->host()]]);
    }
}
