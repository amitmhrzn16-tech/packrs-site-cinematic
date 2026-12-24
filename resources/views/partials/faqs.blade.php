{{-- $faqs, optional $faqTitle --}}
<section class="band">
    <div class="wrap split">
        <div class="head"><h2>{{ $faqTitle ?? 'Common questions' }}</h2></div>
        <div class="ask">
            @foreach ($faqs as $f)
                <details @if ($loop->first) open @endif>
                    <summary><h3>{{ $f['q'] }}</h3></summary>
                    <p>{{ $f['a'] }}</p>
                </details>
            @endforeach
        </div>
    </div>
</section>
