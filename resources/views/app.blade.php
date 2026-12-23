<!doctype html>
<html lang="en">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        @include('partials.icons')
        @if ($page)
            @include('partials.head', ['title' => $page['title'], 'description' => $page['description'], 'path' => $page['path'], 'index' => $page['index'], 'ogImage' => $page['og_image'], 'languages' => $page['path'] === '/' ? ['en' => '/', 'ne' => '/ne'] : []])
        @else
            <title>Packrs Courier</title>
            <meta name="robots" content="noindex">
        @endif
        @viteReactRefresh
        @vite(['resources/js/main.jsx'])
    </head>
    <body>
        {{-- React replaces this on load with the same page. It is here for Google's first read and for slow phones. --}}
        <div id="root">
            @if ($page)
                <main class="mx-auto max-w-4xl px-4 py-16 sm:px-6">
                    <h1 class="font-display text-4xl font-bold">{{ $page['h1'] ?? Str::before($page['title'], ' | ') }}</h1>
                    <p class="mt-4 text-white/70">{{ $page['description'] }}</p>
                    @include('partials.sections', ['sections' => $page['sections'], 'faqs' => $page['faqs']])
                    @if ($cities->isNotEmpty())
                        @include('partials.city-rates', ['cities' => $cities])
                    @endif
                    <nav class="mt-10 flex flex-wrap gap-4 text-packrs-teal">
                        <a href="/">Home</a>
                        <a href="/services">Services</a>
                        <a href="/services/cash-on-delivery">Cash on delivery</a>
                        <a href="/online-business-delivery">Online shops</a>
                        <a href="/coverage">Coverage</a>
                        <a href="/delivery">Delivery by city</a>
                        <a href="/rates">Rates</a>
                        <a href="/rates/international">International rates</a>
                        <a href="/book">Book a pickup</a>
                        <a href="/track">Track a parcel</a>
                        <a href="/about">About</a>
                        <a href="/contact">Contact</a>
                        <a href="/ne" lang="ne">नेपाली</a>
                    </nav>
                </main>
            @endif
        </div>
    </body>
</html>
