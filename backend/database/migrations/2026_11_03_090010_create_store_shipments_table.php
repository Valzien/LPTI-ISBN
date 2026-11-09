<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Satu baris per pengiriman; dibiarkan bisa lebih dari satu per pesanan
 * agar siap dipecah per penjual saat marketplace aktif (docs/TOKO.md §5.8).
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('store_shipments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('order_id')->constrained('store_orders')->cascadeOnDelete();
            $table->string('courier');
            $table->string('service')->nullable();
            $table->string('tracking_number')->nullable();
            $table->timestamp('shipped_at')->nullable();
            $table->timestamp('delivered_at')->nullable();
            $table->text('note')->nullable();
            $table->timestamps();

            $table->index('order_id');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('store_shipments');
    }
};
