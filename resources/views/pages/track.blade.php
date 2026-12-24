@extends('layouts.site')
@section('head')
    @include('partials.head', ['title' => $page['title'], 'description' => $page['description'], 'path' => $page['path'], 'index' => $page['index'], 'ogImage' => $page['og_image'], 'seo' => $page['seo'], 'crumbs' => [['Home', '/'], ['Track', '/track']]])
@endsection
@section('main')
@include('partials.top', ['title' => $t['title'], 'text' => $t['description']])
<section class="band">
    <div class="wrap split even">
        <div class="box on-ink">
            <h2>You have a tracking ID</h2>
            <p class="lead soft">Open our parcel system and enter the ID to see where your parcel is.</p>
            <p class="btns"><a class="btn" href="{{ config('seo.tracking_url') }}" target="_blank" rel="noopener">Open parcel tracking</a></p>
        </div>
        <div class="box" style="background:var(--sun-pale);color:var(--ink)">
            <h2>You don't have one</h2>
            <p class="lead soft">Call us with the receiver's name and phone number, and we'll look it up.</p>
            <p class="btns"><a class="btn" href="tel:{{ config('seo.phone') }}">Call {{ config('seo.phone_display') }}</a></p>
        </div>
    </div>
</section>
@endsection
