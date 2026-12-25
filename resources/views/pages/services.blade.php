@extends('layouts.site')
@section('head')
    @include('partials.head', ['title' => $page['title'], 'description' => $page['description'], 'path' => $page['path'], 'index' => $page['index'], 'ogImage' => $page['og_image'], 'seo' => $page['seo'], 'crumbs' => [['Home', '/'], ['Services', '/services']]])
@endsection
@section('main')
@include('partials.top', ['scene' => 'services', 'eyebrow' => $t['eyebrow'], 'title' => $t['title'], 'text' => $t['description']])
<section class="band">
    <ul class="wrap stack">
        @foreach (config('site.services') as $slug => $s)
            <li style="--i:{{ $loop->index }}"><a href="/services/{{ $slug }}">
                <div><h2>{{ $s['name'] }}</h2><p class="soft">{{ $s['short'] }}</p><span class="go">Learn more <span aria-hidden="true">→</span></span></div>
                @include('partials.art', ['art' => ['bike', 'cash', 'box', 'door', 'truck'][$loop->index]])
            </a></li>
        @endforeach
    </ul>
</section>
@endsection
