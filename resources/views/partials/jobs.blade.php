{{-- A list of open jobs. $jobs, from App\Services\OpenJobs --}}
<ul class="jobs">
    @foreach ($jobs as $j)
        <li data-rise><a href="{{ $j['path'] }}">
            <h3>{{ $j['title'] }}</h3>
            <p class="facts"><span>{{ $j['place'] }}</span>@if ($j['last_date'])<span>Apply by {{ App\Services\OpenJobs::date($j['last_date']) }}</span>@endif</p>
            @if ($j['details'] !== '')<p class="soft">{{ Str::limit(implode(' · ', App\Services\OpenJobs::lines($j)), 150) }}</p>@endif
            <span class="go">See the job <span aria-hidden="true">→</span></span>
        </a></li>
    @endforeach
</ul>
