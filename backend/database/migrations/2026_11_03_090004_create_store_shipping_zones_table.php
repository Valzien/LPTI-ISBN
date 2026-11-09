<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Zona ongkir sederhana (tarif flat per zona). Pengiriman per berat bisa
 * ditambahkan kemudian tanpa mengubah tabel ini (docs/TOKO.md §5.9).
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('store_shipping_zones', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->unsignedBigInteger('cost');
            $table->unsignedBigInteger('free_min_total')->nullable();
            $table->boolean('is_active')->default(true);
            $table->unsignedSmallInteger('sort_order')->default(0);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('store_shipping_zones');
    }
};
