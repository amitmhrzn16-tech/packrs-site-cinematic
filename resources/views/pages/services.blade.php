@extends('layouts.site')
@section('head')
    @include('partials.head', ['title' => $page['title'], 'description' => $page['description'], 'path' => $page['path'], 'index' => $page['index'], 'ogImage' => $page['og_image'], 'seo' => $page['seo'], 'crumbs' => [['Home', '/'], ['Services', '/services']]])
@endsection
@section('main')
@include('partials.top', ['title' => $t['title'], 'text' => $t['description']])
<section class="band"><div class="wrap">@include('partials.service-rows', ['tag' => 'h2'])</div></section>
@endsection
