@extends('layouts.site')
@section('head')
    @include('partials.head', [
        'title' => 'Courier from Kathmandu to Any City in Nepal | Rates | Packrs',
        'description' => "Courier rates from Kathmandu to Pokhara, Chitwan, Butwal, Biratnagar and $count destinations in Nepal. Branch pickup or home delivery. Compare cities and book.",
        'path' => '/delivery',
        'crumbs' => [['Home', '/'], ['Delivery by city', '/delivery']],
    ])
@endsection
@php $p = $cities->firstWhere('slug', 'pokhara'); @endphp
@section('main')
@include('partials.top', [
    'title' => 'Courier service from Kathmandu to the rest of Nepal',
    'text' => "We send parcels from Kathmandu to $count destinations. Your customer can collect the parcel at the branch, or we deliver it to their home for Rs 50 more.",
])
<section class="band">
    <div class="wrap">
        @include('partials.map')
        <div class="head"></div>
        <div class="head"><h2>Rates to main cities, up to 2 kg</h2></div>
        @include('partials.city-rates')
        <p class="btns" style="margin-top:26px"><a class="btn line" href="/rates">Search all {{ $count }} destinations</a></p>
    </div>
</section>
<section class="band pale">
    <div class="wrap split even">
        <div class="prose">
            <h2>Heavier than 2 kg</h2>
            @if ($p)
            <p>Each extra kg costs half of that destination's price. A 5 kg parcel to Pokhara, collected at the branch, comes to Rs {{ number_format($p['branch_rate']) }} plus 3 × Rs {{ number_format($p['branch_rate'] / 2) }}, which is Rs {{ number_format(collect($p['table'])->firstWhere('kg', 5)['branch']) }}.</p>
            @endif
        </div>
        <div class="prose">
            <h2>Send your first parcel</h2>
            <p>We pick up from your door in Kathmandu, Lalitpur and Bhaktapur.</p>
            <p class="btns"><a class="btn" href="/book">Book a pickup</a><a class="btn line" href="/online-business-delivery">I run an online shop</a></p>
        </div>
    </div>
</section>
@endsection
