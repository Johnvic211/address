<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ZipCode extends Model
{
    protected $table = 'zip_code';
    protected $fillable = [
        'zip_code',
        'parent_code',
        'region_id',
        'province_id',
        'city',
        'short_name',
        'created_by',
        'updated_by',
    ];
}
