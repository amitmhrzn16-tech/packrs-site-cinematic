@extends('layouts.site')
@section('head')
    <title>Page not found | Packrs Courier</title>
    <meta name="robots" content="noindex">
@endsection
@section('main')
@include('partials.top', ['scene' => 'lost', 'title' => "This page doesn't exist", 'text' => 'The address may be old or mistyped. These are the pages people look for most.'])
<section class="band"><div class="wrap"><p class="btns">
    <a class="btn" href="/rates">Check a rate</a>
    <a class="btn line" href="/track">Track a parcel</a>
    <a class="btn line" href="/book">Book a pickup</a>
</p></div></section>
@endsection
