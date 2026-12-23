<?php

namespace App\Support;

use App\Models\SeoSetting;
use App\Models\SiteContent;

/**
 * Titles, descriptions and text of the React pages, so the first HTML already
 * holds them. resources/content/pages.json is read by React too, which keeps
 * both sides saying the same thing.
 */
class PageMeta
{
    /** @return array<string, array> */
    public function all(): array
    {
        static $pages;

        return $pages ??= json_decode(file_get_contents(resource_path('content/pages.json')), true, flags: JSON_THROW_ON_ERROR);
    }

    public function find(string $path): ?array
    {
        $page = $this->all()[$path] ?? null;
        if (! $page) {
            return null;
        }

        $page += ['h1' => null, 'sections' => [], 'faqs' => [], 'index' => true];
        $page['path'] = $path;

        // What an admin typed in the SEO and Pages screens wins.
        try {
            $seo = SeoSetting::where('page_slug', $page['slug'])->first();
            $content = SiteContent::where('page_slug', $page['slug'])->pluck('value', 'content_key');
        } catch (\Throwable $e) {
            report($e);
            $seo = null;
            $content = collect();
        }

        $page['title'] = $seo?->meta_title ?: $page['title'];
        $page['description'] = $seo?->meta_description ?: $page['description'];
        $page['index'] = $seo ? (bool) $seo->robots_index : true;
        $page['og_image'] = $seo?->og_image;
        $page['h1'] ??= $content->get('title') ?: null;

        return $page;
    }
}
