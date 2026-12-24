@extends('layouts.site')
@section('head')
    @include('partials.head', ['title' => $page['title'], 'description' => $page['description'], 'path' => $page['path'], 'index' => $page['index'], 'ogImage' => $page['og_image'], 'seo' => $page['seo'], 'crumbs' => [['Home', '/'], ['About us', '/about']]])
@endsection
@section('main')
@include('partials.top', ['title' => $t['title'], 'text' => $t['description']])
<section class="band">
    <div class="wrap split">
        <ul class="ticks">
            @foreach ([1, 2, 3] as $i)<li><h3>{{ $t["pillar_{$i}_title"] }}</h3><p class="soft">{{ $t["pillar_{$i}_body"] }}</p></li>@endforeach
        </ul>
        <div class="prose lead">
            <p>{{ $t['body_paragraph_1'] }}</p>
            <p>{{ $t['body_paragraph_2'] }}</p>
            <p>{{ $t['body_paragraph_3'] }}</p>
            <p class="btns" style="margin-top:32px"><a class="btn" href="/contact">{{ $t['cta_label'] }}</a></p>
        </div>
    </div>
</section>
@endsection
