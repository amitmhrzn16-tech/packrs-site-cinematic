<?php

/*
 * The country pages under /rates/international. The text of each one is in
 * resources/content/international/{slug}.md. The prices must match the lists
 * in resources/js/lib, which the calculator uses: CountryPagesTest checks them.
 * A page with a `date` shows from that day on, Kathmandu time.
 */
return [
    'usa' => [
        'name' => 'USA',
        'title' => 'Nepal to USA Courier Charges per kg | Packrs Courier',
        'heading' => 'Courier from Nepal to the USA',
        'description' => 'Courier prices from Kathmandu to the USA for 1 to 20 kg: Economy from Rs 4,983 and Express by DHL from Rs 6,600 for 1 kg. What is extra, and what you can send.',
        'text' => 'Send clothes, gifts, food and documents from Kathmandu to the USA. Choose Express by DHL when it has to be there fast, or Economy when the price matters more.',
        'columns' => ['Economy, food accepted', 'Economy, non-food, duty and tax included', 'Express by DHL'],
        'prices' => [
            1 => [4983, 'From 16 kg', 6600],
            2 => [6206, 'From 16 kg', 8520],
            5 => [9977, 'From 16 kg', 15360],
            10 => [15950, 'From 16 kg', 26520],
            16 => [25520, 20624, 34400],
            20 => [28600, 25780, 43000],
        ],
    ],
    'australia' => [
        'name' => 'Australia',
        'date' => '2027-01-05',
        'title' => 'Nepal to Australia Courier Charges per kg | Packrs Courier',
        'heading' => 'Courier from Nepal to Australia',
        'description' => 'Courier prices from Kathmandu to Australia for 1 to 20 kg: Economy from Rs 2,475 and Express by DHL from Rs 5,880 for 1 kg. What is extra, and how to fill in the contents.',
        'text' => 'Send clothes, gifts and documents from Kathmandu to Australia. Choose Express by DHL when it has to be there fast, or Economy when the price matters more.',
        'columns' => ['Economy', 'Express by DHL'],
        'prices' => [
            1 => [2475, 5880],
            2 => [3225, 7920],
            5 => [5475, 13920],
            10 => [9220, 24000],
            16 => [14752, 28320],
            20 => [16720, 35400],
        ],
    ],
];
