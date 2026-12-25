@extends('layouts.site')
@section('head')
    @include('partials.head', ['title' => $page['title'], 'description' => $page['description'], 'path' => $page['path'], 'index' => $page['index'], 'ogImage' => $page['og_image'], 'seo' => $page['seo'], 'crumbs' => [['Home', '/'], ['Coverage', '/coverage']]])
@endsection
@section('main')
@include('partials.top', ['scene' => 'coverage', 'eyebrow' => $t['eyebrow'], 'title' => $t['title'], 'text' => $t['description']])
<section class="band">
    <div class="wrap">
        <div class="head"><h2>Inside Kathmandu Valley</h2></div>
        <ul class="areas">
            @foreach (config('site.areas') as $city => $hoods)
                <li data-rise data-tilt><h3>{{ $city }}</h3><ul class="chips">@foreach ($hoods as $h)<li>{{ $h }}</li>@endforeach</ul></li>
            @endforeach
        </ul>
    </div>
</section>
<section class="band same">
    <div class="wrap">
        @include('partials.map')
        <div class="head"><h2>Kathmandu to main cities, up to 2 kg</h2></div>
        @include('partials.city-rates')
        <p class="after"><a class="link" href="/delivery">More about delivery outside the valley</a></p>
    </div>
</section>
<section class="band same">
    <div class="wrap"><div class="box on-ink" data-rise>
        <h3 class="h2">{{ $t['no_area_heading'] }}</h3>
        <p class="lead soft">{{ $t['no_area_body'] }}</p>
        <p class="btns"><a class="btn" href="tel:{{ config('seo.phone') }}">Call {{ config('seo.phone_display') }}</a><a class="btn line" href="/contact">Send a message</a></p>
    </div></div>
</section>
@endsection
