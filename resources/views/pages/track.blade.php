@extends('layouts.site')
@section('head')
    @include('partials.head', ['title' => $page['title'], 'description' => $page['description'], 'path' => $page['path'], 'index' => $page['index'], 'ogImage' => $page['og_image'], 'seo' => $page['seo'], 'crumbs' => [['Home', '/'], ['Track', '/track']]])
@endsection
@section('main')
@include('partials.top', ['scene' => 'track', 'eyebrow' => $t['eyebrow'], 'title' => $t['title'], 'text' => $t['description']])
<section class="band">
    <div class="wrap narrow find">
        @include('partials.track-link')
    </div>
</section>
@endsection
