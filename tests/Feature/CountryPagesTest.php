<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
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

            if (preg_match("~weight_kg: $kg, .*?zone6: (\\d+)~", $dhl, $m)) {
                $this->assertSame((int) $m[1], $express, "$kg kg, express");
            } else {
                preg_match_all('~max: ([\d.]+), .*?zone6: (\d+)~', $dhl, $tiers, PREG_SET_ORDER);
                $tier = collect($tiers)->first(fn ($t) => $kg <= (float) $t[1]);
                $this->assertSame($kg * (int) $tier[2], $express, "$kg kg, express");
            }
        }
        $this->get('/rates/international/usa')->assertSee('Rs '.number_format($food(16) - $dry(16)).' less');
        $this->assertSame(1, preg_match('~DOCUMENT_BASE = \{[^}]*zone6: (\d+)~', $dhl, $m));
        $this->get('/rates/international/usa')->assertSee('from Rs '.number_format((int) $m[1]).' for up to 0.5 kg');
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
