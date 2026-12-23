@php $ne = $ne ?? false; @endphp
<div class="mt-6 overflow-x-auto rounded-2xl border border-white/10">
    <table class="w-full text-left text-sm">
        <caption class="sr-only">{{ $ne ? 'काठमाडौंबाट प्रमुख सहरसम्मको डेलिभरी दर' : 'Delivery rates from Kathmandu to main cities, up to 2 kg' }}</caption>
        <thead class="bg-white/[0.04] text-white/60">
            <tr>
                <th scope="col" class="px-4 py-3 font-semibold">{{ $ne ? 'सहर' : 'City' }}</th>
                <th scope="col" class="px-4 py-3 text-right font-semibold">{{ $ne ? 'शाखाबाट लिने' : 'Branch pickup' }}</th>
                <th scope="col" class="px-4 py-3 text-right font-semibold">{{ $ne ? 'घरसम्म' : 'Home delivery' }}</th>
            </tr>
        </thead>
        <tbody class="divide-y divide-white/10">
            @foreach ($cities as $c)
                <tr>
                    <th scope="row" class="px-4 py-3 font-medium"><a class="text-packrs-teal underline underline-offset-4" href="{{ $c['path'] }}">{{ $ne ? $c['ne'] : $c['name'] }}</a></th>
                    <td class="px-4 py-3 text-right tabular-nums">Rs {{ number_format($c['branch_rate']) }}</td>
                    <td class="px-4 py-3 text-right tabular-nums">Rs {{ number_format($c['home_rate']) }}</td>
                </tr>
            @endforeach
        </tbody>
    </table>
</div>
