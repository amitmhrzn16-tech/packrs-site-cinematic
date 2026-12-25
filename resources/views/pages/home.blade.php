{{-- The words are the editable ones from Pages & Modules (App\Support\SiteText). The scenes behind them:
     still pictures first, then the 3D ride in resources/js/ride where the phone can draw it. --}}
@extends('layouts.site')
@section('head')
    @include('partials.head', ['title' => $page['title'], 'description' => $page['description'], 'path' => $page['path'], 'index' => $page['index'], 'ogImage' => $page['og_image'], 'seo' => $page['seo'], 'languages' => ['en' => '/', 'ne' => '/ne']])
    <link rel="preload" as="image" href="/ride/1-tall.webp?v={{ @filemtime(public_path('ride/1-tall.webp')) }}" media="(orientation: portrait)" fetchpriority="high">
    <link rel="preload" as="image" href="/ride/1-wide.webp?v={{ @filemtime(public_path('ride/1-wide.webp')) }}" media="(orientation: landscape)" fetchpriority="high">
@endsection
@php
    $pins = $cities->filter(fn ($c) => config("site.map.{$c['slug']}"))->values()->map(fn ($c) => [
        'name' => $c['name'], 'path' => $c['path'], 'branch' => $c['branch_rate'], 'home' => $c['home_rate'],
        'x' => config("site.map.{$c['slug']}.0"), 'y' => config("site.map.{$c['slug']}.1"),
    ]);
    // A new scene file gets a new address, so nobody plays new movement on an old one.
    $version = collect(['home-1', 'home-2', 'home-3', 'track', 'home-5'])->max(fn ($f) => @filemtime(public_path("scenes/$f.bin")));
    $scenes = ['home' => 'Hadigaun', 'about' => 'Rush', 'services' => 'Map', 'tracking' => 'Track', 'success' => 'COD'];
@endphp
@section('main')
<div class="ride" id="ride" data-cities="{{ $pins->toJson() }}" data-v="{{ $version }}">
    <script>
        // Before the first look: can this phone draw the 3D? If not, the scenes stay pictures.
        (function (ride) {
            var net = navigator.connection || {}, ok = false;
            try {
                var gl = document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: true });
                ok = !!gl && 'DecompressionStream' in window;
                if (gl) gl.getExtension('WEBGL_lose_context').loseContext(); // a probe shouldn't hold graphics memory
            } catch (e) {}
            if (ok && !net.saveData && !/2g/.test(net.effectiveType || '') && !matchMedia('(prefers-reduced-motion: reduce)').matches) ride.classList.add('on');
            else ride.dataset.still = '1';
        })(document.getElementById('ride'));
    </script>
    <div class="stage">
        <canvas aria-hidden="true"></canvas>
        <div class="scrim"></div>
    </div>
    <div class="scenes">
        <section class="scene morning" id="home" aria-labelledby="scene-1">
            @include('partials.still', ['n' => 1, 'first' => true])
            <div class="say">
                <h1 id="scene-1"><span class="eyebrow">{{ $t['z0_eyebrow'] }}</span> <span class="shout">{{ $t['z0_title_line1'] }}<br><em>{{ $t['z0_title_line2'] }}</em></span></h1>
                <p class="lead">{{ $t['z0_subtitle'] }}</p>
                <p class="down">Scroll ↓</p>
            </div>
        </section>
        <section class="scene rush" id="about" aria-labelledby="scene-2">
            @include('partials.still', ['n' => 2])
            <div class="say">
                <p class="eyebrow">{{ $t['z1_eyebrow'] }}</p>
                <h2 class="shout" id="scene-2">{{ $t['z1_title_line1'] }}<br><em>{{ $t['z1_title_line2'] }}</em></h2>
                <div class="figures">
                    <p><b class="num">{{ $t['z1_big_number'] }}</b><span>{{ $t['z1_big_number_label'] }}</span></p>
                    <p class="glass"><span>{{ $t['z1_sla_label'] }}</span><b class="num" id="ride-clock">6.0h</b></p>
                </div>
            </div>
        </section>
        <section class="scene nepal" id="services" aria-labelledby="scene-3">
            @include('partials.still', ['n' => 3])
            <div class="say">
                <p class="eyebrow">{{ $t['z2_eyebrow'] }}</p>
                <h2 class="shout" id="scene-3">{{ $t['z2_title_line1'] }}<br><em>{{ $t['z2_title_line2'] }}</em></h2>
                <p class="lead">{{ $t['z2_subtitle'] }}</p>
                <ul class="stats">
                    <li class="glass"><b class="num" data-count="{{ $count }}">{{ number_format($count) }}</b><span>Destinations</span></li>
                    <li class="glass"><b class="num" data-count="{{ config('site.districts') }}">{{ config('site.districts') }}</b><span>Districts</span></li>
                    <li class="glass"><b class="num" data-count="{{ config('site.crew') }}">{{ config('site.crew') }}</b><span>Crew on road</span></li>
                </ul>
            </div>
        </section>
        <section class="scene night" id="tracking" aria-labelledby="scene-4">
            @include('partials.still', ['n' => 4])
            <div class="say">
                <p class="eyebrow">{{ $t['z3_eyebrow'] }}</p>
                <h2 class="shout" id="scene-4">{{ $t['z3_title_line1'] }}<br><em>{{ $t['z3_title_line2'] }}</em></h2>
                @include('partials.track-link')
            </div>
        </section>
        <section class="scene door" id="success" aria-labelledby="scene-5">
            @include('partials.still', ['n' => 5])
            <div class="say">
                <p class="eyebrow">{{ $t['z4_eyebrow'] }}</p>
                <h2 class="shout" id="scene-5">{{ $t['z4_title_line1'] }}<br>{{ $t['z4_title_line2'] }}<br><em>{{ $t['z4_title_line3'] }}</em></h2>
                <p class="lead">{{ $t['z4_subtitle'] }}</p>
                <div class="glass reach" id="contact">
                    <p><span>Phone</span><a href="tel:{{ config('seo.phone') }}">{{ config('seo.phone_display') }}</a></p>
                    <p><span>Email</span><a href="mailto:{{ config('seo.email') }}">{{ config('seo.email') }}</a></p>
                    <p><span>HQ</span>Hadigaun · Kathmandu · Nepal</p>
                </div>
            </div>
        </section>
    </div>
    <div class="over">
        <a class="pin-tag glass" href="/delivery" hidden><b></b><dl><div><dt>Branch pickup</dt><dd class="num"></dd></div><div><dt>Home delivery</dt><dd class="num"></dd></div></dl></a>
        <div class="rail">
            <i><u></u></i>
            @foreach ($scenes as $id => $name)<a href="#{{ $id }}">{{ $name }}</a>@endforeach
            <button type="button" class="pause" aria-label="Pause the animation" aria-pressed="false"></button>
        </div>
    </div>
</div>

<section class="band">
    <div class="wrap split even">
        @foreach ($page['sections'] as $s)
            <div class="prose" data-rise>@include('partials.sections', ['sections' => [$s]])</div>
        @endforeach
    </div>
</section>
@include('partials.faqs', ['faqs' => $page['faqs']])
@endsection
