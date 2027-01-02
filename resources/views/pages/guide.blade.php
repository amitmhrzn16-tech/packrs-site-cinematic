{{-- One article. Its title and date are in config/guides.php, its text in resources/content/guides. --}}
@extends('layouts.site')
@php($day = Illuminate\Support\Carbon::parse($guide['date']))
@section('head')
    @include('partials.head', [
        'title' => $guide['title'],
        'description' => $guide['description'],
        'path' => "/guides/$slug",
        'crumbs' => [['Home', '/'], ['Guides', '/guides'], [$guide['title'], "/guides/$slug"]],
        'posting' => [
            '@type' => 'Article',
            'headline' => $guide['title'],
            'description' => $guide['description'],
            'datePublished' => $guide['date'],
            'image' => config('seo.url').'/og.png',
            'mainEntityOfPage' => config('seo.url')."/guides/$slug",
            'author' => ['@id' => config('seo.url').'/#business'],
            'publisher' => ['@id' => config('seo.url').'/#business'],
        ],
    ])
@endsection
@section('main')
@include('partials.top', ['scene' => $guide['scene'], 'title' => $guide['title'], 'crumbs' => [['Home', '/'], ['Guides', '/guides'], [$guide['title'], "/guides/$slug"]]])
<section class="band"><div class="wrap">
    <div class="prose guide">
        <p class="hint">Packrs Courier, <time datetime="{{ $guide['date'] }}">{{ $day->format('j F Y') }}</time></p>
        {!! $html !!}
    </div>
    <p class="btns after-lg"><a class="btn" href="/book">Book a pickup</a><a class="btn line" href="tel:{{ config('seo.phone') }}">Call {{ config('seo.phone_display') }}</a></p>
</div></section>
@if ($others)
<section class="band pale"><div class="wrap">
    <div class="head"><h2>More guides</h2></div>
    <ul class="rows">@foreach ($others as $other => $g)<li data-rise><a href="/guides/{{ $other }}"><span class="name">{{ $g['title'] }}</span><span class="go" aria-hidden="true">→</span></a></li>@endforeach</ul>
</div></section>
@endif
@endsection
