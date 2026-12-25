<?php

namespace Tests\Feature;

use App\Models\Booking;
use App\Models\SlackSetting;
use App\Services\SlackNotification;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class SlackAlertTest extends TestCase
{
    use RefreshDatabase;

    public function test_the_pickup_alert_shows_the_time_in_nepal(): void
    {
        Http::fake();
        SlackSetting::current()->update(['webhook_url' => 'https://slack.test/hook', 'enabled' => true, 'notify_bookings' => true]);
        $this->travelTo('2026-12-25 14:50:16');
        $booking = Booking::create(['name' => 'Test', 'phone' => '9800000000', 'address' => 'Kathmandu', 'source' => 'website']);

        $this->assertTrue(SlackNotification::make()->notifyNewBooking($booking));
        Http::assertSent(fn ($r) => str_contains(json_encode($r['blocks'], JSON_UNESCAPED_UNICODE), 'Fri, Dec 25, 2026 8:35 PM'));
    }
}
