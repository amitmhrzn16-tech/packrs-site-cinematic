<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\TrackingSetting;
use App\Services\ParcelTracker;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class TrackingSettingsController extends Controller
{
    public function show(): JsonResponse
    {
        return $this->answer(TrackingSetting::current());
    }

    public function update(Request $request): JsonResponse
    {
        $data = $request->validate([
            'link' => ['sometimes', 'required', 'string', 'max:500', 'regex:~^https://[^/?#@\s]+/api/parcel-tracking\?key=[A-Za-z0-9]{40,}$~'],
            'enabled' => ['sometimes', 'boolean'],
        ], ['link.regex' => 'That is not a tracking link. Make one in the accounting app under DMS Sync and paste all of it.']);

        $settings = TrackingSetting::current();
        $settings->fill($data)->save();

        return $this->answer($settings->fresh());
    }

    /** Asks once, with a number nobody has, so the admin sees that the two apps can talk. */
    public function test(ParcelTracker $tracker): JsonResponse
    {
        try {
            return response()->json(['ok' => true, 'read_at' => $tracker->find(TrackingSetting::current(), '9000000000')['read_at']]);
        } catch (\Throwable $e) {
            report($e);

            return response()->json(['ok' => false]);
        }
    }

    /** The link itself never goes back to the browser. */
    private function answer(TrackingSetting $s): JsonResponse
    {
        return response()->json(['data' => ['enabled' => (bool) $s->enabled, 'has_link' => filled($s->link), 'host' => $s->host()]]);
    }
}
