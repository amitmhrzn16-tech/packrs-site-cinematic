@extends('layouts.site', ['lang' => 'ne'])
@section('head')
    @include('partials.head', [
        'title' => 'नेपालमा कुरियर सेवा | होम डेलिभरी र COD | Packrs Courier',
        'description' => "प्याकर्स कुरियरले काठमाडौं उपत्यकामा घरबाटै पार्सल उठाउँछ र नेपालका $count ठाउँमा पठाउँछ। उपत्यकाभित्र ३ केजीसम्म रु १००। दर हेर्नुहोस् र पिकअप बुक गर्नुहोस्।",
        'path' => '/ne',
        'languages' => ['en' => '/', 'ne' => '/ne'],
    ])
@endsection
@section('main')
@include('partials.top', [
    'scene' => 'ne',
    'title' => 'काठमाडौं र नेपालभरि कुरियर सेवा',
    'text' => "प्याकर्स कुरियर (Packrs Courier) ले काठमाडौं, ललितपुर र भक्तपुरमा तपाईंको घर, पसल वा अफिसबाटै सामान उठाउँछ। उपत्यकाभित्र डेलिभरी गर्छ, र उपत्यकाबाहिर $count ठाउँमा पठाउँछ।",
])
<section class="band">
    <div class="wrap">
        <p class="btns"><a class="btn" href="/book">पिकअप बुक गर्नुहोस्</a><a class="btn line" href="tel:{{ config('seo.phone') }}">फोन: {{ config('seo.phone_display') }}</a></p>
        <div class="split even after-lg">
            <div class="prose" data-rise>
                <h2>कुरियरको मूल्य</h2>
                <ul>
                    <li>काठमाडौं उपत्यकाभित्र: ३ केजीसम्म रु १००, त्यसपछि प्रति केजी रु ५० थप।</li>
                    <li>उपत्यकाबाहिर: ठाउँअनुसार फरक मूल्य, जसमा २ केजीसम्म पर्छ। त्यसपछि प्रत्येक थप केजीको त्यही मूल्यको आधा लाग्छ।</li>
                    <li>शाखाबाट लिनुको सट्टा घरमै डेलिभरी चाहिएमा रु ५० बढी लाग्छ।</li>
                </ul>
            </div>
            <div>
                <div class="head"><h2>काठमाडौंबाट प्रमुख सहरसम्म (२ केजीसम्म)</h2></div>
                @include('partials.city-rates', ['ne' => true])
                <p class="after"><a class="link" href="/rates">अरू सबै ठाउँको दर हेर्नुहोस्</a></p>
            </div>
        </div>
    </div>
</section>
<section class="band pale">
    <div class="wrap prose" data-rise>
        <h2>अनलाइन व्यवसायका लागि</h2>
        <p>इन्स्टाग्राम, फेसबुक, टिकटक वा वेबसाइटबाट सामान बेच्नुहुन्छ? हामी तपाईंकहाँबाट पार्सल उठाउँछौं, ग्राहकलाई पुर्‍याउँछौं र ग्राहकले तिरेको पैसा (COD) तपाईंलाई दिन्छौं। उपत्यकाबाहिर COD चाहिएमा पठाउनुअघि हामीलाई फोन गर्नुहोस्।</p>
        <p><a class="link" href="/online-business-delivery" hreflang="en">अनलाइन व्यवसायको डेलिभरीबारे थप (अंग्रेजीमा)</a></p>
    </div>
</section>
@endsection
