<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\TrackingSetting;
use App\Services\ParcelTracker;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PhoneTrackingController extends Controller
{
    /** A customer's parcels by mobile number. Posted, so the number stays out of addresses and logs. */
    public function __invoke(Request $request, ParcelTracker $tracker): JsonResponse
    {
        $settings = TrackingSetting::current();
        abort_unless($settings->ready(), 404);

        $typed = $request->input('phone');
        $phone = is_scalar($typed) ? ParcelTracker::phone((string) $typed) : null;
        if ($phone === null) {
            return response()->json(['message' => 'Please type a 10-digit mobile number that starts with 9.'], 422);
        }

        try {
            return response()->json($tracker->find($settings, $phone))->header('Cache-Control', 'no-store, private');
        } catch (\Throwable $e) {
            report($e);

            return response()->json(['message' => 'We can\'t look up parcels right now.'], 503);
        }
    }
}
