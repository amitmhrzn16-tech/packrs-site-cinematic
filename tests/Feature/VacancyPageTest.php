<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

/** /vacancies, which shows what the onboarding system says is open. The jobs here are made up. */
class VacancyPageTest extends TestCase
{
    use RefreshDatabase;

    private const SITE = 'https://jobs.example.test';

    protected function setUp(): void
    {
        parent::setUp();
        $this->withoutVite();
        config(['services.onboarding.url' => self::SITE]);
        $this->travelTo('2027-01-01 06:00:00');
    }

    private function job(array $with = []): array
    {
        return $with + [
            'id' => 7, 'company' => 'Packrs', 'title' => 'delivery rider', 'place' => 'kathmandu', 'details' => "Own bike.\n10 AM to 5 PM <b>daily</b>.",
            'last_date' => '2027-01-20', 'posted_on' => '2026-12-30', 'apply' => self::SITE.'/apply/rider-abc123',
        ];
    }

    private function answer(array ...$jobs): void
    {
        Cache::flush();
        Http::swap(new \Illuminate\Http\Client\Factory);
        Http::fake(['*/api/open-jobs' => Http::response(['data' => $jobs])]);
    }

    private function graph(string $path): array
    {
        preg_match('~<script type="application/ld\+json">(.*?)</script>~s', $this->get($path)->assertOk()->getContent(), $m);

        return array_column(json_decode($m[1], true, flags: JSON_THROW_ON_ERROR)['@graph'], null, '@type');
    }

    public function test_an_open_job_has_a_line_a_page_and_a_link_to_its_form(): void
    {
        $this->answer($this->job());

        $this->get('/vacancies')->assertOk()->assertSee('Delivery rider')->assertSee('Apply by 20 January 2027')->assertSee('/vacancies/delivery-rider-kathmandu-7', false);
        $this->get('/vacancies/delivery-rider-kathmandu-7')->assertOk()
            ->assertSee('<title>Delivery rider Job in Kathmandu | Packrs Courier</title>', false)
            ->assertSee('<link rel="canonical" href="https://packrscourier.com.np/vacancies/delivery-rider-kathmandu-7">', false)
            ->assertSee(self::SITE.'/apply/rider-abc123?utm_source=website&amp;utm_campaign=job-7', false)
            ->assertDontSee('<b>daily</b>', false);
        $this->get('/vacancies/old-name-7')->assertRedirect('/vacancies/delivery-rider-kathmandu-7');
        $this->get('/sitemap.xml')->assertSee('/vacancies</loc>', false)->assertSee('/vacancies/delivery-rider-kathmandu-7</loc>', false);
        $this->get('/careers')->assertRedirect('/vacancies');
        Http::assertSentCount(1);
    }

    public function test_google_reads_about_a_job_on_its_own_page_only(): void
    {
        $this->answer($this->job(), $this->job(['id' => 8, 'title' => 'Packer', 'details' => '']));

        $this->assertArrayNotHasKey('JobPosting', $this->graph('/vacancies'));
        $this->assertArrayNotHasKey('JobPosting', $this->graph('/vacancies/packer-kathmandu-8'));
        $post = $this->graph('/vacancies/delivery-rider-kathmandu-7')['JobPosting'];
        $this->assertSame(['Delivery rider', '2026-12-30', '2027-01-20T23:59:59+05:45'], [$post['title'], $post['datePosted'], $post['validThrough']]);
        $this->assertSame('<p>Own bike.</p><p>10 AM to 5 PM &lt;b&gt;daily&lt;/b&gt;.</p>', $post['description']);
        $this->assertSame('Kathmandu', $post['jobLocation']['address']['addressLocality']);
    }

    public function test_a_closed_job_goes_and_its_page_says_so(): void
    {
        $this->answer($this->job(['last_date' => '2026-12-31']));

        $this->get('/vacancies')->assertOk()->assertSee('No job is open today')->assertDontSee('Delivery rider job');
        $this->get('/vacancies/delivery-rider-kathmandu-7')->assertStatus(410)->assertSee('noindex', false)->assertSee('This job is closed');
        $this->get('/vacancies/nothing-like-it')->assertNotFound();
        $this->get('/sitemap.xml')->assertDontSee('delivery-rider-kathmandu-7');
    }

