{{-- Every public page. The React app in app.blade.php is only the admin. --}}
@php
    $lang = $lang ?? 'en';
    $here = '/'.ltrim(request()->path(), '/');
    $phone = config('seo.phone');
    $page ??= null;
@endphp
<!doctype html>
<html lang="{{ $lang }}">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <meta name="theme-color" content="#071631">
        @include('partials.icons')
        @yield('head')
        <link rel="preload" href="/fonts/anek-latin.woff2" as="font" type="font/woff2" crossorigin>
        @vite(['resources/css/site.css', 'resources/js/site.js'])
    </head>
    <body>
        <a class="skip" href="#main">Skip to the page</a>
        <header class="top">
            <div class="bar" lang="en">
                <a class="logo" href="/"><img src="/packrs-logo.png" alt="Packrs Courier, home" width="83" height="40"></a>
                <nav id="menu" aria-label="Main">
                    @foreach (config('site.nav') as $href => $label)
                        <a href="{{ $href }}" @if ($here === $href) aria-current="page" @elseif ($href === '/services' && str_starts_with($here, '/services/')) class="in-here" @endif>{{ $label }}</a>
                    @endforeach
                    <a class="menu-only" href="/vacancies" @if ($here === '/vacancies') aria-current="page" @endif>Vacancies</a>
                    @if (! $page)<a class="menu-only" href="/online-business-delivery">Online shops</a>@endif
                </nav>
                <a class="tel" href="tel:{{ $phone }}">{{ config('seo.phone_display') }}</a>
                <a class="btn" href="/book">Book Pickup</a>
                <button class="menu" type="button" aria-expanded="false" aria-controls="menu" aria-label="Toggle menu"><i></i></button>
            </div>
            <i class="read" aria-hidden="true"></i>
        </header>
        <main id="main">
            @yield('main')
        </main>
        <footer class="foot" lang="en">
            <div class="wrap">
                <div class="cols">
                    <div class="about">
                        <img src="/packrs-logo.png" alt="Packrs Courier" width="125" height="60" loading="lazy">
                        <p>{{ config('site.description') }}</p>
                        <ul>
                            <li><a href="tel:{{ $phone }}">{{ config('seo.phone_display') }}</a></li>
                            <li><a href="mailto:{{ config('seo.email') }}">{{ config('seo.email') }}</a></li>
                            <li>Kathmandu, Bagmati Province, Nepal</li>
                        </ul>
                    </div>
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
                            <li><a href="/rates">Delivery Rates</a></li>
                            <li><a href="/rates/international">International Rates</a></li>
                            <li><a href="/delivery">Delivery by City</a></li>
                            <li><a href="/online-business-delivery">For Online Shops</a></li>
                            <li><a href="/guides">Delivery Guides</a></li>
                            <li><a href="{{ $lang === 'ne' ? '/' : '/ne' }}" lang="{{ $lang === 'ne' ? 'en' : 'ne' }}">{{ $lang === 'ne' ? 'English' : 'नेपाली' }}</a></li>
                        </ul>
                    </div>
                    <div>
                        <h3>Company</h3>
                        <ul>
                            <li><a href="/about">About</a></li>
                            <li><a href="/coverage">Coverage Area</a></li>
                            <li><a href="/book">Book Pickup</a></li>
                            <li><a href="/track">Track Shipment</a></li>
                            <li><a href="/contact">Contact</a></li>
                            <li><a href="/vacancies">Vacancies</a></li>
                            <li><a href="/privacy-policy">Privacy Policy</a></li>
                        </ul>
                    </div>
                </div>
                <div class="end">
                    <p>© {{ date('Y') }} {{ config('seo.name') }}. All rights reserved.</p>
                    <p>Kathmandu · Lalitpur · Bhaktapur</p>
                </div>
            </div>
        </footer>
        <nav class="thumb" aria-label="Quick links" lang="en">
            <a href="tel:{{ $phone }}">Call</a>
            <a href="/track">Track</a>
            <a href="/book">Book Pickup</a>
        </nav>
        @includeWhen(\App\Http\Controllers\Api\V1\ChatController::isOn(), 'partials.chat')
    </body>
</html>
