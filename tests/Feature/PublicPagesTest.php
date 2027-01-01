<?php

namespace Tests\Feature;

use App\Models\SiteContent;
use App\Support\PageMeta;
use App\Support\RateCard;
use App\Support\SiteText;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class PublicPagesTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->withoutVite();
        Http::fake(['*/api/open-jobs' => Http::response(['data' => []])]);
    }

    /** Every public address, city pages included. */
    private function paths(): array
    {
        return [
            ...array_keys(app(PageMeta::class)->all()),
            '/delivery', '/online-business-delivery', '/ne', '/privacy-policy',
            ...app(RateCard::class)->cities()->pluck('path')->all(),
        ];
    }

    public function test_every_link_on_the_site_opens(): void
    {
        $links = [];
        foreach ($this->paths() as $path) {
            $html = $this->get($path)->assertOk()->getContent();
            $this->assertSame(1, substr_count($html, '<h1'), $path);
            preg_match_all('~href="(/[^"#?]*)~', $html, $m);
            foreach ($m[1] as $href) {
                $links[$href] = $path;
            }
        }
        foreach ($links as $href => $from) {
            if (is_file(public_path($href))) {
                continue;
            }
            $this->assertSame(200, $this->get($href)->getStatusCode(), "$href, linked from $from");
        }
    }

    public function test_the_only_phone_number_is_the_company_one(): void
    {
        foreach ($this->paths() as $path) {
            preg_match_all('~tel:([+0-9-]+)~', $this->get($path)->getContent(), $m);
            $this->assertSame([config('seo.phone')], array_values(array_unique($m[1])), $path);
        }
    }

    public function test_the_text_is_in_the_page_before_any_script_runs(): void
    {
        $this->get('/')->assertSee('KTM VALLEY.')->assertSee('CASH COLLECTED.')->assertSee('Rs 100')->assertDontSee('id="root"', false);
        $this->get('/rates')->assertSee('What will it cost?')->assertSee('Rs 100 for up to 3 kg');
        $this->get('/rates/international')->assertSee('NPR 3,840');
    }

    public function test_every_text_an_admin_can_edit_changes_its_page(): void
    {
        foreach (app(SiteText::class)->schema() as $slug => $page) {
            foreach ($page['fields'] as $i => $field) {
                SiteContent::create(['page_slug' => $slug, 'content_key' => $field['key'], 'type' => 'text', 'value' => "typed-$slug-$i."]);
            }
            $html = $this->get($slug === 'home' ? '/' : "/$slug")->getContent();
            foreach ($page['fields'] as $i => $field) {
                $this->assertStringContainsString("typed-$slug-$i.", $html, "$slug: {$field['key']}");
            }
        }
    }

    public function test_what_google_reads_about_the_company_is_valid(): void
    {
        preg_match('~<script type="application/ld\+json">(.*?)</script>~s', $this->get('/')->getContent(), $m);
        $this->assertSame('https://schema.org', json_decode($m[1], true, flags: JSON_THROW_ON_ERROR)['@context'] ?? null);
    }

    public function test_what_an_admin_typed_in_pages_and_modules_shows(): void
    {
        SiteContent::create(['page_slug' => 'home', 'content_key' => 'z0_title_line1', 'type' => 'text', 'value' => 'Typed <b>here</b>']);
        SiteContent::create(['page_slug' => 'home', 'content_key' => 'z0_subtitle', 'type' => 'text', 'value' => '']);

        $this->get('/')->assertSee('Typed <b>here</b>')->assertSee(app(SiteText::class)->for('home')['z0_subtitle']);
    }

    public function test_the_pickup_form_sends_what_the_booking_address_accepts(): void
    {
        $html = $this->get('/book')->getContent();
        foreach (['name', 'phone', 'address', 'business_type', 'volume', 'business_registered', 'notes'] as $field) {
            $this->assertStringContainsString("name=\"$field\"", $html);
        }

        $this->postJson('/api/v1/bookings', [
            'name' => 'Test', 'phone' => '9800000000', 'address' => 'Thamel', 'business_registered' => false,
            'business_type' => config('site.business_types.0'), 'avg_volume' => config('site.volumes.0'), 'notes' => null,
        ])->assertCreated();
        $this->assertDatabaseHas('bookings', ['name' => 'Test', 'avg_volume' => config('site.volumes.0')]);
    }

    public function test_the_front_page_map_uses_the_rate_card_prices(): void
    {
        preg_match('~data-cities="([^"]+)"~', $this->get('/')->getContent(), $m);
        $pins = collect(json_decode(html_entity_decode($m[1], ENT_QUOTES), true));
        $this->assertCount(count(config('seo.cities')), $pins);
        $city = app(RateCard::class)->city('pokhara');
        $pin = $pins->firstWhere('name', 'Pokhara');
        $this->assertEquals([$city['branch_rate'], $city['home_rate'], $city['path']], [$pin['branch'], $pin['home'], $pin['path']]);
    }

    public function test_the_words_and_the_prices_agree_on_extra_kilos(): void
    {
        $city = app(RateCard::class)->city('pokhara');
        $table = collect($city['table'])->pluck('branch', 'kg');
        $this->assertEquals($city['branch_rate'] * 4, $table[5]); // 2 kg, then 3 more at the full price
        $this->get('/delivery')->assertSee('plus 3 × Rs '.number_format($city['branch_rate']).', which is Rs '.number_format($table[5]));
        foreach (['/rates', '/delivery', '/ne'] as $path) {
            $this->assertDoesNotMatchRegularExpression('~costs half|आधा लाग्छ~u', $this->get($path)->getContent(), $path);
        }
    }

    public function test_the_front_page_has_its_five_pictures(): void
    {
        foreach (range(1, 5) as $n) {
            $this->assertFileExists(public_path("ride/$n-tall.webp"));
            $this->assertFileExists(public_path("ride/$n-wide.webp"));
        }
    }

    public function test_every_page_has_its_own_scene_and_its_picture(): void
    {
        $scenes = $pictures = [];
        foreach ($this->paths() as $path) {
            if ($path === '/') {
                continue;
            }
            $this->assertSame(1, preg_match('~class="set" data-scene="([a-z-]+)".*?src="/scenes/([a-z-]+)\.webp\?v=\w+"~s', $this->get($path)->getContent(), $m), $path);
            $this->assertFileExists(public_path("scenes/$m[1].bin"));
            $this->assertFileExists(public_path("scenes/$m[2].webp"));
            $pictures[] = $m[2];
            $scenes[$m[1]][] = $path;
        }
        // The picture shows the 3D's first moment, so a city's has its own name on the sign.
        $this->assertSame(array_unique($pictures), $pictures);
        foreach ($scenes as $scene => $paths) {
            // City pages share three kinds of land, each with the city's own name on the sign.
            if (! str_starts_with($scene, 'city-')) {
                $this->assertCount(1, $paths, $scene);
            }
        }
        foreach (['home-1', 'home-2', 'home-3', 'home-5', 'lost'] as $scene) {
            $this->assertFileExists(public_path("scenes/$scene.bin"));
        }
    }

    public function test_international_extras_match_the_price_list_the_calculator_uses(): void
    {
        $html = html_entity_decode($this->get('/rates/international')->getContent(), ENT_QUOTES);
        $js = file_get_contents(resource_path('js/lib/internationalRates.js')).file_get_contents(resource_path('js/lib/economyRates.js'));
        $n = function (string $key) use ($js): string {
            $this->assertSame(1, preg_match("~\\b$key: '?([\\d.]+)~", $js, $m), $key);

            return number_format((float) $m[1]);
        };

        foreach ([
            'NPR '.$n('customsPerBoxAbove10kg').' per box', 'NPR '.$n('remoteArea').' extra', 'NPR '.$n('badAddressPerShipment').' per shipment',
            'NPR '.$n('overweightAbove70kg').' for', '÷ '.$n('volumetricDivisor'), 'NPR '.$n('nepalCustomsPerBoxNpr').' per box',
            'NPR '.$n('tiaPerKgNpr').' per kg', 'EUR '.$n('remoteAreaEur').' on', 'EUR '.$n('badAddressEur').' if', 'EUR '.$n('woodenBoxEur').' extra',
            'NPR '.$n('jpDeliveryCustomsPerBoxNpr').' per box', 'NPR '.$n('meatPerKgNpr').' per kg', 'NPR '.$n('gheePerBottleNpr').' per bottle', 'USD '.$n('fraSurchargeUsd').' extra', $n('weightLimitEuropeKg').' kg to the UK',
            $n('weightLimitUsCanadaKg').' kg to the USA', $n('weightLimitAustraliaKg').' kg to Australia',
            $n('weightLimitKoreaKg').' kg to South Korea', $n('weightLimitUaeMalaysiaKg').' kg to Malaysia',
        ] as $said) {
            $this->assertStringContainsString($said, $html);
        }
        foreach (['1 April 2026', '1 January 2027'] as $date) {
            $this->assertStringContainsString("effectiveFrom: '$date'", $js);
            $this->assertStringContainsString($date, $html);
        }
    }
}
