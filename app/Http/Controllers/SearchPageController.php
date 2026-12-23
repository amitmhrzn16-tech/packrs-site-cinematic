<?php

namespace App\Http\Controllers;

use App\Support\PageMeta;
use App\Support\RateCard;
use Illuminate\Http\Response;

/**
 * Pages meant to be found in search. These are plain HTML, so Google and a
 * slow phone both get the whole page at once. app() serves the React pages.
 */
class SearchPageController extends Controller
{
    public function __construct(private PageMeta $pages, private RateCard $rates) {}

    /** The React app, with the page's title, description and text already in it. */
    public function app(string $any = ''): Response
    {
        $path = '/'.trim($any, '/');

        if ($path === '/admin' || str_starts_with($path, '/admin/')) {
            return response()->view('app', ['page' => null]);
        }

        $page = $this->pages->find($path);
        abort_unless($page, 404);

        return response()->view('app', [
            'page' => $page,
            'cities' => $path === '/rates' ? $this->rates->cities() : collect(),
        ]);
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
