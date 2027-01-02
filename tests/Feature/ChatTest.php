<?php

namespace Tests\Feature;

use App\Models\Booking;
use App\Models\MarketingSetting;
use App\Models\User;
use App\Services\MarketingLeadDispatcher;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

/** The chat in the corner: off until it is connected, and it passes on only what the answer needs. */
class ChatTest extends TestCase
{
    use RefreshDatabase;

    private const KEY = 'aaaaaaaaaabbbbbbbbbbccccccccccddddddddddeeeeeeee';

    private const SAY = ['visitor' => 'visitor-0000000000000001', 'text' => 'Namaste', 'page' => '/rates'];

    protected function setUp(): void
    {
        parent::setUp();
        Cache::flush();
        MarketingSetting::current()->update(['link' => 'https://marketing.test/api/webhooks/leads/chat?key='.self::KEY]);
    }

    public function test_without_its_address_there_is_no_chat(): void
    {
        Http::fake();
        MarketingSetting::current()->update(['link' => null]);
        $this->postJson('/api/v1/chat', self::SAY)->assertStatus(503);
        $this->assertStringNotContainsString('chat-open', $this->blade('@includeWhen(\App\Http\Controllers\Api\V1\ChatController::isOn(), "partials.chat")', ['lang' => 'en']));
        Http::assertNothingSent();
    }

    public function test_a_message_goes_signed_and_without_address_or_browser(): void
    {
        Http::fake(['marketing.test/*' => Http::response(['reply' => 'Hello', 'taps' => ['A'], 'stage' => 'asking', 'secret' => 'x'])]);
        $this->postJson('/api/v1/chat', self::SAY + ['more' => 'x'])->assertOk()->assertExactJson(['reply' => 'Hello', 'taps' => ['A'], 'stage' => 'asking']);
        Http::assertSent(fn ($r) => $r->header('X-Packrs-Signature')[0] === 'sha256='.hash_hmac('sha256', $r->body(), self::KEY) && array_keys($r->data()) === ['visitor', 'text', 'page']);
    }

    public function test_when_marketing_switches_it_off_it_goes_for_five_minutes(): void
    {
        Http::fake(['marketing.test/*' => Http::response([], 503)]);
        $this->postJson('/api/v1/chat', self::SAY)->assertStatus(503);
        $this->postJson('/api/v1/chat', self::SAY)->assertStatus(503);
        Http::assertSentCount(1);
        $this->travel(6)->minutes();
        $this->postJson('/api/v1/chat', self::SAY);
        Http::assertSentCount(2);
    }

    public function test_odd_messages_are_refused(): void
    {
        Http::fake();
        foreach ([['visitor' => 'x'], ['text' => ''], ['text' => str_repeat('a', 501)], ['page' => 'https://evil.test']] as $x) {
            $this->postJson('/api/v1/chat', $x + self::SAY)->assertUnprocessable();
        }
        Http::assertNothingSent();
    }

    public function test_one_visitor_cannot_flood_it(): void
    {
        Http::fake(['marketing.test/*' => Http::response(['reply' => 'Hello', 'taps' => [], 'stage' => 'asking'])]);
        foreach (range(1, 20) as $i) {
            $this->postJson('/api/v1/chat', self::SAY)->assertOk();
        }
        $this->postJson('/api/v1/chat', self::SAY)->assertStatus(429);
    }

    public function test_a_pickup_request_goes_to_marketing_by_the_same_link(): void
    {
        Http::fake();
        $b = Booking::create(['name' => 'Test', 'phone' => '9800000000', 'address' => 'Kathmandu', 'source' => 'website']);
        $this->assertTrue(MarketingLeadDispatcher::make()->dispatch($b));
        Http::assertSent(fn ($r) => $r->url() === 'https://marketing.test/api/webhooks/leads/website' && $r->header('X-Packrs-Signature')[0] === 'sha256='.hash_hmac('sha256', $r->body(), self::KEY));
        MarketingSetting::current()->update(['link' => null]);
        $this->assertFalse(MarketingLeadDispatcher::make()->dispatch($b));
    }

    public function test_only_an_admin_connects_it_and_the_link_never_comes_back(): void
    {
        $this->getJson('/api/admin/marketing')->assertUnauthorized();
        Sanctum::actingAs(User::forceCreate(['name' => 'A', 'email' => 'a@example.test', 'password' => 'x', 'is_admin' => true]));
        foreach (['', 'http://marketing.test/api/webhooks/leads/chat?key='.self::KEY, 'https://marketing.test/other?key='.self::KEY, 'https://marketing.test/api/webhooks/leads/chat?key=short'] as $bad) {
            $this->patchJson('/api/admin/marketing', ['link' => $bad])->assertUnprocessable();
        }
        $res = $this->patchJson('/api/admin/marketing', ['link' => 'https://marketing.test/api/webhooks/leads/chat?key='.self::KEY])->assertOk()->assertJson(['data' => ['has_link' => true, 'host' => 'marketing.test', 'chat_enabled' => true]]);
        $this->assertStringNotContainsString(self::KEY, $res->getContent());
        $this->assertStringNotContainsString(self::KEY, json_encode(\Illuminate\Support\Facades\DB::table('marketing_settings')->get()));
        Http::fake(['marketing.test/*' => Http::sequence()->push(['ok' => true, 'chat' => true])->push([], 401)]);
        $this->postJson('/api/admin/marketing/test')->assertExactJson(['ok' => true, 'chat' => true]);
        $this->postJson('/api/admin/marketing/test')->assertExactJson(['ok' => false, 'chat' => false]);
        $this->assertTrue(\App\Http\Controllers\Api\V1\ChatController::isOn());
        $this->patchJson('/api/admin/marketing', ['chat_enabled' => false])->assertOk();
        $this->assertFalse(\App\Http\Controllers\Api\V1\ChatController::isOn());
    }
}
