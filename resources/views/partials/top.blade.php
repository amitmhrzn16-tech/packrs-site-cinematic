{{-- The opening of an inner page, with that page's own 3D scene. $title, $scene; optional $eyebrow, $text, $crumbs, $word.
     The picture is drawn in Blender from the same scene, so the page is complete without the 3D (resources/js/scene). --}}
<div class="page-top" data-scene="{{ $scene }}">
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
        <div class="set" data-scene="{{ $scene }}" @if (! empty($word)) data-word="{{ $word }}" @endif aria-hidden="true">
            <img src="/scenes/{{ $scene }}.webp" alt="" width="1100" height="880" draggable="false" fetchpriority="high">
        </div>
    </div>
    <button class="pause" type="button" aria-pressed="false" aria-label="Pause the moving picture" hidden></button>
</div>
