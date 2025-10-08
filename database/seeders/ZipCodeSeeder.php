<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\ZipCode;

class ZipCodeSeeder extends Seeder
{
    public function run()
    {
        $csvFile = database_path('seeders/zip_code.csv');
        $file = fopen($csvFile, 'r');

        while (($data = fgetcsv($file)) !== FALSE) {
            ZipCode::create([
                'zip_code' => $data[0],
                'parent_code' => !empty($data[1]) ? $data[1] : null,
                'region_id' => $data[2],
                'province_id' => $data[3],
                'city' => $data[4],
                'short_name' => $data[5],
                'created_by' => 1,
                'created_at' => now(),
            ]);
        }

        fclose($file);
    }
}
