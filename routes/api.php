<?php

use App\Http\Controllers\Api\ZipCodeController;
use Illuminate\Support\Facades\Route;

// Zip Code API Routes
Route::prefix('address')->group(function () {
    Route::get('/location', [ZipCodeController::class, 'getLocationByZipCode']);
    Route::get('/zipcode-by-location', [ZipCodeController::class, 'getZipCodesByLocation']);
    Route::get('/zipcode-by-id', [ZipCodeController::class, 'getZipCodesById']);
    Route::get('/provinces', [ZipCodeController::class, 'getProvinces']);
    Route::get('/province', [ZipCodeController::class, 'getProvince']);
    Route::get('/cities', [ZipCodeController::class, 'getCities']);
    Route::get('/cities-by-province', [ZipCodeController::class, 'getCitiesByProvince']);
    Route::get('/cities-by-province-id', [ZipCodeController::class, 'getCitiesByProvinceId']);
    Route::get('/search-by-zip-code', [ZipCodeController::class, 'searchByPartialZipCode']);
    Route::get('/search-by-location', [ZipCodeController::class, 'searchByPartialLocation']);
});
