@foreach ($sections as $s)
    <h2>{{ $s['h'] }}</h2>
    @foreach ($s['p'] ?? [] as $p)
        <p>{{ $p }}</p>
    @endforeach
    @if (! empty($s['steps']))
        <ol>@foreach ($s['steps'] as $i)<li>{{ $i }}</li>@endforeach</ol>
    @endif
    @if (! empty($s['list']))
        <ul>@foreach ($s['list'] as $i)<li>{{ $i }}</li>@endforeach</ul>
    @endif
    @if (! empty($s['links']))
        <p class="links">@foreach ($s['links'] as $l)<a class="link" href="{{ $l['href'] }}">{{ $l['label'] }}</a>@endforeach</p>
    @endif
@endforeach
