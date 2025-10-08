<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Region;

class RegionSeeder extends Seeder
{
    public function run()
    {
        $csvFile = database_path('seeders/region.csv');
        $file = fopen($csvFile, 'r');

        while (($data = fgetcsv($file)) !== FALSE) {
            Region::create([
                'region_id' => $data[0],
                'country_id' => $data[1],
                'region_name' => $data[2],
                'created_by' => 1,
                'created_at' => now(),
            ]);
        }

        fclose($file);
    }
}
