<?php

namespace App\Support;

use App\Models\SiteContent;

/**
 * The text of a public page: what an admin typed in "Pages & Modules", or the
 * default from resources/content/site-text.json, which the admin screen reads too.
 */
class SiteText
{
    /** @return array<string, array> */
    public function schema(): array
    {
        static $schema;

        return $schema ??= json_decode(file_get_contents(resource_path('content/site-text.json')), true, flags: JSON_THROW_ON_ERROR);
    }

    /** @return array<string, string> */
    public function for(string $page): array
    {
        $text = array_column($this->schema()[$page]['fields'] ?? [], 'default', 'key');

        try {
            $typed = SiteContent::where('page_slug', $page)->pluck('value', 'content_key')
                ->filter(fn ($v) => $v !== null && $v !== '')->all();
        } catch (\Throwable $e) {
            report($e);
            $typed = [];
        }

        return array_replace($text, array_intersect_key($typed, $text));
    }
}
