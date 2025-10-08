<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\ZipCodeService;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class ZipCodeController extends Controller
{
    protected $zipCodeService;

    public function __construct(ZipCodeService $zipCodeService)
    {
        $this->zipCodeService = $zipCodeService;
    }

    /**
     * Get location data by zip code
     *
     * @param Request $request
     * @return JsonResponse
     */
    public function getLocationByZipCode(Request $request): JsonResponse
    {
        $request->validate([
            'zip_code' => 'required|string|max:10'
        ]);

        $zipCode = $request->input('zip_code');
        $location = $this->zipCodeService->findLocationByZipCode($zipCode);

        if ($location) {
            return response()->json([
                'success' => true,
                'data' => $location
            ]);
        }

        return response()->json([
            'success' => false,
            'message' => 'Zip code not found'
        ], 404);
    }

    /**
     * Get zip codes by province and city
     *
     * @param Request $request
     * @return JsonResponse
     */
    public function getZipCodesByLocation(Request $request): JsonResponse
    {
        $request->validate([
            'province' => 'required|string|max:100',
            'city' => 'required|string|max:100'
        ]);

        $province = $request->input('province');
        $city = $request->input('city');

        $zipCode = $this->zipCodeService->findZipCodesByLocation($province, $city);

        if ($zipCode->isEmpty()) {
            return response()->json([
                'success' => false,
                'message' => 'Zip code not found'
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data' => $zipCode->toArray()
        ]);
    }

    /**
     * Get zip codes by province and city
     *
     * @param Request $request
     * @return JsonResponse
     */
    public function getZipCodesById(Request $request): JsonResponse
    {
        $request->validate([
            'province_id' => 'required|integer',
            'city' => 'required|string|max:100'
        ]);

        $provinceId = $request->input('province_id');
        $city = $request->input('city');

        $zipCode = $this->zipCodeService->findZipCodesById($provinceId, $city);

        if ($zipCode->isEmpty()) {
            return response()->json([
                'success' => false,
                'message' => 'Zip code not found'
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data' => $zipCode->toArray()
        ]);
    }

    /**
     * Get all provinces
     *
     * @return JsonResponse
     */
    public function getProvinces(): JsonResponse
    {
        $provinces = $this->zipCodeService->getAllProvinces();

        return response()->json([
            'success' => true,
            'data' => $provinces->toArray()
        ]);
    }

    /**
     * Get province by ID
     *
     * @param Request $request
     * @return JsonResponse
     */
    public function getProvince(Request $request): JsonResponse
    {
        $request->validate([
            'id' => 'required|integer'
        ]);

        $province = $this->zipCodeService->getProvinceById($request->input('id'));

        if ($province->isEmpty()) {
            return response()->json([
                'success' => false,
                'message' => 'Province not found'
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data' => $province
        ]);
    }

    /**
     * Get cities by province
     *
     * @param Request $request
     * @return JsonResponse
     */
    public function getCitiesByProvince(Request $request): JsonResponse
    {
        $request->validate([
            'province' => 'required|string|max:100'
        ]);

        $province = $request->input('province');
        $cities = $this->zipCodeService->getCitiesByProvince($province);

        if ($cities->isEmpty()) {
            return response()->json([
                'success' => false,
                'message' => 'Cities not found'
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data' => $cities->toArray()
        ]);
    }

    /**
     * Get cities by province ID
     *
     * @param Request $request
     * @return JsonResponse
     */
    public function getCitiesByProvinceId(Request $request): JsonResponse
    {
        $request->validate([
            'province_id' => 'required|integer'
        ]);

        $provinceId = $request->input('province_id');
        $cities = $this->zipCodeService->getCitiesByProvinceId($provinceId);

        if ($cities->isEmpty()) {
            return response()->json([
                'success' => false,
                'message' => 'Cities not found'
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data' => $cities->toArray()
        ]);
    }

    /**
     * Get all cities
     *
     * @return JsonResponse
     */
    public function getCities(): JsonResponse
    {
        $cities = $this->zipCodeService->getAllCities();

        return response()->json([
            'success' => true,
            'data' => $cities->toArray()
        ]);
    }

    /**
     * Search locations by partial zip code
     *
     * @param Request $request
     * @return JsonResponse
     */
    public function searchByPartialZipCode(Request $request): JsonResponse
    {
        $request->validate([
            'search' => 'required|string|min:1|max:10',
            'limit' => 'sometimes|integer|min:1|max:50'
        ]);

        $partialZipCode = $request->input('search');
        $limit = $request->input('limit', 10);

        $results = $this->zipCodeService->searchByPartialZipCode($partialZipCode, $limit);

        return response()->json([
            'success' => true,
            'data' => $results->toArray()
        ]);
    }

    /**
     * Search locations by partial location
     *
     * @param Request $request
     * @return JsonResponse
     */
    public function searchByPartialLocation(Request $request): JsonResponse
    {
        $request->validate([
            'search' => 'required|string|min:1|max:10',
            'limit' => 'sometimes|integer|min:1|max:50'
        ]);

        $partialLocation = strtoupper($request->input('search'));
        $limit = $request->input('limit', 10);

        $results = $this->zipCodeService->searchByPartialLocation($partialLocation, $limit);

        return response()->json([
            'success' => true,
            'data' => $results->toArray()
        ]);
    }
}
