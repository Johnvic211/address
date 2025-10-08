<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Region extends Model
{
    protected $table = 'region';
    protected $fillable = [
        'region_id',
        'country_id',
        'region_name',
        'created_by',
        'updated_by',
    ];
}
