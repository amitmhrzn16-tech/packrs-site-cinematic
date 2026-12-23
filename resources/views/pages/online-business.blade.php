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
    <h1 class="font-display text-4xl font-bold sm:text-5xl">Delivery service for online businesses in Nepal</h1>
    <p class="mt-5 text-lg text-white/70">You take the order. We pick it up from your home or shop in Kathmandu Valley, deliver it, and collect the payment from your customer.</p>
    <p class="mt-8 flex flex-wrap gap-3"><a class="btn-glow" href="/book">Book your first pickup</a><a class="btn-ghost" href="tel:{{ config('seo.phone') }}">Call {{ config('seo.phone_display') }}</a></p>

    <h2 class="mt-14 font-display text-2xl font-bold">What it costs</h2>
    <ul class="mt-4 list-disc space-y-2 pl-5 text-white/70">
        <li><strong class="text-white">Inside Kathmandu Valley:</strong> Rs 100 for up to 3 kg, then Rs 50 for each extra kg. Ten orders of up to 3 kg each come to Rs 1,000.</li>
        <li><strong class="text-white">Outside the valley:</strong> the price depends on the destination and covers up to 2 kg. Home delivery is Rs 50 more than branch pickup.</li>
    </ul>
    @include('partials.city-rates')
    <p class="mt-4 text-white/70"><a class="text-packrs-teal underline underline-offset-4" href="/rates">See the price for all {{ $count }} destinations</a></p>

    <h2 class="mt-14 font-display text-2xl font-bold">How it works</h2>
    <ol class="mt-4 list-decimal space-y-2 pl-5 text-white/70">
        <li><strong class="text-white">Tell us about your shop.</strong> Fill in the pickup form with your address and roughly how many parcels you send in a month.</li>
        <li><strong class="text-white">Pack and label.</strong> Put the customer's name, phone number, address and the amount to collect on each parcel.</li>
        <li><strong class="text-white">We pick up.</strong> A rider comes to your address, so you don't have to go to a courier office.</li>
        <li><strong class="text-white">We deliver and collect.</strong> On a cash on delivery parcel, your customer pays when it's handed over, and we pass the money on to you.</li>
    </ol>

    @include('partials.sections', ['sections' => [], 'faqs' => [
        ['q' => 'Does my business have to be registered?', 'a' => 'No. The pickup form takes registered and unregistered businesses, and personal parcels too.'],
        ['q' => 'Is there a minimum number of parcels?', 'a' => 'No. You can start with 1 to 5 parcels a month to try it out.'],
        ['q' => 'Can customers outside the valley pay on delivery?', 'a' => 'Call us before you send, and we will confirm it for that destination.'],
        ['q' => 'Do you deliver for sellers outside Kathmandu Valley?', 'a' => 'Pickup is from Kathmandu, Lalitpur and Bhaktapur. If you are somewhere else, call us and we will tell you what is possible.'],
    ]])
    <p class="mt-10"><a class="btn-glow" href="/book">Book your first pickup</a></p>
@endsection
