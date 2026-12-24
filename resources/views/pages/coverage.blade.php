@extends('layouts.site')
@section('head')
    @include('partials.head', ['title' => $page['title'], 'description' => $page['description'], 'path' => $page['path'], 'index' => $page['index'], 'ogImage' => $page['og_image'], 'seo' => $page['seo'], 'crumbs' => [['Home', '/'], ['Where we deliver', '/coverage']]])
@endsection
@section('main')
@include('partials.top', ['title' => $t['title'], 'text' => $t['description']])
<section class="band">
    <div class="wrap">
        <div class="head"><h2>Inside Kathmandu Valley</h2><p class="lead soft">We pick up and deliver in these areas, and in the streets between them.</p></div>
        <ul class="areas">
            @foreach (config('site.areas') as $city => $hoods)
                <li><h3>{{ $city }}</h3><p>{{ implode(', ', $hoods) }}</p></li>
            @endforeach
        </ul>
    </div>
</section>
<section class="band same">
    <div class="wrap">
        <div class="head"><h2>Outside the valley</h2><p class="lead soft">{{ $count }} destinations. These are the prices to the main cities, for up to 2 kg.</p></div>
        @include('partials.map')
        <div class="head"></div>
        @include('partials.city-rates')
        <p class="btns" style="margin-top:26px"><a class="btn line" href="/delivery">More about delivery by city</a><a class="btn line" href="/rates">Search every destination</a></p>
    </div>
</section>
<section class="band same">
    <div class="wrap"><div class="box on-ink">
        <h2>{{ $t['no_area_heading'] }}</h2>
        <p class="lead soft">{{ $t['no_area_body'] }}</p>
        <p class="btns"><a class="btn" href="tel:{{ config('seo.phone') }}">Call {{ config('seo.phone_display') }}</a><a class="btn line" href="/contact">Other ways to reach us</a></p>
    </div></div>
</section>
@endsection
