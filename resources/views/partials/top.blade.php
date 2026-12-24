{{-- The yellow opening of an inner page. $title; optional $eyebrow, $text, $crumbs --}}
<div class="page-top">
    <div class="wrap">
        <div class="words">
            @if (! empty($crumbs))
                <nav class="crumbs" aria-label="Breadcrumb">
                    @foreach ($crumbs as $c)
                        @if ($loop->last) {{ $c[0] }} @else <a href="{{ $c[1] }}">{{ $c[0] }}</a> / @endif
                    @endforeach
                </nav>
            @endif
            @if (! empty($eyebrow))<p class="eyebrow">{{ $eyebrow }}</p>@endif
            <h1>{{ $title }}</h1>
            @if (! empty($text))<p class="lead">{{ $text }}</p>@endif
        </div>
        <div class="cube" aria-hidden="true"><div><i></i><i></i><i></i><i></i><i></i><i></i></div></div>
    </div>
    <div class="lane" aria-hidden="true">@include('partials.rider')</div>
</div>
