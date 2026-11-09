<?php

namespace App\Models;

use Database\Factories\SellerFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * Penjual buku. V1 hanya berisi Unpam Press, tetapi relasi produk & item
 * pesanan sudah memakai seller_id agar siap marketplace (docs/TOKO.md §2).
 */
class Seller extends Model
{
    /** @use HasFactory<SellerFactory> */
    use HasFactory;

    /** @var array<int, string> */
    protected $fillable = [
        'name',
        'slug',
        'description',
        'logo_path',
        'contact_email',
        'contact_phone',
        'commission_rate',
        'is_active',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'commission_rate' => 'decimal:2',
            'is_active' => 'boolean',
        ];
    }

    public function products(): HasMany
    {
        return $this->hasMany(StoreProduct::class);
    }
}
