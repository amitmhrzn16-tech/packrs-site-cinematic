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
@include('partials.top', [
    'scene' => 'delivery',
    'title' => 'Courier service from Kathmandu to the rest of Nepal',
    'text' => "Packrs sends parcels from Kathmandu to $count destinations. Your customer can collect the parcel at the branch, or we deliver it to their home for Rs 50 more.",
])
<section class="band">
    <div class="wrap">
        @include('partials.map')
        <div class="head"><h2>Rates to main cities, up to 2 kg</h2></div>
        @include('partials.city-rates')
        <p class="after">Your city isn't in the table? <a class="link" href="/rates">Search all {{ $count }} destinations in the rate calculator</a>.</p>
    </div>
</section>
<section class="band pale">
    <div class="wrap prose" data-rise>
        <h2>Heavier than 2 kg</h2>
        @php $p = $cities->firstWhere('slug', 'pokhara'); @endphp
        @if ($p)
            <p>Each extra kg costs half of that destination's price. A 5 kg parcel to Pokhara, collected at the branch, comes to Rs {{ number_format($p['branch_rate']) }} plus 3 × Rs {{ number_format($p['branch_rate'] / 2) }}, which is Rs {{ number_format(collect($p['table'])->firstWhere('kg', 5)['branch']) }}.</p>
        @endif
        <p class="btns"><a class="btn" href="/book">Book a pickup</a><a class="btn line" href="/online-business-delivery">I run an online shop</a></p>
    </div>
</section>
@endsection
