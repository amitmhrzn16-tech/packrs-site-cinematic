<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

/**
 * POST /api/v1/chat: one message from the chat in the corner. Marketing's Lead agent writes the
 * answer. It gets the words, the page and a random word for the visit, never an address or a browser.
 */
class ChatController extends Controller
{
    private const RESTS = 'chat.rests';

    /** The button shows only when the chat is connected and wasn't found switched off a moment ago. */
    public static function isOn(): bool
    {
        return filled(config('services.marketing.chat_url')) && filled(config('services.marketing.webhook_secret')) && ! Cache::has(self::RESTS);
    }

    public function __invoke(Request $request): JsonResponse
    {
        $data = $request->validate([
            'visitor' => ['required', 'string', 'regex:/^[A-Za-z0-9\-]{20,64}$/'],
            'text' => ['required', 'string', 'max:500'],
            'page' => ['nullable', 'string', 'max:190', 'regex:~^/[A-Za-z0-9/_\-]*$~'],
        ]);
        $resting = response()->json(['message' => 'The chat rests just now.'], 503);
        if (! self::isOn()) {
            return $resting;
        }

        $body = json_encode($data, JSON_UNESCAPED_UNICODE);
        try {
            $res = Http::acceptJson()->timeout(8)
                ->withHeaders(['X-Packrs-Signature' => 'sha256='.hash_hmac('sha256', $body, (string) config('services.marketing.webhook_secret'))])
                ->withBody($body, 'application/json')->post(config('services.marketing.chat_url'));
        } catch (\Throwable $e) {
            Log::warning('chat.not_reached', ['error' => $e->getMessage()]);

            return $resting;
        }
        if ($res->status() === 503) {
            Cache::put(self::RESTS, true, now()->addMinutes(5));
        }
        if (! $res->successful() || ! is_array($res->json('taps'))) {
            Log::warning('chat.no_answer', ['status' => $res->status()]);

            return $resting;
        }

        return response()->json(['reply' => $res->json('reply'), 'taps' => $res->json('taps'), 'stage' => $res->json('stage')]);
    }
}
