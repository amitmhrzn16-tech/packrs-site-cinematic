@extends('layouts.site')
@section('head')
    <title>Page not found | Packrs Courier</title>
    <meta name="robots" content="noindex">
@endsection
@section('main')
    <h1 class="font-display text-4xl font-bold">This page doesn't exist</h1>
    <p class="mt-4 text-white/70">The address may be old or mistyped. These are the pages people look for most.</p>
    <p class="mt-6 flex flex-wrap gap-3">
        <a class="btn-glow" href="/rates">Check a rate</a>
        <a class="btn-ghost" href="/track">Track a parcel</a>
        <a class="btn-ghost" href="/book">Book a pickup</a>
    </p>
@endsection
