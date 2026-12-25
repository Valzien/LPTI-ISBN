<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Kolom nullable: pengajuan lama belum punya jawaban kelayakan dan
     * diminta melengkapinya saat diajukan (lihat SubmissionController).
     */
    public function up(): void
    {
        Schema::table('book_submissions', function (Blueprint $table) {
            $table->string('work_type')->nullable();
            $table->boolean('is_public')->nullable();
            $table->date('perpusnas_submitted_at')->nullable();
            $table->string('perpusnas_reference')->nullable();
        });
    }

    public function down(): void
    {
        Schema::table('book_submissions', function (Blueprint $table) {
            $table->dropColumn(['work_type', 'is_public', 'perpusnas_submitted_at', 'perpusnas_reference']);
        });
    }
};
