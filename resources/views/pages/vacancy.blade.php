@extends('layouts.site')
@php
    $last = App\Services\OpenJobs::date($job['last_date']);
    $lines = App\Services\OpenJobs::lines($job);
@endphp
@section('head')
    @include('partials.head', [
        'title' => "{$job['title']} Job in {$job['place']} | Packrs Courier",
        'description' => Str::limit("Packrs Courier is hiring: {$job['title']} in {$job['place']}. ".($last ? "Apply online by $last. " : 'Apply online. ').implode(' ', $lines), 155),
        'path' => $job['path'],
        'crumbs' => [['Home', '/'], ['Vacancies', '/vacancies'], [$job['title'], $job['path']]],
        'posting' => App\Services\OpenJobs::forSearch($job),
    ])
@endsection
@section('main')
@include('partials.top', [
    'scene' => 'vacancies',
    'title' => "{$job['title']} job in {$job['place']}",
    'text' => $last ? "Packrs Courier is hiring. Apply by $last." : 'Packrs Courier is hiring. Apply online from your phone.',
    'crumbs' => [['Home', '/'], ['Vacancies', '/vacancies'], [$job['title'], $job['path']]],
])
<section class="band">
    <div class="wrap split">
        <div class="head"><h2>About the job</h2></div>
        <div>
            <dl class="job-facts" data-rise>
                <div><dt>Company</dt><dd>Packrs Courier</dd></div>
                <div><dt>Place</dt><dd>{{ $job['place'] }}</dd></div>
                @if ($job['posted_on'])<div><dt>Posted</dt><dd>{{ App\Services\OpenJobs::date($job['posted_on']) }}</dd></div>@endif
                @if ($last)<div><dt>Last date to apply</dt><dd>{{ $last }}</dd></div>@endif
            </dl>
            @if ($lines)<div class="prose lead after">@foreach ($lines as $l)<p>{{ $l }}</p>@endforeach</div>@endif
            <p class="btns after"><a class="btn" href="{{ $job['apply'] }}" rel="nofollow">Apply for this job</a><a class="btn line" href="tel:{{ config('seo.phone') }}">Call {{ config('seo.phone_display') }}</a></p>
            <p class="hint after">The form opens on onboarding.packrscourier.com.np, our hiring system. Your details go to the Packrs hiring team and are never shown on this website.</p>
        </div>
    </div>
</section>
@if ($others->isNotEmpty())
<section class="band pale"><div class="wrap">
    <div class="head"><h2>Other open jobs</h2></div>
    @include('partials.jobs', ['jobs' => $others])
</div></section>
@endif
@endsection
