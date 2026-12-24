@extends('layouts.site')
@php $crumbs = [['Home', '/'], ['Services', '/services'], [$service['name'], $page['path']]]; @endphp
@section('head')
    @include('partials.head', ['title' => $page['title'], 'description' => $page['description'], 'path' => $page['path'], 'index' => $page['index'], 'ogImage' => $page['og_image'], 'seo' => $page['seo'], 'crumbs' => $crumbs])
@endsection
@section('main')
@include('partials.top', ['scene' => $slug, 'eyebrow' => 'Service', 'title' => $service['name'], 'text' => $service['description'], 'crumbs' => []])
<section class="band">
    <div class="wrap split">
        <div class="head">
            <h2>What's included</h2>
            <p class="btns"><a class="btn" href="/book">Book this service</a><a class="btn line" href="tel:{{ config('seo.phone') }}">Call {{ config('seo.phone_display') }}</a></p>
        </div>
        <ul class="ticks two">@foreach (config('site.included') as $i)<li data-rise>{{ $i }}</li>@endforeach</ul>
    </div>
</section>
@if ($page['sections'])
<section class="band pale"><div class="wrap split even">
    @foreach ($page['sections'] as $s)<div class="prose" data-rise>@include('partials.sections', ['sections' => [$s]])</div>@endforeach
</div></section>
@endif
<section class="band">
    <div class="wrap">
        <div class="head"><h3 class="h2">Other services</h3></div>
        <ul class="rows">
            @foreach (config('site.services') as $other => $s)
                @continue ($other === $slug)
                <li data-rise><a href="/services/{{ $other }}"><span class="name">{{ $s['name'] }}</span><span class="go" aria-hidden="true">→</span></a></li>
            @endforeach
        </ul>
    </div>
</section>
@endsection
