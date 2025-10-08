<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Country;

class CountrySeeder extends Seeder
{
    public function run()
    {
        $csvFile = database_path('seeders/country.csv');
        $file = fopen($csvFile, 'r');

        while (($data = fgetcsv($file)) !== FALSE) {
            Country::create([
                'country_id' => $data[0],
                'country_name' => $data[1],
                'created_by' => 1,
                'created_at' => now(),
            ]);
        }

        fclose($file);
    }
}
