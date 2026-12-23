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
    <nav aria-label="Breadcrumb" class="text-sm text-white/50"><a class="hover:text-white" href="/">Home</a> / <a class="hover:text-white" href="/delivery">Delivery by city</a> / {{ $n }}</nav>
    <h1 class="mt-4 font-display text-4xl font-bold sm:text-5xl">Courier from Kathmandu to {{ $n }}</h1>
    <p class="mt-5 text-lg text-white/70">A parcel of up to {{ $city['base_kg'] }} kg costs {{ $rs($city['branch_rate']) }} when it's collected at the {{ $branch ? "$branch branch" : 'branch' }}, or {{ $rs($city['home_rate']) }} delivered to the home.</p>

    <h2 class="mt-12 font-display text-2xl font-bold">Price by weight</h2>
    <div class="mt-6 overflow-x-auto rounded-2xl border border-white/10">
        <table class="w-full text-left text-sm">
            <caption class="sr-only">Courier price from Kathmandu to {{ $n }} by weight</caption>
            <thead class="bg-white/[0.04] text-white/60"><tr>
                <th scope="col" class="px-4 py-3 font-semibold">Weight</th>
                <th scope="col" class="px-4 py-3 text-right font-semibold">Branch pickup</th>
                <th scope="col" class="px-4 py-3 text-right font-semibold">Home delivery</th>
            </tr></thead>
            <tbody class="divide-y divide-white/10">
                @foreach ($city['table'] as $row)
                    <tr><th scope="row" class="px-4 py-3 font-medium">{{ $row['kg'] }} kg</th>
                        <td class="px-4 py-3 text-right tabular-nums">{{ $rs($row['branch']) }}</td>
                        <td class="px-4 py-3 text-right tabular-nums">{{ $rs($row['home']) }}</td></tr>
                @endforeach
            </tbody>
        </table>
    </div>
    <p class="mt-3 text-sm text-white/50">Part of a kg counts as a full kg. <a class="underline underline-offset-4" href="/rates">Work out another weight</a>.</p>

    @if ($city['areas'])
        <h2 class="mt-12 font-display text-2xl font-bold">Areas we reach in {{ $n }}</h2>
        <p class="mt-3 leading-relaxed text-white/70">{{ implode(', ', $city['areas']) }}.</p>
        <p class="mt-3 text-white/70">If the customer's area isn't listed, call <a class="text-packrs-teal underline underline-offset-4" href="tel:{{ config('seo.phone') }}">{{ config('seo.phone_display') }}</a> before you send.</p>
    @endif

    <h2 class="mt-12 font-display text-2xl font-bold">How to send it</h2>
    <ol class="mt-4 list-decimal space-y-2 pl-5 text-white/70">
        <li>Book a pickup from your address in Kathmandu Valley.</li>
        <li>Write the receiver's name, phone number and full address in {{ $n }} on the parcel.</li>
        <li>Choose branch pickup or home delivery.</li>
        <li>Want the customer to pay on delivery? Call us first, and we'll confirm whether it's available for {{ $n }}.</li>
    </ol>
    <p class="mt-8 flex flex-wrap gap-3"><a class="btn-glow" href="/book">Book a pickup</a><a class="btn-ghost" href="tel:{{ config('seo.phone') }}">Call {{ config('seo.phone_display') }}</a></p>

    @if ($nearby->isNotEmpty())
        <h2 class="mt-12 font-display text-2xl font-bold">Other cities in {{ $city['province'] }} Province</h2>
        <p class="mt-3 flex flex-wrap gap-x-6 gap-y-2">
            @foreach ($nearby as $c)<a class="text-packrs-teal underline underline-offset-4" href="{{ $c['path'] }}">Kathmandu to {{ $c['name'] }}</a>@endforeach
        </p>
    @endif
@endsection
