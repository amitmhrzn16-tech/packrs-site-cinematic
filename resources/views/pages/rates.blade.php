@extends('layouts.site')
@section('head')
    @include('partials.head', ['title' => $page['title'], 'description' => $page['description'], 'path' => $page['path'], 'index' => $page['index'], 'ogImage' => $page['og_image'], 'seo' => $page['seo'], 'crumbs' => [['Home', '/'], ['Rates', '/rates']]])
@endsection
@section('main')
@include('partials.top', ['scene' => 'rates', 'eyebrow' => $t['eyebrow'], 'title' => $t['title'], 'text' => $t['description']])
<section class="band">
    <div class="wrap">
        <div class="calc" id="rates">
            <form class="form">
                <div><h2>Rate calculator</h2><p class="hint" id="rates-count">Loading rates…</p></div>
                <div class="pair">
                    <div class="field"><span class="name">From</span><p class="in fixed">Chabahil · Kathmandu</p></div>
                    <div class="field"><label for="rates-service">Service type</label>
                        <select class="in" id="rates-service" name="service">
                            <option value="inside_valley">Inside Valley</option>
                            <option value="branch_delivery">Branch Delivery</option>
                            <option value="express_home">Express Home Delivery</option>
                            <option value="express_branch">Express Branch Delivery</option>
                        </select>
                        <p class="hint" id="rates-about">Flat rate — Rs 100 up to 3 kg, Rs 50 per extra kg</p></div>
                </div>
                <div class="field" id="rates-place" hidden><label for="rates-to">To (destination)</label>
                    <div class="combo"><input class="in" id="rates-to" role="combobox" aria-expanded="false" aria-controls="rates-list" aria-autocomplete="list" autocomplete="off" placeholder="Type a city or area — Pokhara, Boudha, Lakeside…"><div class="list" id="rates-list" role="listbox" aria-label="Destinations" hidden></div></div>
                    <p class="hint" id="rates-miss" hidden>No exact match — pick one from the dropdown to calculate.</p>
                    <div id="rates-areas" hidden><p class="hint"></p><ul class="chips"></ul></div>
                    <p class="hint" id="rates-contact" hidden>Branch contact: <a class="link"></a></p>
                </div>
                <div class="field"><label for="rates-kg">Weight (kg)</label><input class="in num" id="rates-kg" type="number" inputmode="decimal" min="0.1" step="0.1" value="1"></div>
            </form>
            <div class="sum" aria-live="polite">
                <div id="rates-result">
                    <span>Estimated total</span>
                    <b class="total num" id="rates-total">Rs 100</b>
                    <dl>
                        <div><dt>Base rate</dt><dd id="rates-base">Rs 100</dd></div>
                        <div><dt>Includes up to</dt><dd id="rates-upto">3 kg</dd></div>
                        <div><dt>Extra kg charged</dt><dd id="rates-extra-kg">0</dd></div>
                        <div><dt>Per extra kg</dt><dd id="rates-per">Rs 50 (flat per kg)</dd></div>
                        <div><dt>Extra charge</dt><dd id="rates-extra">Rs 0</dd></div>
                    </dl>
                    <p id="rates-how" hidden></p>
                    <p><button class="btn" id="rates-print" type="button" disabled>Print this estimate</button></p>
                </div>
                <p id="rates-ask" hidden>Pick a destination above to see the rate. Don't see your area? Call us — coverage is constantly expanding.</p>
            </div>
        </div>
    </div>
</section>
<section class="band same">
    <div class="wrap"><div class="box on-ink" data-rise>
        <h3 class="h2">{{ $t['custom_heading'] }}</h3>
        <p class="lead soft">{{ $t['custom_body'] }}</p>
        <p class="btns"><a class="btn" href="tel:{{ config('seo.phone') }}">Call {{ config('seo.phone_display') }}</a><a class="btn line" href="mailto:{{ config('seo.email') }}?subject=Custom%20rate%20enquiry">Email for a quote</a></p>
    </div></div>
</section>
<section class="band same">
    <div class="wrap split">
        <div class="prose" data-rise>@include('partials.sections', ['sections' => $page['sections']])</div>
        <div>
            <div class="head"><h2>Kathmandu to main cities, up to 2 kg</h2></div>
            @include('partials.city-rates')
        </div>
    </div>
</section>
@endsection
