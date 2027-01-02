{{-- The two lists come from resources/content/international-terms.json. Their amounts are also in
     resources/js/lib, which the calculator uses. PublicPagesTest fails when they differ. --}}
@extends('layouts.site')
@section('head')
    @include('partials.head', ['title' => $page['title'], 'description' => $page['description'], 'path' => $page['path'], 'index' => $page['index'], 'ogImage' => $page['og_image'], 'seo' => $page['seo'], 'crumbs' => [['Home', '/'], ['Rates', '/rates'], ['International', '/rates/international']]])
@endsection
@section('main')
@php $terms = json_decode(file_get_contents(resource_path('content/international-terms.json')), true); @endphp
@include('partials.top', ['scene' => 'rates-international', 'eyebrow' => 'International Shipping · Express & Economy', 'title' => 'Know your rate before you ship', 'text' => "Pick your service level, destination, and weight — we'll tell you exactly what it costs. Express when it has to be there fast, Economy when the price matters more than the day."])
<section class="band">
    <div class="wrap">
        <div class="calc" id="intl">
            <form class="form">
                <div><h2>International rate calculator</h2><p class="hint" id="intl-about">DHL Express · 7 zones · rates effective 1 April 2026</p></div>
                <fieldset class="field"><legend>Service level</legend>
                    <div class="pick">
                        <label><input type="radio" name="level" value="express" checked><span>Express <small>DHL · NPR</small></span></label>
                        <label><input type="radio" name="level" value="economy"><span>Economy <small id="intl-routes">NPR</small></span></label>
                    </div>
                </fieldset>
                <div class="pair">
                    <div class="field"><span class="name">From</span><p class="in fixed">Kathmandu · Nepal</p></div>
                    <div class="field"><label for="intl-to">Destination country</label>
                        <div class="combo"><input class="in" id="intl-to" role="combobox" aria-expanded="false" aria-controls="intl-list" aria-autocomplete="list" autocomplete="off" placeholder="Type a country…" value="USA"><div class="list" id="intl-list" role="listbox" aria-label="Destinations" hidden></div></div></div>
                </div>
                <div class="pair">
                    <fieldset class="field" id="intl-kind"><legend>Service type</legend>
                        <div class="pick">
                            <label><input type="radio" name="kind" value="Document"><span>Document <small>≤ 2 kg</small></span></label>
                            <label><input type="radio" name="kind" value="Parcel" checked><span>Parcel <small>≤ 30 kg</small></span></label>
                        </div>
                    </fieldset>
                    <div class="field" id="intl-route-box" hidden><label for="intl-route">Service</label><select class="in" id="intl-route"></select><p class="hint" id="intl-route-hint"></p></div>
                    <div class="field"><label for="intl-kg">Weight (kg)</label><input class="in num" id="intl-kg" type="number" inputmode="decimal" min="0.1" step="0.1" value="2" placeholder="e.g. 1.5"><p class="hint" id="intl-range">Range: 0.5 – 30 kg</p></div>
                </div>
            </form>
            <div class="sum">
                <div aria-live="polite">
                    <span>Estimated rate</span>
                    <p class="where" id="intl-what">Kathmandu → USA</p>
                    <b class="total num" id="intl-total">NPR …</b>
                    <p id="intl-how"></p>
                </div>
                <dl id="intl-facts"></dl>
                <p><button class="btn" id="intl-print" type="button" disabled>Print this estimate</button></p>
            </div>
        </div>
    </div>
</section>
@foreach (['express' => 'Express', 'economy' => 'Economy'] as $level => $name)
<section class="band same" data-level="{{ $level }}">
    <div class="wrap">
        <div class="head"><h2>{{ $name }} terms &amp; surcharges</h2><p class="hint">{{ count($terms[$level]) }} things to know</p></div>
        <ol class="terms">
            @foreach ($terms[$level] as $term)
                <li data-rise @if ($term['highlight'] ?? false) class="first" @endif><h3>{{ $term['title'] }}</h3><p>{{ $term['desc'] }} @isset($term['link'])<a class="link" href="{{ $term['link'] }}" target="_blank" rel="noopener noreferrer">{{ preg_replace('~^https?://(www\.)?~', '', $term['link']) }}</a>@endisset</p></li>
            @endforeach
        </ol>
    </div>
</section>
@endforeach
<section class="band same">
    <div class="wrap">
        <div class="head"><h2>Prices by country</h2></div>
        <ul class="rows">@foreach (App\Support\Published::in('countries') as $slug => $c)<li data-rise><a href="/rates/international/{{ $slug }}"><span class="name">Nepal to {{ $c['name'] }}</span><span class="go" aria-hidden="true">→</span></a></li>@endforeach</ul>
    </div>
</section>
<section class="band same">
    <div class="wrap"><div class="box on-ink" data-rise>
        <h3 class="h2">Shipping something unusual?</h3>
        <p class="lead soft">Oversized, fragile, or beyond the weight limits above — call us for a tailored quote before you book.</p>
        <p class="btns"><a class="btn" href="tel:{{ config('seo.phone') }}">Call {{ config('seo.phone_display') }}</a><a class="btn line" href="mailto:{{ config('seo.email') }}?subject=International%20shipping%20enquiry">Email for a quote</a></p>
    </div></div>
</section>
@endsection
