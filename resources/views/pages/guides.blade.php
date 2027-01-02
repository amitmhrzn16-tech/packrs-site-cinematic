@extends('layouts.site')
@section('head')
    @include('partials.head', [
        'title' => 'Delivery Guides for Nepal | Packrs Courier',
        'description' => 'Short guides on sending parcels in Nepal: courier prices, packing, labels and delivery for online shops.',
        'path' => '/guides',
        'crumbs' => [['Home', '/'], ['Guides', '/guides']],
    ])
@endsection
@section('main')
@include('partials.top', ['scene' => 'services', 'title' => 'Delivery guides', 'text' => 'Short answers on sending parcels in Nepal, from the price to the label.'])
<section class="band"><div class="wrap">
    <ul class="rows">@foreach ($guides as $slug => $g)<li data-rise><a href="/guides/{{ $slug }}"><span class="name">{{ $g['title'] }}</span><span class="go" aria-hidden="true">→</span></a></li>@endforeach</ul>
</div></section>
@endsection
