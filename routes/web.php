<?php

use App\Http\Controllers\SearchPageController;
use Illuminate\Support\Facades\Route;

Route::get('/sitemap.xml', [SearchPageController::class, 'sitemap']);

Route::get('/delivery', [SearchPageController::class, 'deliveryIndex']);
Route::get('/delivery/kathmandu-to-{city}', [SearchPageController::class, 'deliveryCity']);
Route::get('/online-business-delivery', [SearchPageController::class, 'onlineBusiness']);
Route::view('/privacy-policy', 'pages.privacy');
Route::get('/vacancies/{job}', [SearchPageController::class, 'vacancy']);
Route::get('/rates/international/{country}', [SearchPageController::class, 'country']);
Route::get('/guides', [SearchPageController::class, 'guides']);
Route::get('/guides/{slug}', [SearchPageController::class, 'guide']);
Route::get('/ne', [SearchPageController::class, 'nepali']);

// The other public pages, the React admin under /admin, or a real "not found".
Route::get('/{any?}', [SearchPageController::class, 'app'])->where('any', '.*');
