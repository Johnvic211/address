<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('zip_code', function (Blueprint $table) {
            $table->id();
            $table->integer('zip_code')->min(1000)->max(99999);
            $table->integer('parent_code')->nullable();
            $table->string('region_id', 3);
            $table->string('province_id', 3);
            $table->string('city', 50);
            $table->string('short_name', 50);
            $table->unsignedBigInteger('created_by');
            $table->unsignedBigInteger('updated_by')->nullable();
            $table->timestamps();
        });

        Schema::table('zip_code', function (Blueprint $table) {
            $table->foreign('region_id')->references('region_id')->on('region')->onDelete('cascade');
            $table->foreign('province_id')->references('province_id')->on('province')->onDelete('cascade');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('zip_code');
    }
};
