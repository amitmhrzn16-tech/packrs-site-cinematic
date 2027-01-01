<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

/** The chat in the corner: off until it is connected, and it passes on only what the answer needs. */
class ChatTest extends TestCase
{
    use RefreshDatabase;

    private const SAY = ['visitor' => 'visitor-0000000000000001', 'text' => 'Namaste', 'page' => '/rates'];

    protected function setUp(): void
    {
        parent::setUp();
        Cache::flush();
        config(['services.marketing.chat_url' => 'https://marketing.test/chat', 'services.marketing.webhook_secret' => 'made-up']);
    }

    public function test_without_its_address_there_is_no_chat(): void
    {
        Http::fake();
        config(['services.marketing.chat_url' => null]);
        $this->postJson('/api/v1/chat', self::SAY)->assertStatus(503);
        $this->assertStringNotContainsString('chat-open', $this->blade('@includeWhen(\App\Http\Controllers\Api\V1\ChatController::isOn(), "partials.chat")', ['lang' => 'en']));
        Http::assertNothingSent();
    }

    public function test_a_message_goes_signed_and_without_address_or_browser(): void
    {
        Http::fake(['marketing.test/*' => Http::response(['reply' => 'Hello', 'taps' => ['A'], 'stage' => 'asking', 'secret' => 'x'])]);
        $this->postJson('/api/v1/chat', self::SAY + ['more' => 'x'])->assertOk()->assertExactJson(['reply' => 'Hello', 'taps' => ['A'], 'stage' => 'asking']);
        Http::assertSent(fn ($r) => $r->header('X-Packrs-Signature')[0] === 'sha256='.hash_hmac('sha256', $r->body(), 'made-up') && array_keys($r->data()) === ['visitor', 'text', 'page']);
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
}
