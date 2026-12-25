<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/** Where the website asks about a parcel. The link is made in the accounting app and pasted in the admin. */
class TrackingSetting extends Model
{
    protected $fillable = ['link', 'enabled'];

    protected $hidden = ['link'];

    protected $casts = ['link' => 'encrypted', 'enabled' => 'boolean'];

    public static function current(): self
    {
        return static::firstOrCreate(['id' => 1], []);
    }

    public function ready(): bool
    {
        return $this->enabled && filled($this->link);
    }

    public function host(): ?string
    {
        return $this->link ? parse_url($this->link, PHP_URL_HOST) : null;
    }
}
