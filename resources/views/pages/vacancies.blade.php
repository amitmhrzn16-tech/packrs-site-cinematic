@extends('layouts.site')
@section('head')
    @include('partials.head', ['title' => $page['title'], 'description' => $page['description'], 'path' => $page['path'], 'index' => $page['index'], 'ogImage' => $page['og_image'], 'seo' => $page['seo'], 'crumbs' => [['Home', '/'], ['Vacancies', '/vacancies']]])
@endsection
@section('main')
@include('partials.top', ['scene' => 'vacancies', 'eyebrow' => $t['eyebrow'], 'title' => $t['title'], 'text' => $t['description']])
<section class="band">
    <div class="wrap">
        <div class="head"><h2>{{ $t['jobs_heading'] }}</h2></div>
        @if ($jobs?->isNotEmpty())
            @include('partials.jobs')
        @elseif ($jobs)
            <div class="box on-ink" data-rise>
                <h3 class="h2">{{ $t['none_title'] }}</h3>
                <p class="lead soft">{{ $t['none_body'] }}</p>
                <p class="btns"><a class="btn" href="{{ config('seo.profiles.0') }}" rel="noopener">Follow us on Instagram</a></p>
            </div>
        @else
            <div class="box on-ink" data-rise>
                <h3 class="h2">The list of jobs isn't loading</h3>
                <p class="lead soft">Please try again in a few minutes, or call us and we will tell you what is open.</p>
                <p class="btns"><a class="btn" href="tel:{{ config('seo.phone') }}">Call {{ config('seo.phone_display') }}</a></p>
            </div>
        @endif
    </div>
</section>
<section class="band pale">
    <div class="wrap split">
        <div class="head"><h2>How to apply</h2></div>
        <ol class="stack plain">
            <li style="--i:0"><p><strong>Pick a job.</strong> Each one has its own page with the place and the details.</p></li>
            <li style="--i:1"><p><strong>Fill in the form.</strong> Press Apply and answer a few questions. It works on a phone.</p></li>
            <li style="--i:2"><p><strong>It reaches our hiring team.</strong> They read your answers and contact you on the number you gave if they want to take it further.</p></li>
        </ol>
    </div>
</section>
@include('partials.faqs', ['faqs' => $page['faqs'], 'faqTitle' => 'Questions about jobs'])
@endsection
