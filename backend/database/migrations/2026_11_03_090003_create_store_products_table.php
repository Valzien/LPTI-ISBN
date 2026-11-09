<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Katalog buku yang dijual. Harga & total selalu integer rupiah.
 * `seller_id` & `book_submission_id` disiapkan untuk marketplace dan
 * tautan ke pengajuan ISBN (docs/TOKO.md §5.3).
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('store_products', function (Blueprint $table) {
            $table->id();
            $table->foreignId('seller_id')->constrained()->cascadeOnDelete();
            $table->foreignId('category_id')->nullable()->constrained('store_categories')->nullOnDelete();
            $table->foreignId('book_submission_id')->nullable()->constrained('book_submissions')->nullOnDelete();
            $table->string('isbn')->nullable()->unique();
            $table->string('slug')->unique();
            $table->string('title');
            $table->string('subtitle')->nullable();
            $table->string('author');
            $table->string('publisher');
            $table->text('synopsis')->nullable();
            $table->string('cover_path')->nullable();
            $table->unsignedBigInteger('price');
            $table->unsignedInteger('weight_grams')->default(300);
            $table->unsignedInteger('stock')->default(0);
            $table->boolean('is_active')->default(true);
            $table->boolean('is_featured')->default(false);
            $table->timestamp('published_at')->nullable();
            $table->timestamps();

            $table->index(['is_active', 'published_at']);
            $table->index('category_id');
            $table->index(['seller_id', 'is_active']);
            $table->index('title');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('store_products');
    }
};
