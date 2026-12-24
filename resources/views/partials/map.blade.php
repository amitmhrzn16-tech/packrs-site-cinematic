{{-- Nepal, drawn from Natural Earth's public domain border. Cities sit at their real places (config/site.php). --}}
@php
    $k = [642, 383];
    // One city page shows its own road alone.
    $pins = isset($only) ? collect([$city]) : $cities;
    $pins = $pins->filter(fn ($c) => config("site.map.{$c['slug']}"));
@endphp
<div class="map @isset($only) one @endisset">
    <svg viewBox="0 0 1000 580" role="group" aria-label="Map of Nepal with the cities we deliver to">
        <path class="land" fill="#ffd91a" d="M975 364L980 366L979 376L963 413L957 467L972 486L981 515L969 554L957 566L943 553L911 564L895 557L879 569L868 560L854 560L846 537L807 559L756 532L746 537L724 527L703 539L688 527L687 508L676 500L638 516L623 509L623 500L606 501L595 486L561 476L564 458L557 438L517 428L497 410L486 421L466 422L468 434L437 419L412 417L410 428L400 436L382 420L337 413L328 386L295 389L251 357L230 365L183 335L178 325L165 329L149 296L118 286L76 254L69 255L68 269L49 261L38 246L14 232L23 201L38 192L35 184L41 183L44 171L35 154L56 129L54 108L67 102L78 83L109 60L113 48L128 49L139 72L152 75L161 66L160 59L171 54L177 24L191 31L202 19L219 27L258 31L266 68L286 71L312 86L347 121L354 117L374 132L389 128L398 147L405 145L425 173L428 186L444 189L449 180L475 171L496 176L505 184L501 191L513 207L513 224L529 230L539 246L565 256L566 264L580 272L596 273L611 259L623 265L613 286L617 306L647 310L655 305L676 311L686 300L691 315L707 327L718 360L736 355L731 335L741 324L747 345L773 358L782 354L789 331L803 331L811 342L823 343L831 353L842 352L860 369L885 365L885 372L905 367L910 372L928 371L939 358L975 364Z"/>
        @foreach ($pins as $c)
            @php [$x, $y] = config("site.map.{$c['slug']}"); $lift = abs($x - $k[0]) * 0.22 + 12; @endphp
            <path class="road" fill="none" stroke="#8f7000" stroke-width="2.5" pathLength="1" d="M{{ $k[0] }} {{ $k[1] }}Q{{ ($x + $k[0]) / 2 }} {{ round(($y + $k[1]) / 2 - $lift) }} {{ $x }} {{ $y }}"/>
        @endforeach
        @foreach ($pins as $c)
            @php [$x, $y, $big, $anchor, $dx, $dy] = config("site.map.{$c['slug']}"); @endphp
            <a @if ($big || isset($only)) class="big" @endif href="{{ $c['path'] }}" aria-label="Kathmandu to {{ $c['name'] }}, from Rs {{ number_format($c['branch_rate']) }}">
                <circle cx="{{ $x }}" cy="{{ $y }}" r="7"/>
                <text x="{{ $x + $dx }}" y="{{ $y + $dy }}" text-anchor="{{ $anchor }}">{{ $c['name'] }}</text>
            </a>
        @endforeach
        <g class="home"><circle cx="642" cy="383" r="12" fill="#08766d"/><text x="660" y="376">Kathmandu</text></g>
    </svg>
</div>
