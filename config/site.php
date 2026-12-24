<?php

/*
 * What the public pages list: the menu, the services, the areas in the valley
 * and the choices on the pickup form. Prices come from App\Support\RateCard,
 * and the editable text from App\Support\SiteText.
 */
return [

    'nav' => [
        '/' => 'Home',
        '/services' => 'Services',
        '/coverage' => 'Coverage',
        '/rates' => 'Rates',
        '/rates/international' => 'International',
        '/book' => 'Book Pickup',
        '/track' => 'Track',
        '/about' => 'About',
        '/contact' => 'Contact',
    ],

    'description' => "Packrs Courier is Nepal's trusted same-day parcel delivery service across Kathmandu, Lalitpur, and Bhaktapur. Cash-on-delivery, e-commerce fulfillment, and door-to-door pickup.",

    'services' => [
        'same-day-delivery' => [
            'name' => 'Same-Day Delivery',
            'short' => 'Pick up and deliver within the Kathmandu Valley the same day.',
            'description' => 'Urgent parcels picked up from your door and delivered across Kathmandu, Lalitpur, or Bhaktapur on the same day — most orders placed before 2 PM arrive by evening.',
        ],
        'cash-on-delivery' => [
            'name' => 'Cash on Delivery (COD)',
            'short' => 'Collect cash from your customers at the doorstep.',
            'description' => 'We collect payment on your behalf at the point of delivery and remit it to you on a fixed schedule — built for Nepali e-commerce sellers who need cash flow that actually flows.',
        ],
        'ecommerce-fulfillment' => [
            'name' => 'E-commerce Fulfillment',
            'short' => 'Pick, pack, and ship orders from your storefront.',
            'description' => 'From Daraz resellers to Instagram boutiques — we handle order pickup, packing, and last-mile delivery so you can focus on sales instead of logistics.',
        ],
        'door-to-door-pickup' => [
            'name' => 'Door-to-Door Pickup',
            'short' => 'Schedule a pickup from any address in the valley.',
            'description' => 'Book a pickup online and our rider arrives at your doorstep. No trip to a drop-off center, no waiting in line.',
        ],
        'intra-valley-transport' => [
            'name' => 'Intra-Valley Transport',
            'short' => 'Bulk and fragile parcels moved safely within the valley.',
            'description' => 'Larger shipments, documents, and fragile items transported between any two points inside the Kathmandu Valley with careful handling.',
        ],
    ],

    'included' => [
        'Same-day delivery across Kathmandu Valley',
        'Door-to-door pickup from any address',
        'Trained riders with careful handling',
        'Transparent, per-parcel pricing',
        'Live status updates by phone',
        'Seven days a week, including holidays',
    ],

    // Shown on the home page and answered by /api/v1/stats.
    'crew' => 50,
    'districts' => 77,

    'areas' => [
        'Kathmandu' => ['Hadigaun', 'Thamel', 'New Road', 'Baneshwor', 'Koteshwor', 'Maharajgunj', 'Basundhara', 'Chabahil', 'Boudha', 'Kalanki', 'Kalimati', 'Sinamangal', 'Gongabu'],
        'Lalitpur' => ['Patan', 'Jawalakhel', 'Pulchowk', 'Kupondole', 'Satdobato', 'Lagankhel', 'Ekantakuna', 'Sanepa', 'Imadol'],
        'Bhaktapur' => ['Bhaktapur Durbar Square', 'Suryabinayak', 'Kaushaltar', 'Sallaghari', 'Jagati', 'Balkot'],
        'Kirtipur' => ['Kirtipur Old Town', 'Naya Bazar', 'Panga'],
        'Madhyapur Thimi' => ['Thimi', 'Bode', 'Nagadesh'],
    ],

    'business_types' => [
        'Individual / personal', 'E-commerce / online seller', 'Instagram / social commerce',
        'Daraz seller', 'Restaurant / cloud kitchen', 'Retail shop', 'Wholesale / distributor', 'Other',
    ],

    'volumes' => [
        'Just trying it out (1–5 / month)', 'Up to 50 parcels / month',
        '50 – 200 parcels / month', '200 – 500 parcels / month', '500+ parcels / month',
    ],

    // Where each city sits on the map in partials/map.blade.php (1000 by 580), worked
    // out from its latitude and longitude, then where its name goes: anchor, right, down.
    // A phone only has room for the names marked true.
    'map' => [
        'pokhara' => [483, 317, true, 'middle', 0, -14], 'chitwan' => [536, 386, false, 'middle', -4, 26], 'hetauda' => [608, 422, false, 'start', 13, 8],
        'butwal' => [420, 386, true, 'end', -14, 4], 'bhairahawa' => [420, 412, false, 'end', -13, 10], 'nepalgunj' => [202, 339, true, 'end', -14, 12],
        'kohalpur' => [211, 318, false, 'end', -13, 4], 'dang' => [306, 340, false, 'middle', 0, 26], 'biratnagar' => [874, 554, true, 'end', -14, 8],
        'itahari' => [874, 525, false, 'end', -13, 9], 'dharan' => [875, 506, false, 'end', -13, 2], 'damak' => [925, 526, false, 'middle', 0, -13],
        'birtamod' => [959, 529, false, 'end', 26, 27], 'birgunj' => [590, 479, true, 'start', 14, 8], 'janakpur' => [714, 517, true, 'end', -13, 14],
        'surkhet' => [204, 264, true, 'start', 14, 8], 'dhangadhi' => [80, 251, true, 'start', -46, 32], 'mahendranagar' => [31, 215, false, 'start', 13, 5],
    ],


    // Which land the picture on a city page shows. The rest lie on the plains.
    'land' => [
        'pokhara' => 'lake',
        'hetauda' => 'hill', 'butwal' => 'hill', 'dang' => 'hill', 'dharan' => 'hill', 'surkhet' => 'hill',
    ],
];
