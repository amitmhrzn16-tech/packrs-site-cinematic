<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Cache;

/**
 * Where the chat and the pickup requests go. The link is made in the marketing app and pasted in the admin.
 * Its key signs what is sent and never travels itself.
 */
class MarketingSetting extends Model
{
    private const KNOWN = 'marketing.chat_on';

    protected $fillable = ['link', 'chat_enabled'];

    protected $hidden = ['link'];

    protected $casts = ['link' => 'encrypted', 'chat_enabled' => 'boolean'];

    protected static function booted(): void
    {
        static::saved(fn () => Cache::forget(self::KNOWN));
    }

    public static function current(): self
    {
        return static::firstOrCreate(['id' => 1], []);
    }

    /** Asked for every page, so the answer is kept for a minute. A database that is away means no chat, and the page still opens. */
    public static function chatOn(): bool
    {
        return (bool) rescue(fn () => Cache::remember(self::KNOWN, 60, fn () => ($s = static::query()->find(1)) !== null && $s->chat_enabled && $s->chatUrl() !== null), false, false);
    }

    public function chatUrl(): ?string
    {
        return $this->link ? strtok($this->link, '?') : null;
    }

    public function pickupUrl(): ?string
    {
        return $this->link ? preg_replace('~/chat$~', '/website', $this->chatUrl()) : null;
    }

    public function key(): string
    {
        parse_str((string) parse_url((string) $this->link, PHP_URL_QUERY), $q);

        return (string) ($q['key'] ?? '');
    }

    public function host(): ?string
    {
        return $this->link ? parse_url($this->link, PHP_URL_HOST) : null;
    }
}
