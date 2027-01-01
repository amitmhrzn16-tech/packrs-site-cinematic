<?php

namespace Tests\Feature;

use App\Models\Rate;
use App\Models\SeoSetting;
use App\Support\PageMeta;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class SearchPagesTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->withoutVite();
        Http::fake(['*/api/open-jobs' => Http::response(['data' => []])]);
    }

    public function test_every_page_has_its_own_title_description_and_heading_in_the_first_html(): void
    {
        $titles = [];
        $descriptions = [];

        foreach (app(PageMeta::class)->all() as $path => $page) {
            $html = $this->get($path)->assertOk()->getContent();
            $this->assertStringContainsString('<title>'.e($page['title']).'</title>', $html, $path);
            $this->assertStringContainsString('<link rel="canonical" href="https://packrscourier.com.np'.$path.'">', $html, $path);
            $this->assertSame(1, substr_count($html, '<h1'), $path);
            $titles[] = $page['title'];
            $descriptions[] = $page['description'];
        }

        $this->assertSame($titles, array_unique($titles));
        $this->assertSame($descriptions, array_unique($descriptions));
    }

    public function test_unknown_addresses_are_not_found(): void
    {
        $this->get('/no-such-page')->assertNotFound()->assertSee('noindex', false);
        $this->get('/delivery/kathmandu-to-nowhere')->assertNotFound();
    }

    public function test_admin_pages_load_and_stay_out_of_search(): void
    {
        $this->get('/admin/login')->assertOk()->assertSee('noindex', false);
    }

    public function test_city_pages_show_the_rate_card_price(): void
    {
        $this->get('/delivery/kathmandu-to-pokhara')->assertOk()
            ->assertSee('Courier from Kathmandu to Pokhara')
            ->assertSee('Rs 120')->assertSee('Rs 170');

        foreach (array_keys(config('seo.cities')) as $slug) {
            $this->get("/delivery/kathmandu-to-$slug")->assertOk();
        }
    }

    public function test_city_pages_follow_a_price_changed_in_admin(): void
    {
        foreach (['express_branch' => 130, 'express_home' => 185] as $service => $price) {
            Rate::create([
                'from_location' => 'KATHMANDU', 'to_location' => 'POKHARA', 'service_type' => $service,
                'base_rate' => $price, 'base_kg_limit' => 2,
                'additional_kg_mode' => 'half_base', 'additional_kg_rate' => 0, 'active' => true,
            ]);
        }

        $this->get('/delivery/kathmandu-to-pokhara')->assertSee('Rs 130')->assertSee('Rs 185');
        $this->getJson('/api/v1/city-rates')->assertJsonCount(1)->assertJsonPath('0.branch_rate', 130);
    }

    public function test_what_an_admin_typed_wins(): void
    {
        SeoSetting::create(['page_slug' => 'rates', 'meta_title' => 'Typed by an admin']);

        $this->get('/rates')->assertSee('<title>Typed by an admin</title>', false);
    }

    public function test_sitemap_lists_only_pages_that_open(): void
    {
        $xml = simplexml_load_string($this->get('/sitemap.xml')->assertOk()->getContent());
        $this->assertGreaterThan(30, count($xml->url));

        foreach ($xml->url as $url) {
            $this->get(parse_url((string) $url->loc, PHP_URL_PATH))->assertOk();
        }
    }

    public function test_www_goes_to_the_one_address_google_should_index(): void
    {
        $this->get('https://www.packrscourier.com.np/rates?kg=2')
            ->assertStatus(301)->assertRedirect('https://packrscourier.com.np/rates?kg=2');
    }

    public function test_tracking_does_not_make_up_a_status(): void
    {
        $this->getJson('/api/v1/track/ANY-ID')->assertNotFound()
            ->assertJsonMissing(['status' => 'in_transit'])
            ->assertJsonPath('tracking_url', config('seo.tracking_url'));
    }

    public function test_no_view_holds_an_opening_tag_that_php_could_read_as_code(): void
    {
        foreach (\Illuminate\Support\Facades\File::allFiles(resource_path('views')) as $view) {
            $this->assertStringNotContainsString('<?', $view->getContents(), $view->getRelativePathname());
        }
    }
}
