@extends('layouts.site')
@section('head')
    @include('partials.head', ['title' => $page['title'], 'description' => $page['description'], 'path' => $page['path'], 'index' => $page['index'], 'ogImage' => $page['og_image'], 'seo' => $page['seo'], 'crumbs' => [['Home', '/'], ['Contact', '/contact']]])
@endsection
@section('main')
@include('partials.top', ['title' => $t['title'], 'text' => $t['description']])
<section class="band">
    <div class="wrap">
        <div class="contact">
            <a href="tel:{{ config('seo.phone') }}"><span>Call us</span><b class="num">{{ config('seo.phone_display') }}</b><span class="soft">Fastest for an urgent pickup</span></a>
            <a href="mailto:{{ config('seo.email') }}"><span>Email us</span><b>{{ config('seo.email') }}</b><span class="soft">We reply within a few hours</span></a>
            <div><span>Open</span><b>8 AM to 8 PM</b><span class="soft">Seven days a week</span></div>
            <div><span>Office</span><b>Hadigaun, Kathmandu</b><span class="soft">Pickup in Kathmandu, Lalitpur and Bhaktapur</span></div>
        </div>
    </div>
</section>
<section class="band same">
    <div class="wrap"><div class="box on-ink">
        <h2>{{ $t['business_heading'] }}</h2>
        <p class="lead soft">{{ $t['business_body'] }}</p>
        <p class="btns"><a class="btn" href="mailto:{{ config('seo.email') }}?subject=Business%20enquiry">Email us about your shop</a><a class="btn line" href="/online-business-delivery">Delivery for online shops</a></p>
    </div></div>
</section>
@endsection
