<?php

namespace App\Services;

use App\Models\ZipCode;
use App\Models\Province;
use Illuminate\Support\Collection;

class ZipCodeService
{
    /**
     * Find location data by zip code
     * First searches ZipCode
     *
     * @param string $zipCode
     * @return array|null
     */
    public function findLocationByZipCode(string $zipCode): ?array
    {
        $location = ZipCode::where('zip_code', $zipCode)->first();

        if ($location) {
            $provinceName = $this->getProvinceNameById($location->province_id);

            return [
                'zip_code' => $location->zip_code,
                'parent_code' => $location->parent_code,
                'province_id' => $location->province_id,
                'province' => $provinceName,
                'city' => trim($location->city),
                'region' => $location->region_id,
                'short_name' => $location->short_name,
            ];
        }

        return null;
    }

    /**
     * Find zip codes by province and city
     * Searches both ZipCode and ZipCode
     *
     * @param string $province
     * @param string $city
     * @return Collection
     */
    public function findZipCodesByLocation(string $province, string $city): Collection
    {
        // Convert province name to province code
        $provinceRecord = Province::where('province_name', $province)->first();

        if (!$provinceRecord) {
            return collect();
        }

        $provinceId = $provinceRecord->province_id;
        $city = strtoupper($city);

        $zipCodes = collect();

        // Search in ZipCode
        $regularZipCodes = ZipCode::where('province_id', $provinceId)
            ->where('city', $city)
            ->get()
            ->map(function ($item) use ($province) {
                return [
                    'zip_code' => $item->zip_code,
                    'province_id' => $item->province_id,
                    'province' => $province,
                    'city' => trim($item->city),
                    'region' => $item->region_id,
                    'short_name' => $item->short_name,
                ];
            });

        return $zipCodes->concat($regularZipCodes);
    }

    /**
     * Find zip codes by province and city
     * Searches both ZipCode and ZipCode
     *
     * @param int $provinceId
     * @param string $city
     * @return Collection
     */
    public function findZipCodesById(int $provinceId, string $city): Collection
    {
        $provinceRecord = Province::where('province_id', $provinceId)->first();

        if (!$provinceRecord) {
            return collect();
        }

        $city = strtoupper($city);

        $zipCodes = collect();

        // Search in ZipCode
        $regularZipCodes = ZipCode::where('province_id', $provinceId)
            ->where('city', $city)
            ->get()
            ->map(function ($item) use ($provinceRecord) {
                return [
                    'zip_code' => $item->zip_code,
                    'province_id' => $item->province_id,
                    'province' => $provinceRecord->province_name,
                    'city' => trim($item->city),
                    'region' => $item->region_id,
                    'short_name' => $item->short_name,
                ];
            });

        return $zipCodes->concat($regularZipCodes);
    }

    /**
     * Get all provinces from Province model
     *
     * @return Collection
     */
    public function getAllProvinces(): Collection
    {
        return Province::select('province_id', 'province_name')
            ->orderBy('id')
            ->pluck('province_name', 'province_id');
    }

    /**
     * Get cities by province from zip code tables
     *
     * @param string $province
     * @return Collection
     */
    public function getCitiesByProvince(string $province): Collection
    {
        // First, find the province code from the Province table
        $provinceRecord = Province::where('province_name', $province)->first();

        if (!$provinceRecord) {
            return collect();
        }

        $provinceId = $provinceRecord->province_id;

        $regularCities = ZipCode::where('province_id', $provinceId)
            ->select('city')
            ->distinct()
            ->orderBy('city')
            ->pluck('city')
            ->map(function ($city) {
                return trim($city);
            });

        return $regularCities->unique()->sort()->values();
    }

