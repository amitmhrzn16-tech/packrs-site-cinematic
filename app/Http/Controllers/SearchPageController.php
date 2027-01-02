<?php

namespace App\Http\Controllers;

use App\Models\TrackingSetting;
use App\Services\OpenJobs;
use App\Support\PageMeta;
use App\Support\Published;
use App\Support\RateCard;
use App\Support\SiteText;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Response;
use Illuminate\Support\Str;

/**
 * The public website. Every page is plain HTML, so Google and a slow phone both
 * get the whole page at once. Only the admin is a React app.
 */
class SearchPageController extends Controller
{
    /** The pages in resources/content/pages.json that have a view of their own. */
    private const VIEWS = [
        '/' => 'home',
        '/services' => 'services',
        '/coverage' => 'coverage',
        '/rates' => 'rates',
        '/rates/international' => 'international',
        '/book' => 'book',
        '/track' => 'track',
        '/about' => 'about',
        '/contact' => 'contact',
        '/vacancies' => 'vacancies',
    ];

    public function __construct(private PageMeta $pages, private RateCard $rates, private SiteText $text, private OpenJobs $jobs) {}

    public function app(string $any = ''): Response|RedirectResponse
    {
        $path = '/'.trim($any, '/');

        if ($path === '/admin' || str_starts_with($path, '/admin/')) {
            return response()->view('app');
        }

        $page = $this->pages->find($path);
        if (! $page && $new = $this->oldLink($path)) {
            return redirect($new, 301);
        }
        abort_unless($page, 404);

        if (str_starts_with($path, '/services/')) {
            $slug = basename($path);

            return response()->view('pages.service', [
                'page' => $page,
                'slug' => $slug,
                'service' => config("site.services.$slug"),
            ]);
        }

        return response()->view('pages.'.self::VIEWS[$path], [
            'page' => $page,
            't' => $this->text->for($page['slug']),
            'cities' => $this->rates->cities(),
            'count' => $this->rates->destinationCount(),
            // An extra: the page has to open even when this can't be read.
            'byPhone' => $path === '/track' && rescue(fn () => TrackingSetting::current()->ready(), false),
            'jobs' => $path === '/vacancies' ? $this->jobs->all() : null,
        ]);
    }

    /** Where an address of the old site lives now, if it has a match. */
    private function oldLink(string $path): ?string
    {
        foreach (config('old_links') as $old => $new) {
            if ($path === $old || (str_ends_with($old, '/*') && str_starts_with($path, substr($old, 0, -1)))) {
                return $new;
            }
        }

        return null;
    }

    public function deliveryIndex(): Response
    {
        return response()->view('pages.delivery-index', [
            'cities' => $this->rates->cities(),
            'count' => $this->rates->destinationCount(),
        ]);
    }

    public function deliveryCity(string $city): Response
    {
        $data = $this->rates->city($city);
        abort_unless($data, 404);

        return response()->view('pages.delivery-city', [
            'city' => $data,
            'nearby' => $this->rates->cities()
                ->where('province', $data['province'])
                ->where('slug', '!=', $city)->values(),
        ]);
    }

    public function onlineBusiness(): Response
    {
        return response()->view('pages.online-business', [
            'cities' => $this->rates->cities(),
            'count' => $this->rates->destinationCount(),
        ]);
    }

    /** One job. A page of its own, because that is where Google wants to read about it. */
    public function vacancy(string $job): Response|RedirectResponse
    {
        $found = $this->jobs->find($job);
        if ($found && $found['path'] !== "/vacancies/$job") {
            return redirect($found['path'], 301);
        }
        if (! $found) {
            abort_unless(preg_match('/^[a-z0-9-]*\d$/', $job), 404);

            // "Gone" makes Google drop a closed job soon. When we can't tell, it is asked to come back.
            return $this->jobs->all() === null
                ? response()->view('pages.vacancy-closed', ['sure' => false], 503)->header('Retry-After', '600')
                : response()->view('pages.vacancy-closed', ['sure' => true], 410);
        }

        return response()->view('pages.vacancy', [
            'job' => $found,
            'others' => $this->jobs->all()->where('id', '!=', $found['id'])->values(),
        ]);
    }

    public function country(string $country): Response
    {
        $found = Published::in('countries')[$country] ?? abort(404);

        return response()->view('pages.country', [
            'slug' => $country,
            'country' => $found,
            'html' => Str::markdown(file_get_contents(resource_path("content/international/$country.md"))),
        ]);
    }

    public function guides(): Response
    {
        return response()->view('pages.guides', ['guides' => Published::in('guides')]);
    }

    public function guide(string $slug): Response
    {
        $guide = Published::in('guides')[$slug] ?? abort(404);

        return response()->view('pages.guide', [
            'slug' => $slug,
            'guide' => $guide,
            'html' => str_replace('<table>', '<table class="table fit">', Str::markdown(file_get_contents(resource_path("content/guides/$slug.md")))),
            'others' => array_diff_key(Published::in('guides'), [$slug => 0]),
        ]);
    }

    public function nepali(): Response
    {
        return response()->view('pages.nepali', [
            'cities' => $this->rates->cities(),
            'count' => $this->rates->destinationCount(),
        ]);
    }

    public function sitemap(): Response
    {
        $paths = collect(array_keys($this->pages->all()))
            ->filter(fn ($p) => $this->pages->find($p)['index'])
            ->merge(['/delivery', '/online-business-delivery', '/ne', '/privacy-policy', '/guides'])
            ->merge(array_map(fn ($slug) => "/guides/$slug", array_keys(Published::in('guides'))))
            ->merge(array_map(fn ($slug) => "/rates/international/$slug", array_keys(Published::in('countries'))))
            ->merge($this->rates->cities()->pluck('path'))
            ->merge(rescue(fn () => $this->jobs->all()?->pluck('path'), null) ?? []);

        // The first line is added here because Blade reads "<?" in a view as PHP
        // on servers with short_open_tag switched on.
        $xml = '<?xml version="1.0" encoding="UTF-8"?>'."\n".view('sitemap', ['paths' => $paths])->render();

        return response($xml)->header('Content-Type', 'application/xml');
    }
}
