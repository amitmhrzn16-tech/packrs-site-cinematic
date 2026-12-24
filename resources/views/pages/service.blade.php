@extends('layouts.site')
@php $crumbs = [['Home', '/'], ['Services', '/services'], [$service['name'], $page['path']]]; @endphp
@section('head')
    @include('partials.head', ['title' => $page['title'], 'description' => $page['description'], 'path' => $page['path'], 'index' => $page['index'], 'ogImage' => $page['og_image'], 'seo' => $page['seo'], 'crumbs' => $crumbs])
@endsection
@section('main')
@include('partials.top', ['title' => $service['name'], 'text' => $service['description'], 'crumbs' => $crumbs])
<section class="band">
    <div class="wrap split">
        <div class="head">
            <h2>What's included</h2>
            <p class="btns"><a class="btn" href="/book">Book a pickup</a></p>
        </div>
        <ul class="ticks two">@foreach (config('site.included') as $i)<li>{{ $i }}</li>@endforeach</ul>
    </div>
</section>
@if ($page['sections'])
<section class="band pale"><div class="wrap"><div class="prose">@include('partials.sections', ['sections' => $page['sections']])</div></div></section>
@endif
<section class="band">
    <div class="wrap">
        <div class="head"><h2>Other services</h2></div>
        @include('partials.service-rows', ['tag' => 'h3', 'skip' => $slug])
    </div>
</section>
@endsection
