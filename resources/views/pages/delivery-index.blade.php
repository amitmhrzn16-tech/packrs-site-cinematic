@extends('layouts.site')
@section('head')
    @include('partials.head', [
        'title' => 'Courier from Kathmandu to Any City in Nepal | Rates | Packrs',
        'description' => "Courier rates from Kathmandu to Pokhara, Chitwan, Butwal, Biratnagar and $count destinations in Nepal. Branch pickup or home delivery. Compare cities and book.",
        'path' => '/delivery',
        'crumbs' => [['Home', '/'], ['Delivery by city', '/delivery']],
    ])
@endsection
@section('main')
    <h1 class="font-display text-4xl font-bold sm:text-5xl">Courier service from Kathmandu to the rest of Nepal</h1>
    <p class="mt-5 text-lg text-white/70">Packrs sends parcels from Kathmandu to {{ $count }} destinations. Your customer can collect the parcel at the branch, or we deliver it to their home for Rs 50 more.</p>
    <h2 class="mt-12 font-display text-2xl font-bold">Rates to main cities, up to 2 kg</h2>
    @include('partials.city-rates')
    <p class="mt-4 text-white/70">Your city isn't in the table? <a class="text-packrs-teal underline underline-offset-4" href="/rates">Search all {{ $count }} destinations in the rate calculator</a>.</p>
    <h2 class="mt-12 font-display text-2xl font-bold">Heavier than 2 kg</h2>
    <p class="mt-3 text-white/70">Each extra kg costs half of that destination's price. A 5 kg parcel to Pokhara, collected at the branch, comes to
        @php $p = $cities->firstWhere('slug', 'pokhara'); @endphp
        Rs {{ number_format($p['branch_rate']) }} plus 3 × Rs {{ number_format($p['branch_rate'] / 2) }}, which is Rs {{ number_format(collect($p['table'])->firstWhere('kg', 5)['branch']) }}.</p>
    <p class="mt-8 flex flex-wrap gap-3"><a class="btn-glow" href="/book">Book a pickup</a><a class="btn-ghost" href="/online-business-delivery">I run an online shop</a></p>
@endsection
