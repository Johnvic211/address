<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Province;

class ProvinceSeeder extends Seeder
{
    public function run()
    {
        $csvFile = database_path('seeders/province.csv');
        $file = fopen($csvFile, 'r');

        while (($data = fgetcsv($file)) !== FALSE) {
            Province::create([
                'province_id' => $data[0],
                'region_id' => $data[1],
                'province_name' => $data[2],
                'created_by' => 1,
                'created_at' => now(),
            ]);
        }

        fclose($file);
    }
}
