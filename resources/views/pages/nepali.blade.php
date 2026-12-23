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
    <h1 class="font-display text-4xl font-bold leading-tight sm:text-5xl">काठमाडौं र नेपालभरि कुरियर सेवा</h1>
    <p class="mt-5 text-lg leading-relaxed text-white/70">प्याकर्स कुरियर (Packrs Courier) ले काठमाडौं, ललितपुर र भक्तपुरमा तपाईंको घर, पसल वा अफिसबाटै सामान उठाउँछ। उपत्यकाभित्र डेलिभरी गर्छ, र उपत्यकाबाहिर {{ $count }} ठाउँमा पठाउँछ।</p>
    <p class="mt-8 flex flex-wrap gap-3"><a class="btn-glow" href="/book">पिकअप बुक गर्नुहोस्</a><a class="btn-ghost" href="tel:{{ config('seo.phone') }}">फोन: {{ config('seo.phone_display') }}</a></p>

    <h2 class="mt-14 font-display text-2xl font-bold">कुरियरको मूल्य</h2>
    <ul class="mt-4 list-disc space-y-2 pl-5 leading-relaxed text-white/70">
        <li>काठमाडौं उपत्यकाभित्र: ३ केजीसम्म रु १००, त्यसपछि प्रति केजी रु ५० थप।</li>
        <li>उपत्यकाबाहिर: ठाउँअनुसार फरक मूल्य, जसमा २ केजीसम्म पर्छ। त्यसपछि प्रत्येक थप केजीको त्यही मूल्यको आधा लाग्छ।</li>
        <li>शाखाबाट लिनुको सट्टा घरमै डेलिभरी चाहिएमा रु ५० बढी लाग्छ।</li>
    </ul>
    <h2 class="mt-14 font-display text-2xl font-bold">काठमाडौंबाट प्रमुख सहरसम्म (२ केजीसम्म)</h2>
    @include('partials.city-rates', ['ne' => true])
    <p class="mt-4"><a class="text-packrs-teal underline underline-offset-4" href="/rates">अरू सबै ठाउँको दर हेर्नुहोस्</a></p>

    <h2 class="mt-14 font-display text-2xl font-bold">अनलाइन व्यवसायका लागि</h2>
    <p class="mt-3 leading-relaxed text-white/70">इन्स्टाग्राम, फेसबुक, टिकटक वा वेबसाइटबाट सामान बेच्नुहुन्छ? हामी तपाईंकहाँबाट पार्सल उठाउँछौं, ग्राहकलाई पुर्‍याउँछौं र ग्राहकले तिरेको पैसा (COD) तपाईंलाई दिन्छौं। उपत्यकाबाहिर COD चाहिएमा पठाउनुअघि हामीलाई फोन गर्नुहोस्।</p>
    <p class="mt-4"><a class="text-packrs-teal underline underline-offset-4" href="/online-business-delivery" hreflang="en">अनलाइन व्यवसायको डेलिभरीबारे थप (अंग्रेजीमा)</a></p>
@endsection
