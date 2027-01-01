<?php

namespace Tests\Feature;

use App\Support\RateCard;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class GuidesTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->withoutVite();
        Http::fake(['*/api/open-jobs' => Http::response(['data' => []])]);
        // A guide may be waiting for its day, so look once every one of them shows.
        $this->travelTo(Carbon::parse(collect(config('guides'))->max('date').' 12:00', 'Asia/Kathmandu'));
    }

    public function test_every_guide_opens_and_is_listed(): void
    {
        $list = $this->get('/guides')->assertOk()->getContent();
        $map = $this->get('/sitemap.xml')->getContent();
        $this->assertStringContainsString('/guides<', $map);

        foreach (config('guides') as $slug => $guide) {
            $html = $this->get("/guides/$slug")->assertOk()->getContent();
            $this->assertStringContainsString('<title>'.e($guide['title']).'</title>', $html);
            $this->assertSame(1, substr_count($html, '<h1'), $slug);
            $this->assertStringContainsString('"@type":"Article"', $html);
            $this->assertFileExists(public_path("scenes/{$guide['scene']}.webp"));
            $this->assertStringNotContainsString('<table>', $html);
            $this->assertStringContainsString("/guides/$slug\"", $list);
            $this->assertStringContainsString("/guides/$slug<", $map);

            preg_match_all('~href="(/[^"#?]*)~', $html, $m);
            foreach (array_unique($m[1]) as $href) {
                is_file(public_path($href)) || $this->get($href)->assertOk();
            }
        }
        $this->get('/guides/no-such-guide')->assertNotFound();
    }

    public function test_the_prices_in_the_guide_match_the_rate_list(): void
    {
        $rates = app(RateCard::class);
        foreach (['pokhara' => [120, 170], 'chitwan' => [120, 170], 'butwal' => [120, 170], 'biratnagar' => [120, 170],
            'dharan' => [170, 220], 'birgunj' => [170, 220], 'nepalgunj' => [170, 220], 'dhangadhi' => [170, 220]] as $city => [$branch, $home]) {
            $row = $rates->city($city);
            $this->assertEquals([$branch, $home, 2], [$row['branch_rate'], $row['home_rate'], $row['base_kg']], $city);
        }
        $this->assertEquals([240, 480], collect($rates->city('pokhara')['table'])->whereIn('kg', [3, 5])->pluck('branch')->all());
    }

    public function test_a_guide_shows_from_its_own_day_in_kathmandu(): void
    {
        $slug = 'branch-pickup-or-home-delivery';
        $seen = fn () => [
            $this->get("/guides/$slug")->status(),
            str_contains($this->get('/guides')->getContent(), $slug),
            str_contains($this->get('/guides/courier-charges-in-nepal-per-kg')->getContent(), $slug),
            str_contains($this->get('/sitemap.xml')->getContent(), $slug),
        ];

        $this->travelTo(Carbon::parse('2027-01-02 23:59:59', 'Asia/Kathmandu'));
        $this->assertSame([404, false, false, false], $seen());
        $this->travelTo(Carbon::parse('2027-01-03 00:00:00', 'Asia/Kathmandu'));
        $this->assertSame([200, true, true, true], $seen());
        $this->get('/guides/cash-on-delivery-or-advance-payment')->assertNotFound();
    }

    public function test_the_branch_and_home_table_matches_the_rate_list(): void
    {
        $rates = app(RateCard::class);
        $page = $this->get('/guides/branch-pickup-or-home-delivery');
        foreach ([2 => 'Up to 2 kg', 3 => '3 kg', 5 => '5 kg'] as $kg => $name) {
            $cells = [$name];
            foreach (['pokhara', 'dhangadhi'] as $city) {
                $row = $rates->city($city);
                $at = $kg === 2 ? ['branch' => $row['branch_rate'], 'home' => $row['home_rate']] : collect($row['table'])->firstWhere('kg', $kg);
                array_push($cells, 'Rs '.(int) $at['branch'], 'Rs '.(int) $at['home']);
            }
            $page->assertSeeInOrder(array_map(fn ($c) => "<td>$c</td>", $cells), false);
        }
    }
}
