@php
    $nav = ['/' => 'Home', '/services' => 'Services', '/coverage' => 'Coverage', '/rates' => 'Rates', '/online-business-delivery' => 'Online shops', '/track' => 'Track', '/contact' => 'Contact'];
    $lang = $lang ?? 'en';
@endphp
<!doctype html>
<html lang="{{ $lang }}">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        @include('partials.icons')
        @yield('head')
        @vite(['resources/js/index.css'])
    </head>
    <body>
        <header class="border-b border-white/10">
            <div class="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-3 px-4 py-4 sm:px-6">
                <a href="/"><img src="/packrs-logo.png" alt="Packrs Courier" width="83" height="40" class="h-10 w-auto"></a>
                <nav aria-label="Main" class="order-last flex w-full flex-wrap gap-x-5 gap-y-2 text-sm text-white/80 md:order-none md:w-auto">
                    @foreach ($nav as $href => $label)
                        <a class="py-1 hover:text-white" href="{{ $href }}">{{ $label }}</a>
                    @endforeach
                </nav>
                <a href="/book" class="btn-glow text-sm">Book pickup</a>
            </div>
        </header>
        <main class="mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-16">
            @yield('main')
        </main>
        <footer class="border-t border-white/10 text-sm text-white/60">
            <div class="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-10 sm:px-6">
                <p><strong class="text-white/80">Packrs Courier</strong>, Kathmandu, Nepal ·
                    <a class="hover:text-white" href="tel:{{ config('seo.phone') }}">{{ config('seo.phone_display') }}</a> ·
                    <a class="hover:text-white" href="mailto:{{ config('seo.email') }}">{{ config('seo.email') }}</a></p>
                <p class="flex flex-wrap gap-x-5 gap-y-2">
                    <a class="hover:text-white" href="/delivery">Delivery by city</a>
                    <a class="hover:text-white" href="/services/cash-on-delivery">Cash on delivery</a>
                    <a class="hover:text-white" href="/rates/international">International rates</a>
                    <a class="hover:text-white" href="/about">About</a>
                    <a class="hover:text-white" href="/privacy-policy">Privacy policy</a>
                    <a class="hover:text-white" href="{{ $lang === 'ne' ? '/' : '/ne' }}" lang="{{ $lang === 'ne' ? 'en' : 'ne' }}">{{ $lang === 'ne' ? 'English' : 'नेपाली' }}</a>
                </p>
            </div>
        </footer>
    </body>
</html>
