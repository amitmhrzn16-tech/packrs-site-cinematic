<?php

namespace App\Services;

use Illuminate\Support\Carbon;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;
use RuntimeException;

/**
 * The jobs that are open now, from the onboarding system, where HR posts and closes them.
 *
 * Nothing is typed twice: a job posted there shows here within ten minutes, and one
 * that is closed there, or past its last date, goes. If that system can't be reached,
 * the last list it gave is used, still without the jobs whose last date has passed.
 */
class OpenJobs
{
    private const ZONE = 'Asia/Kathmandu';

    private const FRESH = 600;

    private const AFTER_A_FAILURE = 120;

    /** Null when the onboarding system has never answered, so "no jobs" is never said by mistake. */
    public function all(): ?Collection
    {
        $jobs = Cache::get('open-jobs');
        if ($jobs === null) {
            try {
                $jobs = $this->ask();
                Cache::put('open-jobs', $jobs, self::FRESH);
                Cache::forever('open-jobs.last', $jobs);
            } catch (\Throwable $e) {
                report($e);
                $jobs = Cache::get('open-jobs.last', false);
                Cache::put('open-jobs', $jobs, self::AFTER_A_FAILURE);
            }
        }

        $today = now(self::ZONE)->toDateString();

        return is_array($jobs) ? collect($jobs)->filter(fn (array $j) => ! $j['last_date'] || $j['last_date'] >= $today)->values() : null;
    }

    /** The job's own address ends in its number. */
    public function find(string $address): ?array
    {
        return preg_match('/(?:^|-)(\d{1,9})$/', $address, $m) ? $this->all()?->firstWhere('id', (int) $m[1]) : null;
    }

    /** @return list<array<string, mixed>> */
    private function ask(): array
    {
        $url = rtrim((string) config('services.onboarding.url'), '/');
        $res = Http::acceptJson()->withoutRedirecting()->connectTimeout(3)->timeout(6)->get("$url/api/open-jobs");
        if (! $res->ok() || ! is_array($res->json('data'))) {
            throw new RuntimeException('The onboarding system answered the vacancy page with HTTP '.$res->status().'.');
        }

        return array_values(array_filter(array_map(fn ($j) => $this->job((array) $j, $url), $res->json('data'))));
    }

    /** Only what the page needs, and only jobs of this company with a form of our own behind them. */
    private function job(array $j, string $url): ?array
    {
        $text = fn (string $k) => is_string($j[$k] ?? null) ? trim($j[$k]) : '';
        $day = fn (string $k) => preg_match('/^\d{4}-\d\d-\d\d$/', $text($k)) ? $text($k) : null;
        $ours = Str::startsWith(Str::lower($text('company')), config('services.onboarding.companies'));
        $form = (string) parse_url($text('apply'), PHP_URL_PATH);
        if (! $ours || ! is_int($j['id'] ?? null) || $text('title') === '' || ! preg_match('~^/apply/[a-z0-9-]{1,24}$~', $form)) {
            return null;
        }

        $place = $text('place') === Str::lower($text('place')) ? Str::title($text('place')) : $text('place');

        return [
            'id' => $j['id'],
            'title' => Str::ucfirst($text('title')),
            'place' => $place,
            'details' => $text('details'),
            'last_date' => $day('last_date'),
            'posted_on' => $day('posted_on'),
            'path' => '/vacancies/'.ltrim(Str::slug($text('title').' '.$place).'-'.$j['id'], '-'),
            // Applicants are counted to the website by these two.
            'apply' => "$url$form?utm_source=website&utm_campaign=job-{$j['id']}",
        ];
    }

    /** What Google reads about one job. Nothing is guessed: no details, no markup. */
    public static function forSearch(array $job): ?array
    {
        if ($job['details'] === '' || ! $job['posted_on']) {
            return null;
        }

        return array_filter([
            '@type' => 'JobPosting',
            'title' => $job['title'],
            'description' => collect(self::lines($job))->map(fn ($l) => '<p>'.e($l).'</p>')->implode(''),
            'identifier' => ['@type' => 'PropertyValue', 'name' => config('seo.name'), 'value' => (string) $job['id']],
            'datePosted' => $job['posted_on'],
            'validThrough' => $job['last_date'] ? $job['last_date'].'T23:59:59+05:45' : null,
            'hiringOrganization' => ['@type' => 'Organization', 'name' => config('seo.name'), 'sameAs' => config('seo.url').'/', 'logo' => config('seo.url').'/packrs-logo.png'],
            'jobLocation' => ['@type' => 'Place', 'address' => ['@type' => 'PostalAddress', 'addressLocality' => $job['place'], 'addressCountry' => 'NP']],
        ]);
    }

    /** @return list<string> */
    public static function lines(array $job): array
    {
        return array_values(array_filter(array_map(trim(...), preg_split('/\R+/u', $job['details']))));
    }

    public static function date(?string $day): ?string
    {
        return $day ? Carbon::parse($day)->format('j F Y') : null;
    }
}
