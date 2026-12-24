{{-- Every public page. The React app in app.blade.php is only the admin. --}}
@php
    $lang = $lang ?? 'en';
    $ne = $lang === 'ne';
    $here = '/'.ltrim(request()->path(), '/');
    $phone = config('seo.phone');
@endphp
<!doctype html>
<html lang="{{ $lang }}">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <meta name="theme-color" content="#ffd91a">
        @include('partials.icons')
        @yield('head')
        <link rel="preload" href="/fonts/anek-latin.woff2" as="font" type="font/woff2" crossorigin>
        @vite(['resources/css/site.css', 'resources/js/site.js'])
    </head>
    <body>
        <a class="skip" href="#main">Skip to the page</a>
        <header class="top">
            <div class="bar">
                <a class="logo" href="/"><img src="/packrs-logo.png" alt="Packrs Courier, home" width="83" height="40"></a>
                <nav id="menu" aria-label="Main">
                    @foreach (config('site.nav') as $href => $label)
                        <a href="{{ $href }}" @if ($here === $href) aria-current="page" @endif>{{ $label }}</a>
                    @endforeach
                </nav>
                <a class="btn" href="/book">{{ $ne ? 'पिकअप बुक' : 'Book a pickup' }}</a>
                <button class="menu" type="button" aria-expanded="false" aria-controls="menu" aria-label="Menu"><i></i></button>
            </div>
        </header>
        <main id="main">
            @yield('main')
        </main>
        <footer class="foot">
            <div class="wrap">
                <div class="big on-ink">
                    <h2>{{ $ne ? 'पठाउनु छ? हामी लिन आउँछौं।' : 'Got a parcel? We’ll come and get it.' }}</h2>
                    <p class="btns">
                        <a class="btn" href="/book">{{ $ne ? 'पिकअप बुक गर्नुहोस्' : 'Book a pickup' }}</a>
                        <a class="btn line" href="tel:{{ $phone }}">{{ $ne ? 'फोन' : 'Call' }} {{ config('seo.phone_display') }}</a>
                    </p>
                </div>
                <div class="cols">
                    <div>
                        <h3>Services</h3>
                        <ul>
                            @foreach (config('site.services') as $slug => $s)
                                <li><a href="/services/{{ $slug }}">{{ $s['name'] }}</a></li>
                            @endforeach
                        </ul>
                    </div>
                    <div>
                        <h3>Sending</h3>
                        <ul>
                            <li><a href="/rates">Delivery rates</a></li>
                            <li><a href="/rates/international">International rates</a></li>
                            <li><a href="/delivery">Delivery by city</a></li>
                            <li><a href="/online-business-delivery">For online shops</a></li>
                            <li><a href="/track">Track a parcel</a></li>
                        </ul>
                    </div>
                    <div>
                        <h3>Company</h3>
                        <ul>
                            <li><a href="/about">About us</a></li>
                            <li><a href="/coverage">Where we deliver</a></li>
                            <li><a href="/contact">Contact</a></li>
                            <li><a href="/privacy-policy">Privacy policy</a></li>
                            <li><a href="{{ $ne ? '/' : '/ne' }}" lang="{{ $ne ? 'en' : 'ne' }}">{{ $ne ? 'English' : 'नेपाली' }}</a></li>
                        </ul>
                    </div>
                    <div>
                        <h3>Reach us</h3>
                        <ul>
                            <li><a href="tel:{{ $phone }}">{{ config('seo.phone_display') }}</a></li>
                            <li><a href="mailto:{{ config('seo.email') }}">{{ config('seo.email') }}</a></li>
                            <li><a href="{{ config('seo.profiles.0') }}" rel="noopener">Instagram</a></li>
                            <li><a href="{{ config('seo.profiles.1') }}" rel="noopener">TikTok</a></li>
                        </ul>
                    </div>
                </div>
                <div class="end">
                    <p>© {{ date('Y') }} {{ config('seo.name') }}, Hadigaun, Kathmandu</p>
                    <p>{{ config('site.hours') }}</p>
                </div>
            </div>
            <div class="word" aria-hidden="true">PACKRS</div>
        </footer>
        <nav class="thumb" aria-label="Quick links">
            <a href="tel:{{ $phone }}">{{ $ne ? 'फोन' : 'Call' }}</a>
            <a href="/track">{{ $ne ? 'ट्र्याक' : 'Track' }}</a>
            <a href="/book">{{ $ne ? 'पिकअप बुक' : 'Book a pickup' }}</a>
        </nav>
    </body>
</html>
