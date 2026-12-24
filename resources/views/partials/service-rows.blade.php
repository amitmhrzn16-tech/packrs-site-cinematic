<ul class="rows">
    @foreach (config('site.services') as $slug => $s)
        @continue ($slug === ($skip ?? null))
        <li><a href="/services/{{ $slug }}">
            <{{ $tag }}>{{ $s['name'] }}</{{ $tag }}>
            <p>{{ $s['short'] }}</p>
            <span class="go" aria-hidden="true">See how →</span>
        </a></li>
    @endforeach
</ul>
