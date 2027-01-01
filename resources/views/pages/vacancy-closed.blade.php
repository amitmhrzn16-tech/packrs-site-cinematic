@extends('layouts.site')
{{-- $sure: the onboarding system answered and this job isn't open. Otherwise we only couldn't ask. --}}
@section('head')
    <title>{{ $sure ? 'This job is closed' : 'This job is not loading' }} | Packrs Courier</title>
    @if ($sure)<meta name="robots" content="noindex">@endif
@endsection
@section('main')
@include('partials.top', [
    'scene' => 'lost',
    'title' => $sure ? 'This job is closed' : "This job isn't loading",
    'text' => $sure ? 'It was filled, or its last date has passed. The jobs that are open now are on the vacancies page.' : 'Please try again in a few minutes.',
])
<section class="band"><div class="wrap"><p class="btns"><a class="btn" href="/vacancies">See open jobs</a></p></div></section>
@endsection
