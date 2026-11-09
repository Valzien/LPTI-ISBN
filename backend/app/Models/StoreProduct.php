<?php

namespace App\Models;

use Database\Factories\StoreProductFactory;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * Buku yang dijual di toko. `price` & total lain dalam rupiah (integer).
 */
class StoreProduct extends Model
{
    /** @use HasFactory<StoreProductFactory> */
    use HasFactory;

    /** @var array<int, string> */
    protected $fillable = [
        'seller_id',
        'category_id',
        'book_submission_id',
        'isbn',
        'slug',
        'title',
        'subtitle',
        'author',
        'publisher',
        'synopsis',
        'cover_path',
        'price',
        'weight_grams',
        'stock',
        'is_active',
        'is_featured',
        'published_at',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'price' => 'integer',
            'weight_grams' => 'integer',
            'stock' => 'integer',
            'is_active' => 'boolean',
            'is_featured' => 'boolean',
            'published_at' => 'datetime',
        ];
    }

    public function seller(): BelongsTo
    {
        return $this->belongsTo(Seller::class);
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(StoreCategory::class, 'category_id');
    }

    public function submission(): BelongsTo
    {
        return $this->belongsTo(BookSubmission::class, 'book_submission_id');
    }

    public function cartItems(): HasMany
    {
        return $this->hasMany(StoreCartItem::class);
    }

    public function orderItems(): HasMany
    {
        return $this->hasMany(StoreOrderItem::class);
    }

    /**
     * Produk yang boleh tampil di katalog publik.
     */
    public function scopeVisible(Builder $query): Builder
    {
        return $query
            ->where('is_active', true)
            ->whereNotNull('published_at')
            ->where('published_at', '<=', now());
    }

    public function isAvailable(): bool
    {
        return $this->is_active && $this->stock > 0;
    }
}
