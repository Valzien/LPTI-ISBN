<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Riwayat status tetap ada saat akun admin yang mencatatnya dihapus;
 * sebelumnya baris riwayat ikut terhapus.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('submission_status_histories', function (Blueprint $table) {
            $table->dropForeign(['actor_user_id']);
            $table->unsignedBigInteger('actor_user_id')->nullable()->change();
            $table->foreign('actor_user_id')->references('id')->on('users')->nullOnDelete();
        });
    }

    /**
     * Kolom dibiarkan nullable: baris tanpa pelaku tidak boleh dibuang.
     */
    public function down(): void
    {
        Schema::table('submission_status_histories', function (Blueprint $table) {
            $table->dropForeign(['actor_user_id']);
            $table->foreign('actor_user_id')->references('id')->on('users')->cascadeOnDelete();
        });
    }
};
