{{-- Everything Google and link previews read. $title, $description, $path; optional $ogImage, $crumbs, $posting (a job), $index, $languages, $faqs, $seo (the admin's SEO row) --}}
@php
    $seo = $seo ?? null;
    $url = $seo?->canonical_url ?: config('seo.url').($path === '/' ? '/' : $path);
    $image = ($ogImage ?? null) ?: config('seo.url').'/og.png';
    $graph = [[
        '@type' => 'LocalBusiness',
        '@id' => config('seo.url').'/#business',
        'name' => config('seo.name'),
        'alternateName' => config('seo.alternate_names'),
        'url' => config('seo.url').'/',
        'logo' => config('seo.url').'/packrs-logo.png',
        'image' => config('seo.url').'/og.png',
        'telephone' => config('seo.phone'),
        'email' => config('seo.email'),
        'address' => [
            '@type' => 'PostalAddress',
            'streetAddress' => 'Hadigaun',
            'addressLocality' => 'Kathmandu',
            'postalCode' => '44600',
            'addressCountry' => 'NP',
        ],
        'areaServed' => ['@type' => 'Country', 'name' => 'Nepal'],
        'sameAs' => config('seo.profiles'),
    ], [
        '@type' => 'WebSite',
        '@id' => config('seo.url').'/#website',
        'name' => config('seo.name'),
        'alternateName' => config('seo.alternate_names'),
        'url' => config('seo.url').'/',
        'publisher' => ['@id' => config('seo.url').'/#business'],
    ]];
    if (! empty($crumbs)) {
        $graph[] = [
            '@type' => 'BreadcrumbList',
            'itemListElement' => collect($crumbs)->map(fn ($c, $i) => [
                '@type' => 'ListItem', 'position' => $i + 1, 'name' => $c[0], 'item' => config('seo.url').$c[1],
            ])->all(),
        ];
    }
    if (! empty($posting)) {
        $graph[] = $posting;
    }
@endphp
<title>{{ $title }}</title>
<meta name="description" content="{{ $description }}">
<meta name="robots" content="{{ ($index ?? true) ? 'index' : 'noindex' }},{{ ($seo?->robots_follow ?? true) ? 'follow' : 'nofollow' }}">
@if (! empty($seo?->keywords))
<meta name="keywords" content="{{ implode(', ', (array) $seo->keywords) }}">
@endif
<link rel="canonical" href="{{ $url }}">
@foreach ($languages ?? [] as $code => $langPath)
<link rel="alternate" hreflang="{{ $code }}" href="{{ config('seo.url').$langPath }}">
@endforeach
<meta property="og:type" content="{{ $seo?->og_type ?: 'website' }}">
<meta property="og:site_name" content="{{ config('seo.name') }}">
<meta property="og:title" content="{{ $seo?->og_title ?: $title }}">
<meta property="og:description" content="{{ $seo?->og_description ?: $description }}">
<meta property="og:url" content="{{ $url }}">
<meta property="og:image" content="{{ $image }}">
<meta name="twitter:card" content="{{ $seo?->twitter_card ?: 'summary_large_image' }}">
<meta name="twitter:title" content="{{ $seo?->og_title ?: $title }}">
<meta name="twitter:description" content="{{ $seo?->og_description ?: $description }}">
<meta name="twitter:image" content="{{ $image }}">
<script type="application/ld+json">{!! json_encode(['@@context' => 'https://schema.org', '@graph' => $graph], JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_HEX_TAG) !!}</script>
