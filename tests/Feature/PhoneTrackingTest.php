<?php

namespace Tests\Feature;

use App\Models\Rate;
use App\Models\TrackingSetting;
use App\Models\User;
use App\Services\ParcelTracker;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Schema;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class PhoneTrackingTest extends TestCase
{
    use RefreshDatabase;

    private const KEY = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOP012345';

    protected function setUp(): void
    {
        parent::setUp();
        $this->withoutVite();
        Http::preventStrayRequests();
    }

    private function switchOn(): void
    {
        TrackingSetting::current()->update(['link' => 'https://books.test/api/parcel-tracking?key='.self::KEY, 'enabled' => true]);
    }

    public function test_the_page_is_as_before_until_it_is_switched_on(): void
    {
        $this->get('/track')->assertOk()->assertDontSee('id="track"', false)->assertSee('Open parcel tracking');
        $this->postJson('/api/v1/track/phone', ['phone' => '9812345678'])->assertNotFound();

        Schema::rename('tracking_settings', 'away');
        $this->get('/track')->assertOk()->assertDontSee('id="track"', false);
        Schema::rename('away', 'tracking_settings');

        $this->switchOn();
        $this->get('/track')->assertOk()->assertSee('id="track"', false)->assertSee('Open parcel tracking')
            ->assertDontSee('books.test')->assertDontSee(self::KEY);
    }

    public function test_it_asks_with_the_key_in_a_header_and_passes_on_only_what_is_meant_to_be_seen(): void
    {
        $this->switchOn();
        Rate::create(['to_location' => 'ILAM BAZAR', 'service_type' => 'express_home', 'base_rate' => 200, 'contact_number' => '9701000001']);
        Http::fake(['books.test/*' => Http::response(['read_at' => '2026-12-25T15:00:00Z', 'parcels' => [
            ['shop' => 'Girliyapa', 'step' => 'with_rider', 'status' => 'Ready to Deliver', 'partner' => null, 'since' => '2026-12-25', 'booked_on' => '2026-12-24', 'why' => null, 'until' => null, 'ncm_id' => '29681764', 'ncm_branch' => 'Ilam Bazar ', 'ncm_status' => 'Delivered', 'ncm_on' => '2026-12-25', 'customer' => 'Sita Secret',
                'journey' => [['step' => 'no_answer', 'status' => 'Call Not Received', 'at' => '2026-12-24T14:00', 'why' => 'phone_off', 'until' => null, 'by' => 'Ram Rider', 'note' => ['x']]]],
        ]])]);

        $this->postJson('/api/v1/track/phone', ['phone' => '+977 98-1234 5678'])->assertOk()
            ->assertExactJson(['read_at' => '2026-12-25T15:00:00Z', 'parcels' => [
                ['shop' => 'Girliyapa', 'step' => 'with_rider', 'status' => 'Ready to Deliver', 'partner' => null, 'since' => '2026-12-25', 'booked_on' => '2026-12-24', 'why' => null, 'until' => null,
                    'ncm_id' => '29681764', 'ncm_branch' => 'Ilam Bazar ', 'ncm_status' => 'Delivered', 'ncm_on' => '2026-12-25', 'ncm_phone' => '9701000001',
                    'journey' => [['step' => 'no_answer', 'status' => 'Call Not Received', 'at' => '2026-12-24T14:00', 'why' => 'phone_off', 'until' => null]]],
            ]]);
        Http::assertSent(fn ($r) => $r->url() === 'https://books.test/api/parcel-tracking'
            && $r->hasHeader('Authorization', 'Bearer '.self::KEY) && $r['phone'] === '9812345678');
    }

    public function test_numbers_are_understood_however_they_are_typed(): void
    {
        foreach (['9812345678', '+977-9812345678', '009779812345678', '09812345678', '९८१२३४५६७८', ' 98 1234 5678 '] as $typed) {
            $this->assertSame('9812345678', ParcelTracker::phone($typed), $typed);
        }
        foreach (['', '12345', '981234567', '98123456789', '8812345678', 'abc'] as $typed) {
            $this->assertNull(ParcelTracker::phone($typed), $typed);
        }
        $this->switchOn();
        $this->postJson('/api/v1/track/phone', ['phone' => '123'])->assertUnprocessable();
        $this->postJson('/api/v1/track/phone', ['phone' => ['x']])->assertUnprocessable();
        Http::assertNothingSent();
    }

    public function test_trouble_on_the_other_side_says_nothing_about_it(): void
    {
        $this->switchOn();
        Http::fake(['books.test/*' => Http::sequence()->push('<b>SQL error</b>', 500)->push(['message' => 'Not found.'], 404)->push('hello', 200)]);
        for ($i = 0; $i < 3; $i++) {
            $res = $this->postJson('/api/v1/track/phone', ['phone' => '9812345678'])->assertStatus(503);
            $this->assertStringNotContainsString('books.test', $res->getContent());
            $this->assertStringNotContainsString('SQL', $res->getContent());
        }
    }

    public function test_one_visitor_cannot_walk_through_numbers(): void
    {
        $this->switchOn();
        Http::fake(['books.test/*' => Http::response(['read_at' => null, 'parcels' => []])]);
        for ($i = 0; $i < 10; $i++) {
            $this->postJson('/api/v1/track/phone', ['phone' => '981234567'.$i])->assertOk();
        }
        $this->postJson('/api/v1/track/phone', ['phone' => '9812345670'])->assertTooManyRequests();
    }

    public function test_only_an_admin_sets_it_up_and_the_link_never_comes_back(): void
    {
        $this->getJson('/api/admin/tracking')->assertUnauthorized();
        Sanctum::actingAs(User::forceCreate(['name' => 'A', 'email' => 'a@example.test', 'password' => 'x', 'is_admin' => true]));

        foreach (['http://books.test/api/parcel-tracking?key='.self::KEY, 'https://books.test/other?key='.self::KEY, 'https://me@books.test/api/parcel-tracking?key='.self::KEY, 'https://books.test/api/parcel-tracking'] as $bad) {
            $this->patchJson('/api/admin/tracking', ['link' => $bad])->assertUnprocessable();
        }
        $res = $this->patchJson('/api/admin/tracking', ['link' => 'https://books.test/api/parcel-tracking?key='.self::KEY, 'enabled' => true])->assertOk();
        $res->assertExactJson(['data' => ['enabled' => true, 'has_link' => true, 'host' => 'books.test']]);
        $this->assertStringNotContainsString(self::KEY, DB::table('tracking_settings')->value('link'));

        Http::fake(['books.test/*' => Http::sequence()->push(['read_at' => null, 'parcels' => []])->push([], 404)]);
        $this->postJson('/api/admin/tracking/test')->assertExactJson(['ok' => true, 'read_at' => null]);
        $this->postJson('/api/admin/tracking/test')->assertExactJson(['ok' => false]);
    }
}
