<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Item pesanan menyimpan snapshot judul/penulis/ISBN/harga/berat.
 * Perubahan katalog tidak boleh mengubah riwayat pesanan (docs/TOKO.md §5.6).
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('store_order_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('order_id')->constrained('store_orders')->cascadeOnDelete();
            $table->foreignId('store_product_id')->nullable()->constrained('store_products')->nullOnDelete();
            $table->foreignId('seller_id')->nullable()->constrained('sellers')->nullOnDelete();

            $table->string('title_snapshot');
            $table->string('author_snapshot');
            $table->string('isbn_snapshot')->nullable();
            $table->unsignedBigInteger('price');
            $table->unsignedSmallInteger('quantity');
            $table->unsignedInteger('weight_grams')->default(0);
            $table->unsignedBigInteger('subtotal');

            $table->timestamps();

            $table->index('order_id');
            $table->index('seller_id');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('store_order_items');
    }
};
