<?php

namespace App\Services;

use App\Models\Rate;
use App\Models\TrackingSetting;
use Illuminate\Support\Facades\Http;
use RuntimeException;

/**
 * Asks the accounting app where a phone number's parcels are.
 *
 * Server to server, with the key in a header, so neither the key nor the
 * accounting app's address ever reaches a visitor.
 */
class ParcelTracker
{
    private const FIELDS = ['shop', 'step', 'status', 'partner', 'since', 'booked_on', 'why', 'until', 'ncm_id', 'ncm_branch', 'ncm_status', 'ncm_on'];

    private const STEP_FIELDS = ['step', 'status', 'at', 'why', 'until'];

    /** "+977 98-1234 5678" and "९८१२३४५६७८" are the same number. Null when it can't be a mobile. */
    public static function phone(?string $typed): ?string
    {
        $latin = strtr((string) $typed, array_combine(mb_str_split('०१२३४५६७८९'), range(0, 9)));
        $digits = (string) preg_replace('/^(00)?977(?=9\d{9}$)|^0+(?=9\d{9}$)/', '', (string) preg_replace('/\D+/', '', $latin));

        return preg_match('/^9\d{9}$/', $digits) ? $digits : null;
    }

    /** Named one by one, and only plain text: nothing else can reach a visitor by accident. */
    private static function only(mixed $from, array $fields): array
    {
        return array_filter(array_intersect_key((array) $from, array_flip($fields)), fn ($v) => $v === null || is_string($v));
    }

    /** @return array{read_at: ?string, parcels: list<array<string, mixed>>} */
    public function find(TrackingSetting $settings, string $phone): array
    {
        [$url, $query] = explode('?', (string) $settings->link, 2) + [1 => ''];
        parse_str($query, $q);

        $res = Http::withToken((string) ($q['key'] ?? ''))->acceptJson()
            ->withoutRedirecting()->connectTimeout(4)->timeout(8)
            ->post($url, ['phone' => $phone]);
        if (! $res->ok() || ! is_array($res->json('parcels'))) {
            throw new RuntimeException('Parcel tracking answered with HTTP '.$res->status().'.');
        }

        $parcels = array_values($res->json('parcels'));
        $phones = $this->branchPhones(array_column($parcels, 'ncm_branch'));

        return [
            'read_at' => $res->json('read_at'),
            'parcels' => array_map(fn ($p) => self::only($p, self::FIELDS) + [
                'ncm_phone' => $phones[self::place($p['ncm_branch'] ?? null)] ?? null,
                'journey' => array_map(fn ($s) => self::only($s, self::STEP_FIELDS), array_values((array) ($p['journey'] ?? []))),
            ], $parcels),
        ];
    }

    private static function place(mixed $branch): string
    {
        return is_string($branch) ? mb_strtoupper(trim($branch)) : '';
    }

    /**
     * Nepal Can Move's branches go by the names in our own rate list, which has
     * the contact number of each, the one the Rates page shows.
     *
     * @return array<string, string>
     */
    private function branchPhones(array $branches): array
    {
        $names = array_values(array_unique(array_filter(array_map(self::place(...), $branches))));

        return $names === [] ? [] : Rate::whereIn('to_location', $names)->whereNotNull('contact_number')
            ->get(['to_location', 'contact_number'])->mapWithKeys(fn (Rate $r) => [self::place($r->to_location) => $r->contact_number])->all();
    }
}
