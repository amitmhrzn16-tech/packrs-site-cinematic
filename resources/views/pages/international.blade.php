{{-- The amounts in the two lists below are also in resources/js/lib/internationalRates.js and
     economyRates.js, which the calculator uses. PublicPagesTest fails when they differ. --}}
@extends('layouts.site')
@section('head')
    @include('partials.head', ['title' => $page['title'], 'description' => $page['description'], 'path' => $page['path'], 'index' => $page['index'], 'ogImage' => $page['og_image'], 'seo' => $page['seo'], 'crumbs' => [['Home', '/'], ['Rates', '/rates'], ['International', '/rates/international']]])
@endsection
@php
    $express = [
        'Free packing' => 'We don\'t charge for packing materials. Rates are in rupees, from 1 April 2026.',
        'Delivery in 3 to 5 working days' => 'DHL shows the exact day for your route at dct.dhl.com.',
        'Documents and parcels' => 'Documents go up to 2 kg. Parcels are priced in steps of 0.5 kg up to 10.5 kg, then per kg up to 30 kg. Call us for anything heavier.',
        'What a document price includes' => 'The emergency charge, the TIA charge and VAT.',
        'Customs clearance' => 'NPR 900 per box for shipments above 10 kg.',
        'Remote area' => 'NPR 3,840 extra for an address outside the city areas.',
        'Wrong or incomplete address' => 'NPR 3,000 per shipment.',
        'Very heavy pieces' => 'NPR 18,000 for a single piece above 70 kg.',
    ];
    $economy = [
        'Quoted and billed in rupees' => 'What you see is what you pay for the freight. Rates are from 20 September 2026, valid until further notice.',
        'How the weight is priced' => 'Up to 9.5 kg, one price for each step of 0.5 kg. From 10 kg, a price per kg, on the weight rounded up to the next full kg.',
        'Big and light parcels' => 'We charge the higher of the real weight and length × width × height in cm, divided by 5,000.',
        'Nepal customs and TIA' => 'NPR 1,500 per box for customs, plus NPR 12 per kg for TIA. Both come on top of the rate.',
        'Remote area' => 'EUR 600 for DPD or UPS service to EU Zone A and B when the address is outside their standard area. Call us before you book, and we confirm it with the carrier first.',
        'Wrong address and wooden box' => 'EUR 50 if the address is wrong or incomplete. EUR 12 for a wooden box, where one is needed.',
        'Heaviest box' => '28 kg to the UK and Europe, 24 kg to the USA and Canada, and 24 kg to Australia. We split heavier loads across boxes.',
        'Restricted goods' => 'Dry meat to the UK and Europe is NPR 500 per kg extra. Shipments of 25 kg up to 31 kg through Frankfurt are USD 10 extra.',
        'Duty paid to the USA and Canada' => 'Every route there pays duty and tax in advance. FedEx starts at 0.5 kg, the JFK route at 5 kg and also takes food, and DDP express at 10 kg.',
        'EU zones' => 'Zone A: Germany, Austria, Belgium, Denmark, Czech Republic, Finland, France, Monaco, Luxembourg, Netherlands, Hungary, Italy, Poland, Romania, Slovakia, Slovenia, Ireland, Portugal, Spain, Estonia, Lithuania, Latvia, Sweden. Zone B: Bulgaria, Croatia, Greece.',
    ];
@endphp
@section('main')
@include('partials.top', ['title' => 'International courier rates from Nepal', 'text' => 'Pick the country and the weight to see the price in rupees. Express when it has to arrive fast, Economy when the price matters more than the day.'])
<section class="band">
    <div class="wrap">
        <h2 class="sr">International price calculator</h2>
        <div class="calc" id="intl">
            <form class="form">
                <fieldset class="field"><legend>How fast?</legend>
                    <div class="pick">
                        <label><input type="radio" name="level" value="express" checked>Express, by DHL</label>
                        <label><input type="radio" name="level" value="economy">Economy</label>
                    </div>
                </fieldset>
                <div class="field"><label for="intl-to">Country</label><select class="in" id="intl-to"><option>USA</option></select></div>
                <fieldset class="field" id="intl-kind"><legend>What are you sending?</legend>
                    <div class="pick">
                        <label><input type="radio" name="kind" value="Parcel" checked>Parcel, up to 30 kg</label>
                        <label><input type="radio" name="kind" value="Document">Documents, up to 2 kg</label>
                    </div>
                </fieldset>
                <div class="field" id="intl-route-box" hidden><label for="intl-route">Route</label><select class="in" id="intl-route"></select></div>
                <div class="field"><label for="intl-kg">Weight in kg</label><input class="in num" id="intl-kg" type="number" inputmode="decimal" min="0.1" step="0.1" value="2"></div>
            </form>
            <div class="sum" aria-live="polite">
                <span id="intl-what">Kathmandu to USA</span>
                <b class="total num" id="intl-total">…</b>
                <span id="intl-how">Loading the price list.</span>
                <noscript><span>Please call {{ config('seo.phone_display') }} for a price.</span></noscript>
                <p class="btns" style="margin-top:12px"><a class="btn" href="tel:{{ config('seo.phone') }}">Call to send it</a></p>
            </div>
        </div>
    </div>
</section>
<section class="band same">
    <div class="wrap split even">
        @foreach (['Express: good to know' => $express, 'Economy: good to know' => $economy] as $title => $list)
            <div>
                <h2 style="margin-bottom:24px">{{ $title }}</h2>
                <div class="ask">
                    @foreach ($list as $q => $a)
                        <details><summary><h3>{{ $q }}</h3></summary><p>{{ $a }}</p></details>
                    @endforeach
                </div>
            </div>
        @endforeach
    </div>
</section>
<section class="band same">
    <div class="wrap"><div class="box on-ink">
        <h2>Sending something unusual?</h2>
        <p class="lead soft">For big, fragile or heavier items, call us for a price before you book.</p>
        <p class="btns"><a class="btn" href="tel:{{ config('seo.phone') }}">Call {{ config('seo.phone_display') }}</a><a class="btn line" href="mailto:{{ config('seo.email') }}?subject=International%20shipping%20enquiry">Email for a quote</a></p>
    </div></div>
</section>
@endsection