    public function test_the_last_day_is_counted_in_nepal(): void
    {
        $this->answer($this->job(['last_date' => '2027-01-01']));
        $this->travelTo('2027-01-01 18:10:00'); // 11:55 PM in Nepal
        $this->get('/vacancies')->assertSee('Delivery rider');
        $this->travelTo('2027-01-01 18:20:00');
        $this->get('/vacancies')->assertDontSee('Apply by');
    }

    public function test_other_companies_and_forms_elsewhere_are_left_out(): void
    {
        $this->answer($this->job(['company' => 'Another Shop']), $this->job(['id' => 9, 'apply' => 'https://elsewhere.test/login']), $this->job(['id' => 10, 'company' => 'Packrs Courier', 'title' => 'Packer', 'applicants' => 'Somebody Private', 'apply' => 'https://elsewhere.test/apply/packer-1']));

        $this->get('/vacancies')->assertSee('Packer')->assertDontSee('elivery rider</h3>', false)->assertDontSee('Somebody Private');
        // The form is always on our own system, whatever address the list gives.
        $this->get('/vacancies/packer-kathmandu-10')->assertSee(self::SITE.'/apply/packer-1')->assertDontSee('elsewhere.test');
    }

    public function test_when_the_onboarding_system_is_away_the_last_list_stays_and_nothing_is_made_up(): void
    {
        $this->answer($this->job());
        $this->get('/vacancies')->assertSee('Delivery rider');

        Http::swap(new \Illuminate\Http\Client\Factory);
        Http::fake(['*/api/open-jobs' => Http::response('', 500)]);
        $this->travel(11)->minutes();
        $this->get('/vacancies')->assertOk()->assertSee('Delivery rider');

        Cache::flush();
        $this->get('/vacancies')->assertOk()->assertDontSee('No job is open today')->assertSee('loading');
        $this->get('/vacancies/delivery-rider-kathmandu-7')->assertStatus(503)->assertHeader('Retry-After');
        $this->get('/sitemap.xml')->assertOk()->assertSee('/vacancies</loc>', false);
    }

    public function test_dashes_in_the_details_make_a_list(): void
    {
        $this->answer($this->job(['details' => "Rs 18,000 a month.\nWhat you need:\n- A licence\n- Know the roads <i>well</i>"]));

        $list = '<p>Rs 18,000 a month.</p><p><strong>What you need:</strong></p><ul><li>A licence</li><li>Know the roads &lt;i&gt;well&lt;/i&gt;</li></ul>';
        $this->get('/vacancies/delivery-rider-kathmandu-7')->assertOk()->assertSee($list, false);
        $this->assertSame($list, $this->graph('/vacancies/delivery-rider-kathmandu-7')['JobPosting']['description']);
        $this->get('/vacancies')->assertSee('Rs 18,000 a month. · A licence');
    }

    public function test_search_engines_get_the_pay_only_when_it_is_one_amount(): void
    {
        $path = '/vacancies/delivery-rider-kathmandu-7';
        $this->answer($this->job(['details' => 'Salary: Rs 18,000 a month, with fuel.']));
        $posting = $this->graph($path)['JobPosting'];
        $this->assertSame(['@type' => 'MonetaryAmount', 'currency' => 'NPR', 'value' => ['@type' => 'QuantitativeValue', 'value' => 18000, 'unitText' => 'MONTH']], $posting['baseSalary']);
        $this->assertSame('Bagmati Province', $posting['jobLocation']['address']['addressRegion']);

        foreach (['Salary: Rs 18,000 to 25,000 a month.', 'Salary: 18,000', 'A bonus of Rs 500 a month.'] as $unclear) {
            $this->answer($this->job(['details' => $unclear]));
            $this->assertArrayNotHasKey('baseSalary', $this->graph($path)['JobPosting']);
        }
    }
}
