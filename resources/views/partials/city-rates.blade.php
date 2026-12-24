@php $ne = $ne ?? false; @endphp
<table class="table">
    <caption class="sr">{{ $ne ? 'काठमाडौंबाट प्रमुख सहरसम्मको डेलिभरी दर' : 'Delivery rates from Kathmandu to main cities, up to 2 kg' }}</caption>
    <thead>
        <tr>
            <th scope="col">{{ $ne ? 'सहर' : 'City' }}</th>
            <th scope="col">{{ $ne ? 'शाखाबाट लिने' : 'Branch pickup' }}</th>
            <th scope="col">{{ $ne ? 'घरसम्म' : 'Home delivery' }}</th>
        </tr>
    </thead>
    <tbody>
        @foreach ($cities as $c)
            <tr>
                <th scope="row"><a class="link" href="{{ $c['path'] }}">{{ $ne ? $c['ne'] : $c['name'] }}</a></th>
                <td>Rs {{ number_format($c['branch_rate']) }}</td>
                <td>Rs {{ number_format($c['home_rate']) }}</td>
            </tr>
        @endforeach
    </tbody>
</table>
