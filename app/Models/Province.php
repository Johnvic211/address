<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Province extends Model
{
    protected $table = 'province';
    protected $fillable = [
        'province_id',
        'region_id',
        'province_name',
        'created_by',
        'updated_by',
    ];
}
