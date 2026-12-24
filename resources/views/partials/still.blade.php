{{-- One scene of the front page as a picture, drawn from the same 3D model. $n: 1 to 5; optional $first --}}
<picture class="still"><source media="(orientation: landscape)" srcset="/ride/{{ $n }}-wide.webp"><img src="/ride/{{ $n }}-tall.webp" alt="" width="780" height="1400" @if (! ($first ?? false)) loading="lazy" @endif decoding="async"></picture>