    /**
     * Get cities by province from zip code tables
     *
     * @param int $provinceId
     * @return Collection
     */
    public function getCitiesByProvinceId(int $provinceId): Collection
    {
        // First, find the province code from the Province table
        $provinceRecord = Province::where('province_id', $provinceId)->first();

        if (!$provinceRecord) {
            return collect();
        }

        $regularCities = ZipCode::where('province_id', $provinceId)
            ->select('city')
            ->distinct()
            ->orderBy('city')
            ->pluck('city')
            ->map(function ($city) {
                return trim($city);
            });

        return $regularCities->unique()->sort()->values();
    }

    /**
     * Get all cities from zip code tables
     *
     * @return Collection
     */
    public function getAllCities(): Collection
    {
        $regularCities = ZipCode::select('city')
            ->distinct()
            ->orderBy('city')
            ->pluck('city')
            ->map(function ($city) {
                return trim($city);
            });

        return $regularCities->unique()->sort()->values();
    }

    /**
     * Get province name by code
     *
     * @param string $code
     * @return string
     */
    private function getProvinceNameById(int $id): string
    {
        $province = Province::where('province_id', $id)->first();
        return $province ? $province->province_name : $id;
    }

    /**
     * Get province name by id
     *
     * @param int $id
     * @return Collection
     */
    public function getProvinceById(int $id): Collection
    {
        $province = Province::where('province_id', $id)->first();

        if (!$province) {
            return collect();
        }

        return collect([
            'id' => $province->province_id,
            'region_id' => $province->region_id,
            'name' => $province->province_name,
        ]);
    }

    /**
     * Search locations by partial zip code
     *
     * @param string $partialZipCode
     * @param int $limit
     * @return Collection
     */
    public function searchByPartialZipCode(string $partialZipCode, int $limit = 10): Collection
    {
        $results = collect();

        // Search in ZipCode
        $regularResults = ZipCode::where('zip_code', 'LIKE', $partialZipCode . '%')
            ->limit($limit)
            ->get()
            ->map(function ($item) {
                return [
                    'zip_code' => $item->zip_code,
                    'province' => $this->getProvinceNameById($item->province_id),
                    'city' => trim($item->city),
                    'region' => $item->region_id,
                    'short_name' => $item->short_name,
                ];
            });

        return $results->concat($regularResults)->take($limit);
    }

    /**
     * Search locations by partial location
     *
     * @param string $partialLocation
     * @param int $limit
     * @return Collection
     */
    public function searchByPartialLocation(string $partialLocation, int $limit = 10): Collection
    {
        $searchTerm = strtoupper($partialLocation) . '%';

        // Search in ZipCode with join to regions
        $results = ZipCode::select('zip_code.*', 'region.region_name', 'province.province_name')
            ->leftJoin('region', 'zip_code.region_id', '=', 'region.region_id')
            ->leftJoin('province', 'zip_code.province_id', '=', 'province.province_id')
            ->where(function ($query) use ($searchTerm) {
                $query->where('zip_code.city', 'LIKE', $searchTerm)
                    ->orWhere('zip_code.zip_code', 'LIKE', $searchTerm)
                    ->orWhere('zip_code.parent_code', 'LIKE', $searchTerm)
                    ->orWhere('province.province_name', 'LIKE', $searchTerm)
                    ->orWhere('region.region_name', 'LIKE', $searchTerm);
            })
            ->limit($limit)
            ->get()
            ->map(function ($item) {
                $full_address = $item->city . ', ' . $item->province_name . ', ' . $item->region_name . ', ' . $item->zip_code;

                if ($item->province_name == 'METRO MANILA') {
                    $full_address = $item->city . ', ' . $item->province_name . ', ' . $item->zip_code;
                }

                $short_address = $item->city . ', ' . $item->province_name;

                return [
                    'zip_code' => $item->zip_code,
                    'city' => trim($item->city),
                    'province_id' => $item->province_id,
                    'province_name' => $item->province_name,
                    'region_id' => $item->region_id,
                    'region_name' => $item->region_name,
                    'short_address' => $short_address,
                    'full_address' => $full_address,
                ];
            })
            ->unique('zip_code')
            ->values();

        return $results->take($limit);
    }
}
