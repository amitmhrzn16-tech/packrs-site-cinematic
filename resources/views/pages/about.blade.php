@extends('layouts.site')
@section('head')
    @include('partials.head', ['title' => $page['title'], 'description' => $page['description'], 'path' => $page['path'], 'index' => $page['index'], 'ogImage' => $page['og_image'], 'seo' => $page['seo'], 'crumbs' => [['Home', '/'], ['About', '/about']]])
@endsection
@section('main')
@include('partials.top', ['scene' => 'about', 'eyebrow' => $t['eyebrow'], 'title' => $t['title'], 'text' => $t['description']])
<section class="band">
    <div class="wrap">
        <div class="prose lead story">
            <p data-rise>{{ $t['body_paragraph_1'] }}</p>
            <p data-rise>{{ $t['body_paragraph_2'] }}</p>
            <p data-rise>{{ $t['body_paragraph_3'] }}</p>
        </div>
        <ul class="pillars">
            @foreach ([1, 2, 3] as $i)<li data-rise data-tilt><p class="big">{{ $t["pillar_{$i}_title"] }}</p><p>{{ $t["pillar_{$i}_body"] }}</p></li>@endforeach
        </ul>
        <p class="btns"><a class="btn" href="/contact">{{ $t['cta_label'] }}</a><a class="btn line" href="/vacancies">Jobs at Packrs Courier</a></p>
    </div>
</section>
@endsection
