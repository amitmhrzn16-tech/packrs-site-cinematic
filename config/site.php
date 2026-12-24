<?php

/*
 * What the public pages list: the menu, the services, the areas in the valley
 * and the choices on the pickup form. Prices come from App\Support\RateCard,
 * and the editable text from App\Support\SiteText.
 */
return [

    'nav' => [
        '/services' => 'Services',
        '/coverage' => 'Where we deliver',
        '/rates' => 'Rates',
        '/online-business-delivery' => 'Online shops',
        '/track' => 'Track',
        '/contact' => 'Contact',
    ],

    'hours' => '8 AM to 8 PM, seven days a week',

    // Inside the valley there is one price. The rate calculator reads the same numbers.
    'valley' => ['base' => 100, 'kg' => 3, 'extra' => 50],

    'services' => [
        'same-day-delivery' => [
            'name' => 'Same-day delivery',
            'short' => 'Picked up and delivered inside Kathmandu Valley on the same day.',
            'description' => 'We pick the parcel up from your door and deliver it in Kathmandu, Lalitpur or Bhaktapur on the same day. Most orders placed before 2 PM arrive by evening.',
        ],
        'cash-on-delivery' => [
            'name' => 'Cash on delivery (COD)',
            'short' => 'Your customer pays at the door, and you get the money within 48 hours.',
            'description' => 'We collect the payment from your customer when we hand over the parcel, and pay it to you within 48 hours of delivery. It is made for online shops that need their money back quickly.',
        ],
        'ecommerce-fulfillment' => [
            'name' => 'Orders for online shops',
            'short' => 'We pick up, pack and deliver the orders from your shop.',
            'description' => 'From Daraz resellers to Instagram shops: we handle the pickup, the packing and the delivery of your orders, so you can spend your time on selling.',
        ],
        'door-to-door-pickup' => [
            'name' => 'Pickup from your door',
            'short' => 'A rider comes to any address in the valley.',
            'description' => 'Book a pickup online and our rider comes to your home, shop or office. There is no trip to a courier office and no waiting in line.',
        ],
        'intra-valley-transport' => [
            'name' => 'Bulk and fragile parcels',
            'short' => 'Larger loads, documents and fragile items moved inside the valley.',
            'description' => 'Larger shipments, documents and fragile items, moved with care between any two points inside Kathmandu Valley.',
        ],
    ],

    'included' => [
        'Same-day delivery inside Kathmandu Valley',
        'Pickup from any address in the valley',
        'One clear price per parcel',
        'COD money within 48 hours of delivery',
        'Status updates by phone',
        'Open seven days a week',
    ],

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

];
