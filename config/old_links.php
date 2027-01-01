<?php

/*
 * Addresses of the site before 2026 that Google still shows, and the page that
 * answers the same question today. Looked up only when nothing else has the
 * address. "/*" at the end covers everything below it. The old theme's demo
 * pages (/shortcodes, /elements, /tag, /type) are left out: they have no match,
 * and a real "not found" is what makes Google drop them.
 */
return [
    '/courier-service-kathmandu' => '/coverage',
    '/courier-service-nepalgunj' => '/delivery/kathmandu-to-nepalgunj',
    '/courier-service-biratnagar' => '/delivery/kathmandu-to-biratnagar',
    '/cargo-container-connection' => '/delivery',
    '/same-day-delivery-kathmandu-guide' => '/services/same-day-delivery',
    '/medical-pharmaceutical-courier-nepal' => '/services',

    '/cod-courier-nepal' => '/services/cash-on-delivery',
    '/ecommerce-fulfilment-nepal' => '/services/ecommerce-fulfillment',
    '/ecommerce-delivery-solutions-nepal' => '/online-business-delivery',
    '/warehouse-storage-ecommerce-nepal' => '/services/ecommerce-fulfillment',
    '/warehouse-system-video' => '/services/ecommerce-fulfillment',
    '/storage-checker' => '/services/ecommerce-fulfillment',
    '/how-to-package-your-products-for-safe-courier-delivery-in-nepal' => '/services/door-to-door-pickup',
    '/waring-packaging-of-goods' => '/services/door-to-door-pickup',

    '/service-details' => '/services',
    '/service-details/road-freight' => '/delivery',
    '/service-details/air-freight' => '/rates/international',
    '/service-details/ware-housing' => '/services/ecommerce-fulfillment',
    '/service-details/express-courier' => '/services/same-day-delivery',
    '/service-details/drop-box' => '/services/door-to-door-pickup',
    '/service-details/cod-management' => '/services/cash-on-delivery',

    '/track-order' => '/track',
    '/my-account' => '/track',
    '/about-us' => '/about',
    '/team' => '/about',
    '/quote' => '/rates',

    // Other words people type for the vacancy page.
    '/vacancy' => '/vacancies',
    '/career' => '/vacancies',
    '/careers' => '/vacancies',
    '/jobs' => '/vacancies',

    '/blog' => '/services',
    '/author/packrs' => '/services',
    '/author/packrs/*' => '/services',
    '/category/packaging' => '/services/door-to-door-pickup',
    '/category/warehouse' => '/services/ecommerce-fulfillment',
    '/industry-details' => '/services',
    '/industry-details/*' => '/services',
];
