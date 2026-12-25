@extends('layouts.site')
@section('head')
    @include('partials.head', ['title' => $page['title'], 'description' => $page['description'], 'path' => $page['path'], 'index' => $page['index'], 'ogImage' => $page['og_image'], 'seo' => $page['seo'], 'crumbs' => [['Home', '/'], ['Contact', '/contact']]])
@endsection
@section('main')
@include('partials.top', ['scene' => 'contact', 'eyebrow' => $t['eyebrow'], 'title' => $t['title'], 'text' => $t['description']])
<section class="band">
    <div class="wrap">
        <div class="contact">
            <a data-rise href="tel:{{ config('seo.phone') }}"><span>Call us</span><b class="num">{{ config('seo.phone_display') }}</b><span class="soft">Fastest for urgent pickups</span></a>
            <a data-rise href="mailto:{{ config('seo.email') }}"><span>Email us</span><b>{{ config('seo.email') }}</b><span class="soft">We reply within a few hours</span></a>
            <div data-rise><span>Service area</span><b>Kathmandu Valley, Nepal</b><span class="soft">Kathmandu · Lalitpur · Bhaktapur</span></div>
            <div data-rise><span>Hours</span><b>8:00 AM – 8:00 PM</b><span class="soft">Seven days a week</span></div>
        </div>
    </div>
</section>
<section class="band same">
    <div class="wrap"><div class="box on-ink" data-rise>
        <h2>{{ $t['business_heading'] }}</h2>
        <p class="lead soft">{{ $t['business_body'] }}</p>
        <p class="btns"><a class="btn" href="mailto:{{ config('seo.email') }}?subject=Business%20enquiry">Email {{ config('seo.email') }}</a></p>
    </div></div>
</section>
@endsection
