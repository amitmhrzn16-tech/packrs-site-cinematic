<?php

namespace Tests\Feature;

use App\Support\RateCard;
use Illuminate\Foundation\Testing\RefreshDatabase;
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
}
