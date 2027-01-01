{{-- International prices for one country. Its prices are in config/countries.php, its text in resources/content/international. --}}
@extends('layouts.site')
@php($crumbs = [['Home', '/'], ['Rates', '/rates'], ['International', '/rates/international'], [$country['name'], "/rates/international/$slug"]])
@section('head')
    @include('partials.head', ['title' => $country['title'], 'description' => $country['description'], 'path' => "/rates/international/$slug", 'crumbs' => $crumbs])
@endsection
@section('main')
@include('partials.top', ['scene' => 'rates-international', 'title' => $country['heading'], 'text' => $country['text'], 'crumbs' => $crumbs])
<section class="band"><div class="wrap">
    <div class="head"><h2>Price by weight</h2></div>
    <table class="table fit">
        <caption class="sr">Courier prices from Nepal to {{ $country['name'] }} by weight</caption>
        <thead><tr><th scope="col">Weight</th>@foreach ($country['columns'] as $c)<th scope="col">{{ $c }}</th>@endforeach</tr></thead>
        <tbody>
            @foreach ($country['prices'] as $kg => $row)
                <tr><th scope="row">{{ $kg }} kg</th>@foreach ($row as $p)<td>{{ is_int($p) ? 'Rs '.number_format($p) : $p }}</td>@endforeach</tr>
            @endforeach
        </tbody>
    </table>
    <p class="hint after"><a class="link" href="/rates/international">Work out another weight or country</a></p>
    <div class="prose guide after-lg">{!! $html !!}</div>
    <p class="btns after-lg"><a class="btn" href="/book">Book a pickup</a><a class="btn line" href="tel:{{ config('seo.phone') }}">Call {{ config('seo.phone_display') }}</a></p>
</div></section>
@endsection
