<?php

namespace App\Models;

use Database\Factories\StoreOrderItemFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class StoreOrderItem extends Model
{
    /** @use HasFactory<StoreOrderItemFactory> */
    use HasFactory;

    /** @var array<int, string> */
    protected $fillable = [
        'order_id',
        'store_product_id',
        'seller_id',
        'title_snapshot',
        'author_snapshot',
        'isbn_snapshot',
        'price',
        'quantity',
        'weight_grams',
        'subtotal',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'price' => 'integer',
            'quantity' => 'integer',
            'weight_grams' => 'integer',
            'subtotal' => 'integer',
        ];
    }

    public function order(): BelongsTo
    {
        return $this->belongsTo(StoreOrder::class, 'order_id');
    }

    public function product(): BelongsTo
    {
        return $this->belongsTo(StoreProduct::class, 'store_product_id');
    }

    public function seller(): BelongsTo
    {
        return $this->belongsTo(Seller::class);
    }
}
