@extends('layouts.site')
@section('head')
    @include('partials.head', ['title' => $page['title'], 'description' => $page['description'], 'path' => $page['path'], 'index' => $page['index'], 'ogImage' => $page['og_image'], 'seo' => $page['seo'], 'crumbs' => [['Home', '/'], ['Rates', '/rates']]])
@endsection
@section('main')
@include('partials.top', ['title' => $t['title'], 'text' => $t['description']])
<section class="band">
    <div class="wrap">
        <h2 class="sr">Price calculator</h2>
        <div class="calc" id="rates">
            <form class="form">
                <fieldset class="field"><legend>Where is it going?</legend>
                    <div class="pick">
                        <label><input type="radio" name="service" value="inside_valley" checked>Inside the valley</label>
                        <label><input type="radio" name="service" value="express_home">Outside, to the home</label>
                        <label><input type="radio" name="service" value="express_branch">Outside, to a branch</label>
                        <label><input type="radio" name="service" value="branch_delivery">Branch delivery, flat rate</label>
                    </div>
                </fieldset>
                <div class="field" id="rates-place" hidden><label for="rates-to">City or area</label>
                    <div class="combo"><input class="in" id="rates-to" role="combobox" aria-expanded="false" aria-controls="rates-list" aria-autocomplete="list" autocomplete="off" placeholder="Pokhara, Itahari, Dharan…"><ul id="rates-list" role="listbox" aria-label="Destinations" hidden></ul></div>
                    <p class="hint" id="rates-areas"></p>
                </div>
                <div class="field"><label for="rates-kg">Weight in kg</label><input class="in num" id="rates-kg" type="number" inputmode="decimal" min="0.1" step="0.1" value="1"></div>
            </form>
            <div class="sum" aria-live="polite">
                <span id="rates-what">Inside Kathmandu Valley</span>
                <b class="total num" id="rates-total">Rs 100</b>
                <span id="rates-how">Rs 100 covers up to 3 kg.</span>
                <p class="btns" style="margin-top:12px"><a class="btn" href="/book">Book a pickup</a></p>
            </div>
        </div>
    </div>
</section>
<section class="band same">
    <div class="wrap split">
        <div class="prose">@include('partials.sections', ['sections' => $page['sections']])
            <p class="links"><a class="link" href="/rates/international">Sending it abroad? See international rates</a></p></div>
        <div>
            <div class="head"><h2>Kathmandu to main cities, up to 2 kg</h2></div>
            @include('partials.city-rates')
        </div>
    </div>
</section>
<section class="band same">
    <div class="wrap"><div class="box on-ink">
        <h2>{{ $t['custom_heading'] }}</h2>
        <p class="lead soft">{{ $t['custom_body'] }}</p>
        <p class="btns"><a class="btn" href="tel:{{ config('seo.phone') }}">Call {{ config('seo.phone_display') }}</a><a class="btn line" href="mailto:{{ config('seo.email') }}?subject=Custom%20rate%20enquiry">Email for a quote</a></p>
    </div></div>
</section>
@endsection
