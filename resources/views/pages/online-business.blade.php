@extends('layouts.site')
@section('head')
    @include('partials.head', [
        'title' => 'Delivery Service for Online Businesses in Nepal | Packrs Courier',
        'description' => 'Delivery for Instagram, Facebook, TikTok and website shops in Nepal. Pickup from your door in Kathmandu Valley, cash on delivery, and prices from Rs 100. Start with one parcel.',
        'path' => '/online-business-delivery',
        'crumbs' => [['Home', '/'], ['Delivery for online businesses', '/online-business-delivery']],
    ])
@endsection
@section('main')
@include('partials.top', [
    'scene' => 'online-business-delivery',
    'title' => 'Delivery service for online businesses in Nepal',
    'text' => 'You take the order. We pick it up from your home or shop in Kathmandu Valley, deliver it, and collect the payment from your customer.',
])
<section class="band">
    <div class="wrap">
        <p class="btns"><a class="btn" href="/book">Book your first pickup</a><a class="btn line" href="tel:{{ config('seo.phone') }}">Call {{ config('seo.phone_display') }}</a></p>
        <div class="head after-lg"><h2>What it costs</h2></div>
        <div class="prose" data-rise><ul>
            <li><strong>Inside Kathmandu Valley:</strong> Rs 100 for up to 3 kg, then Rs 50 for each extra kg. Ten orders of up to 3 kg each come to Rs 1,000.</li>
            <li><strong>Outside the valley:</strong> the price depends on the destination and covers up to 2 kg. Home delivery is Rs 50 more than branch pickup.</li>
        </ul></div>
        <div class="after-lg">@include('partials.city-rates')</div>
        <p class="after"><a class="link" href="/rates">See the price for all {{ $count }} destinations</a></p>
    </div>
</section>
<section class="band pale">
    <div class="wrap split">
        <div class="head"><h2>How it works</h2></div>
        <ol class="stack plain">
            <li style="--i:0"><p><strong>Tell us about your shop.</strong> Fill in the pickup form with your address and roughly how many parcels you send in a month.</p></li>
            <li style="--i:1"><p><strong>Pack and label.</strong> Put the customer's name, phone number, address and the amount to collect on each parcel.</p></li>
            <li style="--i:2"><p><strong>We pick up.</strong> A rider comes to your address, so you don't have to go to a courier office.</p></li>
            <li style="--i:3"><p><strong>We deliver and collect.</strong> On a cash on delivery parcel, your customer pays when it's handed over, and we pass the money on to you.</p></li>
        </ol>
    </div>
</section>
@include('partials.faqs', ['faqs' => [
        ['q' => 'Does my business have to be registered?', 'a' => 'No. The pickup form takes registered and unregistered businesses, and personal parcels too.'],
        ['q' => 'Is there a minimum number of parcels?', 'a' => 'No. You can start with 1 to 5 parcels a month to try it out.'],
        ['q' => 'Can customers outside the valley pay on delivery?', 'a' => 'Call us before you send, and we will confirm it for that destination.'],
        ['q' => 'Do you deliver for sellers outside Kathmandu Valley?', 'a' => 'Pickup is from Kathmandu, Lalitpur and Bhaktapur. If you are somewhere else, call us and we will tell you what is possible.'],
]])
<section class="band same"><div class="wrap"><p class="btns"><a class="btn" href="/book">Book your first pickup</a></p></div></section>
@endsection
