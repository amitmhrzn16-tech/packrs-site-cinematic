@foreach ($sections as $s)
    <section class="mt-10">
        <h2 class="font-display text-2xl font-bold">{{ $s['h'] }}</h2>
        @foreach ($s['p'] ?? [] as $p)
            <p class="mt-3 leading-relaxed text-white/70">{{ $p }}</p>
        @endforeach
        @if (! empty($s['steps']))
            <ol class="mt-4 list-decimal space-y-2 pl-5 text-white/70">
                @foreach ($s['steps'] as $i)<li>{{ $i }}</li>@endforeach
            </ol>
        @endif
        @if (! empty($s['list']))
            <ul class="mt-4 list-disc space-y-2 pl-5 text-white/70">
                @foreach ($s['list'] as $i)<li>{{ $i }}</li>@endforeach
            </ul>
        @endif
        @if (! empty($s['links']))
            <p class="mt-4 flex flex-wrap gap-x-6 gap-y-2">
                @foreach ($s['links'] as $l)<a class="text-packrs-teal underline underline-offset-4" href="{{ $l['href'] }}">{{ $l['label'] }}</a>@endforeach
            </p>
        @endif
    </section>
@endforeach
@if (! empty($faqs))
    <section class="mt-10">
        <h2 class="font-display text-2xl font-bold">{{ $faqTitle ?? 'Common questions' }}</h2>
        @foreach ($faqs as $f)
            <h3 class="mt-5 font-semibold">{{ $f['q'] }}</h3>
            <p class="mt-1 leading-relaxed text-white/70">{{ $f['a'] }}</p>
        @endforeach
    </section>
@endif
