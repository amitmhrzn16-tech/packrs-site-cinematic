@extends('layouts.site')
@section('head')
    @include('partials.head', ['title' => $page['title'], 'description' => $page['description'], 'path' => $page['path'], 'index' => $page['index'], 'ogImage' => $page['og_image'], 'seo' => $page['seo'], 'languages' => ['en' => '/', 'ne' => '/ne']])
@endsection
@php
    $valley = config('site.valley');
    $rs = fn ($v) => 'Rs '.number_format($v);
    $steps = [
        ['You book', 'Fill in the pickup form or call us. Tell us where the parcel is and where it goes.', 'phone'],
        ['We pick it up', 'A rider comes to your home, shop or office in Kathmandu, Lalitpur or Bhaktapur.', 'bike'],
        ['It travels', 'Inside the valley it goes out the same day. For the rest of Nepal it goes to the branch nearest your customer.', 'box'],
        ['We hand it over', 'Your customer gets the parcel. If it is cash on delivery, they pay when they get it.', 'door'],
        ['You get your money', 'We pay you the COD amount within 48 hours of the delivery.', 'cash'],
    ];
@endphp
@section('main')
<section class="hero">
    <div class="wrap">
        <div class="words">
            <h1>{{ $t['hero_title'] }}</h1>
            <p class="lead">{{ $t['hero_text'] }}</p>
            <p class="btns"><a class="btn" href="/book">Book a pickup</a><a class="btn line" href="/track">Track a parcel</a></p>
        </div>
        <div class="parcel">
            <svg viewBox="0 0 480 420" aria-hidden="true">
                <path fill="#fff0a0" d="M240 0 478 92 240 184 2 92Z"/>
                <path fill="#e2b600" d="M2 92 240 184V420L2 328Z"/>
                <path fill="#c79c00" d="M478 92 240 184V420l238-92Z"/>
                <path fill="#fffbe2" d="M139 39 377 131l-37 15L102 53Z"/>
                <path fill="#a98400" d="M377 131v66l-37 15v-66Z"/>
            </svg>
            <form class="label" id="price" action="/rates" method="get" data-base="{{ $valley['base'] }}" data-kg="{{ $valley['kg'] }}" data-extra="{{ $valley['extra'] }}">
                <h2>What will it cost?</h2>
                <div class="rows">
                    <div class="row"><span>From</span><b>Kathmandu Valley</b></div>
                    <div class="row"><label for="price-to">To</label>
                        <select id="price-to" name="to">
                            <option value="valley">Inside the valley</option>
                            @foreach ($cities as $c)
                                <option value="{{ $c['slug'] }}" data-kg="{{ $c['base_kg'] }}" data-branch="{{ $c['branch_rate'] }}" data-branch-extra="{{ $c['branch_extra'] }}" data-home="{{ $c['home_rate'] }}" data-home-extra="{{ $c['home_extra'] }}">{{ $c['name'] }}</option>
                            @endforeach
                            <option value="other">Somewhere else…</option>
                        </select>
                    </div>
                    <div class="row"><span id="price-kg-label">Weight</span>
                        <div class="step" role="group" aria-labelledby="price-kg-label">
                            <button type="button" data-kg="-1" aria-label="Less weight">−</button>
                            <output id="price-kg">1 kg</output>
                            <button type="button" data-kg="1" aria-label="More weight">+</button>
                        </div>
                    </div>
                </div>
                <div class="prices" id="price-out" aria-live="polite">
                    <div><b class="num">{{ $rs($valley['base']) }}</b><span>delivered to the door, for up to {{ $valley['kg'] }} kg</span></div>
                </div>
                <div class="bars" aria-hidden="true"></div>
                <a class="btn" href="/book">Send this parcel</a>
            </form>
        </div>
    </div>
</section>

<section class="band">
    <div class="wrap">
        <div class="head">
            <h2>{{ $t['map_title'] }}</h2>
            <p class="lead soft">{{ $t['map_text'] }} We reach {{ $count }} destinations. Tap a city to see its price and areas.</p>
        </div>
        @include('partials.map')
        <div class="head"></div>
        @include('partials.city-slider')
        <p class="btns" style="margin-top:26px"><a class="btn line" href="/rates">Search all {{ $count }} destinations</a></p>
    </div>
</section>

<section class="band pale">
    <div class="wrap split">
        <div class="head">
            <h2>{{ $t['steps_title'] }}</h2>
            <p class="lead soft">From your door to your customer's, with one phone number to call at any point.</p>
            <p><a class="btn line" href="/book">Book a pickup</a></p>
        </div>
        <ol class="stack">
            @foreach ($steps as $i => [$title, $text, $art])
                <li style="--i:{{ $i }}">
                    <div><h3>{{ $title }}</h3><p class="soft">{{ $text }}</p></div>
                    @include('partials.art', ['art' => $art])
                </li>
            @endforeach
        </ol>
    </div>
</section>

<section class="band on-ink">
    <div class="wrap cod">
        <div class="head">
            <h2>{{ $t['cod_title'] }}</h2>
            <p class="lead soft">{{ $t['cod_text'] }}</p>
            <p class="btns"><a class="btn" href="/online-business-delivery">Delivery for online shops</a><a class="btn line" href="/services/cash-on-delivery">How COD works</a></p>
        </div>
        <ul class="clock">
            <li><div><b>Your customer pays</b><span class="soft">They get the parcel and pay our rider at the door.</span></div></li>
            <li><div><b>The 48 hours start</b><span class="soft">We count from the delivery, not from the end of the week.</span></div></li>
            <li><div><b>The money is with you</b><span class="soft">You can buy stock and send the next orders.</span></div></li>
        </ul>
    </div>
</section>

<section class="band">
    <div class="wrap">
        <div class="head"><h2>{{ $t['services_title'] }}</h2></div>
        @include('partials.service-rows', ['tag' => 'h3'])
    </div>
</section>

<section class="band pale">
    <div class="wrap split even">
        <div class="prose">@include('partials.sections', ['sections' => array_slice($page['sections'], 0, 1)])</div>
        <div class="prose">@include('partials.sections', ['sections' => array_slice($page['sections'], 1)])</div>
    </div>
</section>

@include('partials.faqs', ['faqs' => $page['faqs']])
@endsection
