@extends('layouts.site')
@php
    $n = $city['name'];
    $branch = $city['branch'] ?? null;
    $rs = fn ($v) => 'Rs '.number_format($v);
@endphp
@section('head')
    @include('partials.head', [
        'title' => "Courier Kathmandu to $n | Rate from {$rs($city['branch_rate'])} | Packrs",
        'description' => "Send a parcel from Kathmandu to $n: {$rs($city['branch_rate'])} to the branch or {$rs($city['home_rate'])} to the home, for up to {$city['base_kg']} kg. See prices by weight and book a pickup.",
        'path' => $city['path'],
        'crumbs' => [['Home', '/'], ['Delivery by city', '/delivery'], ["Kathmandu to $n", $city['path']]],
    ])
@endsection
@section('main')
@include('partials.top', [
    'scene' => 'city-'.config('site.land.'.$city['slug'], 'plain'),
    'word' => $n,
    'still' => 'city-'.$city['slug'],
    'title' => "Courier from Kathmandu to $n",
    'text' => "A parcel of up to {$city['base_kg']} kg costs {$rs($city['branch_rate'])} when it's collected at the ".($branch ? "$branch branch" : 'branch').", or {$rs($city['home_rate'])} delivered to the home.",
    'crumbs' => [['Home', '/'], ['Delivery by city', '/delivery'], [$n, $city['path']]],
])
<section class="band">
    <div class="wrap split even">
        <div>
            <div class="head"><h2>Price by weight</h2></div>
            <table class="table">
                <caption class="sr">Courier price from Kathmandu to {{ $n }} by weight</caption>
                <thead><tr><th scope="col">Weight</th><th scope="col">Branch pickup</th><th scope="col">Home delivery</th></tr></thead>
                <tbody>
                    @foreach ($city['table'] as $row)
                        <tr><th scope="row">{{ $row['kg'] }} kg</th><td>{{ $rs($row['branch']) }}</td><td>{{ $rs($row['home']) }}</td></tr>
                    @endforeach
                </tbody>
            </table>
            <p class="hint after">Part of a kg counts as a full kg. <a class="link" href="/rates">Work out another weight</a>.</p>
        </div>
        <div>@include('partials.map', ['only' => $city['slug']])</div>
    </div>
</section>
@if ($city['areas'])
<section class="band pale">
    <div class="wrap" data-rise>
        <div class="head"><h2>Areas we reach in {{ $n }}</h2></div>
        <p class="lead names">{{ implode(', ', $city['areas']) }}.</p>
        <p class="after">If the customer's area isn't listed, call <a class="link" href="tel:{{ config('seo.phone') }}">{{ config('seo.phone_display') }}</a> before you send.</p>
    </div>
</section>
@endif
<section class="band">
    <div class="wrap prose" data-rise>
        <h2>How to send it</h2>
        <ol>
            <li>Book a pickup from your address in Kathmandu Valley.</li>
            <li>Write the receiver's name, phone number and full address in {{ $n }} on the parcel.</li>
            <li>Choose branch pickup or home delivery.</li>
            <li>Want the customer to pay on delivery? Call us first, and we'll confirm whether it's available for {{ $n }}.</li>
        </ol>
        <p class="btns"><a class="btn" href="/book">Book a pickup</a><a class="btn line" href="tel:{{ config('seo.phone') }}">Call {{ config('seo.phone_display') }}</a></p>
    </div>
</section>
@if ($nearby->isNotEmpty())
<section class="band same">
    <div class="wrap">
        <div class="head"><h2>Other cities in {{ $city['province'] }} Province</h2></div>
        <ul class="rows">@foreach ($nearby as $c)<li data-rise><a href="{{ $c['path'] }}"><span class="name">Kathmandu to {{ $c['name'] }}</span><span class="go" aria-hidden="true">→</span></a></li>@endforeach</ul>
    </div>
</section>
@endif
@endsection
