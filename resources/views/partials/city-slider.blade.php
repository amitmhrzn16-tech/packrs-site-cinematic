<div class="slide">
    <ul class="track" tabindex="0" aria-label="Prices to main cities, for up to 2 kg">
        @foreach ($cities as $c)
            <li><a class="city" href="{{ $c['path'] }}">
                <h3>{{ $c['name'] }}</h3>
                <dl>
                    <div><dt>To the branch</dt><dd class="num">Rs {{ number_format($c['branch_rate']) }}</dd></div>
                    <div><dt>To the home</dt><dd class="num">Rs {{ number_format($c['home_rate']) }}</dd></div>
                </dl>
            </a></li>
        @endforeach
    </ul>
    <div class="arrows" hidden>
        <button type="button" data-go="-1" aria-label="Earlier cities">←</button>
        <button type="button" data-go="1" aria-label="More cities">→</button>
    </div>
</div>
