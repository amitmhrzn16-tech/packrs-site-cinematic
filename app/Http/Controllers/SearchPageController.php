<?php

namespace App\Http\Controllers;

use App\Models\TrackingSetting;
use App\Support\PageMeta;
use App\Support\RateCard;
use App\Support\SiteText;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Response;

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
    ];

    public function __construct(private PageMeta $pages, private RateCard $rates, private SiteText $text) {}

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
            ->merge(['/delivery', '/online-business-delivery', '/ne', '/privacy-policy'])
            ->merge($this->rates->cities()->pluck('path'));

        // The first line is added here because Blade reads "<?" in a view as PHP
        // on servers with short_open_tag switched on.
        $xml = '<?xml version="1.0" encoding="UTF-8"?>'."\n".view('sitemap', ['paths' => $paths])->render();

        return response($xml)->header('Content-Type', 'application/xml');
    }
}
