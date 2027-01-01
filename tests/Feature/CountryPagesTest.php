<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class CountryPagesTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->withoutVite();
        Http::fake(['*/api/open-jobs' => Http::response(['data' => []])]);
        // A page may be waiting for its day, so look once every one of them shows.
        $this->travelTo(Carbon::parse(collect(config('countries'))->max('date').' 12:00', 'Asia/Kathmandu'));
    }

    public function test_every_country_page_opens_and_is_linked(): void
    {
        $from = $this->get('/rates/international')->getContent();
        $map = $this->get('/sitemap.xml')->getContent();
        foreach (config('countries') as $slug => $country) {
            $html = $this->get("/rates/international/$slug")->assertOk()->getContent();
            $this->assertStringContainsString('<title>'.e($country['title']).'</title>', $html);
            $this->assertSame(1, substr_count($html, '<h1'), $slug);
            $this->assertStringContainsString("/rates/international/$slug\"", $from);
            $this->assertStringContainsString("/rates/international/$slug<", $map);
            preg_match_all('~tel:([+0-9-]+)~', $html, $m);
            $this->assertSame([config('seo.phone')], array_values(array_unique($m[1])));
        }
        $this->get('/rates/international/nowhere')->assertNotFound();
    }

    public function test_the_usa_prices_match_the_lists_the_calculator_uses(): void
    {
        $eco = file_get_contents(resource_path('js/lib/economyRates.js'));
        $dhl = file_get_contents(resource_path('js/lib/internationalRates.js'));
        $food = $this->route($eco, 'USFOOD');
        $dry = $this->route($eco, 'USDDP');

        foreach (config('countries.usa.prices') as $kg => [$withFood, $nonFood, $express]) {
            $this->assertSame($food($kg), $withFood, "$kg kg, food");
            $this->assertSame($dry($kg) ?? 'From 16 kg', $nonFood, "$kg kg, non-food");

            $this->assertSame($this->express($dhl, 'zone6', $kg), $express, "$kg kg, express");
        }
        $this->get('/rates/international/usa')->assertSee('Rs '.number_format($food(16) - $dry(16)).' less');
        $this->assertSame(1, preg_match('~DOCUMENT_BASE = \{[^}]*zone6: (\d+)~', $dhl, $m));
        $this->get('/rates/international/usa')->assertSee('from Rs '.number_format((int) $m[1]).' for up to 0.5 kg');
    }

    public function test_australia_opens_on_its_day_and_matches_the_lists(): void
    {
        $path = '/rates/international/australia';
        $this->travelTo(Carbon::parse('2027-01-04 23:59:59', 'Asia/Kathmandu'));
        $this->get($path)->assertNotFound();
        $this->get('/rates/international')->assertDontSee($path);
        $this->get('/sitemap.xml')->assertDontSee($path);
        $this->travelTo(Carbon::parse('2027-01-05 00:00:00', 'Asia/Kathmandu'));
        $page = $this->get($path)->assertOk();

        $dhl = file_get_contents(resource_path('js/lib/internationalRates.js'));
        $eco = $this->route(file_get_contents(resource_path('js/lib/economyRates.js')), 'AUS');
        foreach (config('countries.australia.prices') as $kg => $row) {
            $this->assertSame([$eco($kg), $this->express($dhl, 'zone4', $kg)], $row, "$kg kg");
        }
        $this->assertSame(1, preg_match('~DOCUMENT_BASE = \{[^}]*zone4: (\d+)~', $dhl, $m));
        $page->assertSee('Documents cost Rs '.number_format((int) $m[1]))
            ->assertSee('9 kg costs Rs '.number_format($eco(9)).' and 10 kg costs Rs '.number_format($eco(10)))
            ->assertSee('19 kg costs Rs '.number_format($eco(19) - $eco(20)).' more than 20 kg');
    }

    /** The Express price of a whole number of kg to one zone. */
    private function express(string $js, string $zone, int $kg): int
    {
        if (preg_match("~weight_kg: $kg, .*?$zone: (\\d+)~", $js, $m)) {
            return (int) $m[1];
        }
        preg_match_all("~max: ([\\d.]+), .*?$zone: (\\d+)~", $js, $tiers, PREG_SET_ORDER);

        return $kg * (int) collect($tiers)->first(fn ($t) => $kg <= (float) $t[1])[2];
    }

    /** The price of a whole number of kg on one Economy service. */
    private function route(string $js, string $code): callable
    {
        $this->assertSame(1, preg_match("~\\b$code: \\{.*?rates: (null|\\[[^]]*\\]),.*?perKg: (\\[\\[.*?\\]\\]),~s", $js, $m), $code);
        [$rates, $perKg] = [json_decode($m[1]), json_decode($m[2])];

        return function (int $kg) use ($rates, $perKg): ?int {
            if ($rates && $kg <= 5) {
                return $rates[$kg - 1];
            }
            $band = collect($perKg)->last(fn ($b) => $b[0] <= $kg);

            return $band ? $kg * $band[1] : null;
        };
    }
}
