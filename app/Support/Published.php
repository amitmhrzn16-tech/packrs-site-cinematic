<?php

namespace App\Support;

/**
 * The guides and country pages that have reached their day. An entry with a later
 * `date` doesn't exist for a visitor or for Google until midnight in Kathmandu.
 */
class Published
{
    /** Entries of config/guides.php or config/countries.php, newest first. */
    public static function in(string $config): array
    {
        $today = now('Asia/Kathmandu')->toDateString();

        return collect(config($config))
            ->filter(fn (array $entry) => ($entry['date'] ?? '') <= $today)
            ->sortByDesc(fn (array $entry) => $entry['date'] ?? '')
            ->all();
    }
}
