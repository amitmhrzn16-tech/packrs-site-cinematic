{{-- The yellow opening of an inner page. $title, $text; optional $crumbs --}}
<div class="page-top">
    <div class="wrap">
        @if (! empty($crumbs))
            <nav class="crumbs" aria-label="Breadcrumb">
                @foreach ($crumbs as $c)
                    @if ($loop->last) {{ $c[0] }} @else <a href="{{ $c[1] }}">{{ $c[0] }}</a> / @endif
                @endforeach
            </nav>
        @endif
        <h1>{{ $title }}</h1>
        @if (! empty($text))
            <p class="lead">{{ $text }}</p>
        @endif
        {{ $slot ?? '' }}
    </div>
</div>
