<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Support\RateCard;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class ShipmentController extends Controller
{
    public function stats(RateCard $rates): JsonResponse
    {
        return response()->json([
            'staff_current' => config('site.crew'),
            'staff_target' => 1000,
            'locations' => $rates->destinationCount(),
            'districts' => config('site.districts'),
            'sla_hours_min' => 4,
            'sla_hours_max' => 6,
            'narrative' => 'Carrying Happiness',
        ]);
    }

    /** Parcel status lives in the parcel system. This site has none to give. */
    public function track(string $trackingId): JsonResponse
    {
        return response()->json([
            'message' => 'Parcel status is in the parcel system.',
            'tracking_url' => config('seo.tracking_url'),
        ], 404);
    }

    public function districts(): JsonResponse
    {
        return response()->json(['districts' => $this->districtList()]);
    }

    public function ping(Request $request): JsonResponse
    {
        $data = $request->validate([
            'tracking_id' => 'required|string',
            'lat' => 'required|numeric',
            'lng' => 'required|numeric',
        ]);

        // broadcast(new RiderPing($data)); // wire to Reverb when configured
        return response()->json(['ok' => true, 'received' => $data]);
    }

    /** @return array<int,array{name:string,lat:float,lng:float}> */
    private function districtList(): array
    {
        return [
            ['name' => 'Kathmandu',   'lat' => 27.7172, 'lng' => 85.3240],
            ['name' => 'Lalitpur',    'lat' => 27.6588, 'lng' => 85.3247],
            ['name' => 'Bhaktapur',   'lat' => 27.6710, 'lng' => 85.4298],
            ['name' => 'Pokhara',     'lat' => 28.2096, 'lng' => 83.9856],
            ['name' => 'Chitwan',     'lat' => 27.5291, 'lng' => 84.3542],
            ['name' => 'Biratnagar',  'lat' => 26.4525, 'lng' => 87.2718],
            ['name' => 'Birgunj',     'lat' => 27.0104, 'lng' => 84.8770],
            ['name' => 'Butwal',      'lat' => 27.7000, 'lng' => 83.4486],
            ['name' => 'Dharan',      'lat' => 26.8147, 'lng' => 87.2769],
            ['name' => 'Janakpur',    'lat' => 26.7288, 'lng' => 85.9266],
            ['name' => 'Nepalgunj',   'lat' => 28.0500, 'lng' => 81.6167],
            ['name' => 'Hetauda',     'lat' => 27.4287, 'lng' => 85.0322],
            ['name' => 'Dhangadhi',   'lat' => 28.6833, 'lng' => 80.6000],
            ['name' => 'Itahari',     'lat' => 26.6650, 'lng' => 87.2718],
        ];
    }
}
