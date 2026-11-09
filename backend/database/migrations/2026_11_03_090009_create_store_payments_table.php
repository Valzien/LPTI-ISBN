<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Pembayaran. `provider`/`provider_reference`/`raw_payload` disiapkan agar
 * payment gateway (yang sudah dimiliki Unpam) bisa ditambahkan tanpa
 * mengubah alur pesanan (docs/TOKO.md §5.7).
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('store_payments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('order_id')->constrained('store_orders')->cascadeOnDelete();
            $table->string('method')->default('manual_transfer');
            $table->string('provider')->nullable();
            $table->string('provider_reference')->nullable()->unique();
            $table->unsignedBigInteger('amount');
            $table->string('status')->default('pending');
            $table->string('proof_path')->nullable();
            $table->foreignId('verified_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('verified_at')->nullable();
            $table->text('rejection_reason')->nullable();
            $table->timestamp('paid_at')->nullable();
            $table->json('raw_payload')->nullable();
            $table->timestamps();

            $table->index(['order_id', 'status']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('store_payments');
    }
};
