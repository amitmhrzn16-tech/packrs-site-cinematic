<?php

namespace App\Providers;

use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        // Enough for a person and for phones that share one address, too few to walk through numbers.
        RateLimiter::for('track-phone', fn (Request $request) => [
            Limit::perMinute(10)->by('m'.$request->ip()),
            Limit::perHour(100)->by('h'.$request->ip()),
        ]);
    }
}
