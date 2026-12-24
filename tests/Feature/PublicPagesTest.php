<?php

namespace Tests\Feature;

use App\Models\SiteContent;
use App\Support\PageMeta;
use App\Support\RateCard;
use App\Support\SiteText;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PublicPagesTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->withoutVite();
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

    public function test_the_only_phone_number_is_the_company_one_and_old_claims_are_gone(): void
    {
        foreach ($this->paths() as $path) {
            $html = $this->get($path)->getContent();
            preg_match_all('~tel:([+0-9-]+)~', $html, $m);
            $this->assertSame([config('seo.phone')], array_values(array_unique($m[1])), $path);
            $this->assertStringNotContainsString('30M', $html, $path);
            $this->assertStringNotContainsStringIgnoringCase('margin', strip_tags($html), "$path tells customers about our margin");
        }
    }

    public function test_the_text_is_in_the_page_before_any_script_runs(): void
    {
        $this->get('/')->assertSee('Rs 100')->assertSee('Pokhara')->assertSee('within 48 hours')->assertDontSee('id="root"', false);
        $this->get('/rates')->assertSee('Rs 100 for up to 3 kg');
        $this->get('/rates/international')->assertSee('NPR 3,840');
    }

    public function test_what_an_admin_typed_in_pages_and_modules_shows(): void
    {
        SiteContent::create(['page_slug' => 'home', 'content_key' => 'hero_title', 'type' => 'text', 'value' => 'Typed <b>here</b>']);
        SiteContent::create(['page_slug' => 'home', 'content_key' => 'hero_text', 'type' => 'text', 'value' => '']);

        $this->get('/')->assertSee('Typed <b>here</b>')->assertSee(app(SiteText::class)->for('home')['hero_text']);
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

    public function test_the_price_checker_uses_the_same_prices_as_the_rate_card(): void
    {
        $html = $this->get('/')->getContent();
        $city = app(RateCard::class)->city('pokhara');
        $this->assertStringContainsString('data-branch="'.$city['branch_rate'].'"', $html);

        $fiveKg = collect($city['table'])->firstWhere('kg', 5);
        $this->assertEquals($fiveKg['branch'], $city['branch_rate'] + (5 - $city['base_kg']) * $city['branch_extra']);
        $this->assertEquals($fiveKg['home'], $city['home_rate'] + (5 - $city['base_kg']) * $city['home_extra']);

        // The valley price is written in the script too.
        $valley = config('site.valley');
        $this->assertStringContainsString("inside_valley: { base_rate: {$valley['base']}, base_kg_limit: {$valley['kg']}, additional_kg_mode: 'flat', additional_kg_rate: {$valley['extra']} }", file_get_contents(resource_path('js/site.js')));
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
            'NPR '.$n('overweightAbove70kg').' for', 'divided by '.$n('volumetricDivisor'), 'NPR '.$n('nepalCustomsPerBoxNpr').' per box',
            'NPR '.$n('tiaPerKgNpr').' per kg', 'EUR '.$n('remoteAreaEur').' for', 'EUR '.$n('badAddressEur').' if', 'EUR '.$n('woodenBoxEur').' for',
            'NPR '.$n('dryMeatPerKgNpr').' per kg', 'USD '.$n('fraSurchargeUsd').' extra', $n('weightLimitEuropeKg').' kg to the UK',
            $n('weightLimitUsCanadaKg').' kg to the USA', $n('weightLimitAustraliaKg').' kg to Australia',
        ] as $said) {
            $this->assertStringContainsString($said, $html);
        }
        foreach (['1 April 2026', '20 September 2026'] as $date) {
            $this->assertStringContainsString("effectiveFrom: '$date'", $js);
            $this->assertStringContainsString($date, $html);
        }
    }
}
