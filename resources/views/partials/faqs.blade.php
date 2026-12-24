{{-- $faqs, optional $faqTitle. All open to begin with: folding them is up to the reader. --}}
<section class="band">
    <div class="wrap split">
        <div class="head"><h2>{{ $faqTitle ?? 'Common questions' }}</h2></div>
        <div class="ask">
            @foreach ($faqs as $f)
                <details open data-rise>
                    <summary><h3>{{ $f['q'] }}</h3></summary>
                    <p>{{ $f['a'] }}</p>
                </details>
            @endforeach
        </div>
    </div>
</section>
