<?php

namespace App\Support;

use App\Models\Rate;
use Illuminate\Support\Collection;
use Illuminate\Support\Str;

/**
 * Reads the outside-valley rate list for the search pages: the admin's live
 * rates when there are any, otherwise the snapshot in public/data/rates.json.
 */
class RateCard
{
    private ?Collection $rows = null;

    /** Rate rows keyed "DESTINATION|service". */
    private function rows(): Collection
    {
        return $this->rows ??= $this->load();
    }

    private function load(): Collection
    {
        try {
            $rows = Rate::query()->where('active', true)
                ->whereIn('service_type', ['express_branch', 'express_home'])
                ->get();
        } catch (\Throwable $e) {
            report($e);
            $rows = collect();
        }

        if ($rows->isEmpty()) {
            $json = json_decode((string) @file_get_contents(public_path('data/rates.json')), true) ?: [];
            $rows = collect($json)->map(fn (array $r) => new Rate($r));
        }

        return $rows->keyBy(fn (Rate $r) => Str::upper(trim($r->to_location)).'|'.$r->service_type);
    }

    public function destinationCount(): int
    {
        return $this->rows()->where('service_type', 'express_branch')->count();
    }

    /** Everything a city page shows, or null when the city has no price. */
    public function city(string $slug): ?array
    {
        $city = config("seo.cities.$slug");
        if (! $city) {
            return null;
        }

        $branch = $this->rows()->get($city['key'].'|express_branch');
        $home = $this->rows()->get($city['key'].'|express_home');
        if (! $branch || ! $home) {
            return null;
        }

        return $city + [
            'slug' => $slug,
            'path' => "/delivery/kathmandu-to-$slug",
            'branch_rate' => $branch->base_rate,
            'home_rate' => $home->base_rate,
            'base_kg' => $branch->base_kg_limit,
            // What one extra kg adds, for the price checker on the home page.
            'branch_extra' => $branch->calculate($branch->base_kg_limit + 1)['per_extra_kg'],
            'home_extra' => $home->calculate($home->base_kg_limit + 1)['per_extra_kg'],
            'table' => collect([1, 2, 3, 5, 10])->map(fn (int $kg) => [
                'kg' => $kg,
                'branch' => $branch->calculate($kg)['total'],
                'home' => $home->calculate($kg)['total'],
            ])->all(),
            'areas' => $this->areas($branch->areas_covered ?? []),
        ];
    }

    /** @return Collection<int, array> */
    public function cities(): Collection
    {
        return collect(array_keys(config('seo.cities')))->map(fn ($slug) => $this->city($slug))->filter()->values();
    }

    /** The list holds capitals, repeats and the word "None". */
    private function areas(array $areas): array
    {
        return collect($areas)
            ->map(fn ($a) => trim((string) $a))
            ->reject(fn ($a) => $a === '' || Str::lower($a) === 'none')
            ->map(fn ($a) => Str::title(Str::lower($a)))
            ->unique()->sort()->values()->all();
    }
}
