<?php

namespace App\Support;

use App\Models\SeoSetting;

/**
 * Titles, descriptions, sections and questions of the public pages, from
 * resources/content/pages.json.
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

        $page += ['sections' => [], 'faqs' => []];
        $page['path'] = $path;

        // What an admin typed in the SEO screen wins.
        try {
            $seo = SeoSetting::where('page_slug', $page['slug'])->first();
        } catch (\Throwable $e) {
            report($e);
            $seo = null;
        }

        $page['title'] = $seo?->meta_title ?: $page['title'];
        $page['description'] = $seo?->meta_description ?: $page['description'];
        $page['index'] = $seo ? (bool) $seo->robots_index : true;
        $page['og_image'] = $seo?->og_image;
        $page['seo'] = $seo;

        return $page;
    }
}
