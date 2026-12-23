<?php

return [

    // The one address Google should index. Every canonical link, the sitemap
    // and the www redirect use it, whichever host serves the page.
    'url' => rtrim(env('SEO_URL', 'https://packrscourier.com.np'), '/'),

    'name' => 'Packrs Courier',

    // How people really type or say the name. Told to Google as other names of
    // the same company, never used as page text of its own.
    'alternate_names' => ['Packrs', 'Packers Courier', 'प्याकर्स कुरियर'],

    'phone' => '+977-9801367205',
    'phone_display' => '+977 9801 367 205',
    'email' => 'packrs24@gmail.com',

    'profiles' => [
        'https://www.instagram.com/packrs_courier/',
        'https://www.tiktok.com/@packrscourier',
    ],

    // The parcel system's own page, where a tracking ID gives a real answer.
    'tracking_url' => 'https://dms.packrscourier.com.np',

    /*
     * Cities with a page of their own. Each needs a row in the rate list under
     * `key`, because the page is built from that city's real prices and areas.
     * Keep this to places people search for: a page per destination with
     * nothing of its own to say counts as spam with Google.
     */
    'cities' => [
        'pokhara'       => ['key' => 'POKHARA',       'name' => 'Pokhara',       'ne' => 'पोखरा',       'province' => 'Gandaki'],
        'chitwan'       => ['key' => 'NARAYANGHAT',   'name' => 'Chitwan',       'ne' => 'चितवन',       'province' => 'Bagmati', 'branch' => 'Narayanghat'],
        'hetauda'       => ['key' => 'HETAUDA',       'name' => 'Hetauda',       'ne' => 'हेटौंडा',      'province' => 'Bagmati'],
        'butwal'        => ['key' => 'BUTWAL',        'name' => 'Butwal',        'ne' => 'बुटवल',       'province' => 'Lumbini'],
        'bhairahawa'    => ['key' => 'BHAIRAHAWA',    'name' => 'Bhairahawa',    'ne' => 'भैरहवा',      'province' => 'Lumbini'],
        'nepalgunj'     => ['key' => 'NEPALGUNJ',     'name' => 'Nepalgunj',     'ne' => 'नेपालगञ्ज',    'province' => 'Lumbini'],
        'kohalpur'      => ['key' => 'KOHALPUR',      'name' => 'Kohalpur',      'ne' => 'कोहलपुर',     'province' => 'Lumbini'],
        'dang'          => ['key' => 'GHORAHI',       'name' => 'Dang',          'ne' => 'दाङ',         'province' => 'Lumbini', 'branch' => 'Ghorahi'],
        'biratnagar'    => ['key' => 'BIRATNAGAR',    'name' => 'Biratnagar',    'ne' => 'विराटनगर',    'province' => 'Koshi'],
        'itahari'       => ['key' => 'ITAHARI',       'name' => 'Itahari',       'ne' => 'इटहरी',       'province' => 'Koshi'],
        'dharan'        => ['key' => 'DHARAN',        'name' => 'Dharan',        'ne' => 'धरान',        'province' => 'Koshi'],
        'damak'         => ['key' => 'DAMAK',         'name' => 'Damak',         'ne' => 'दमक',         'province' => 'Koshi'],
        'birtamod'      => ['key' => 'BIRTAMOD',      'name' => 'Birtamod',      'ne' => 'बिर्तामोड',    'province' => 'Koshi'],
        'birgunj'       => ['key' => 'BIRGUNJ',       'name' => 'Birgunj',       'ne' => 'वीरगञ्ज',     'province' => 'Madhesh'],
        'janakpur'      => ['key' => 'JANAKPUR',      'name' => 'Janakpur',      'ne' => 'जनकपुर',      'province' => 'Madhesh'],
        'surkhet'       => ['key' => 'SURKHET',       'name' => 'Surkhet',       'ne' => 'सुर्खेत',      'province' => 'Karnali'],
        'dhangadhi'     => ['key' => 'DHANGADHI',     'name' => 'Dhangadhi',     'ne' => 'धनगढी',       'province' => 'Sudurpashchim'],
        'mahendranagar' => ['key' => 'MAHENDRANAGAR', 'name' => 'Mahendranagar', 'ne' => 'महेन्द्रनगर',  'province' => 'Sudurpashchim'],
    ],

];
