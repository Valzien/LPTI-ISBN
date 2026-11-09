<?php

namespace App\Models;

use App\Enums\OrderStatus;
use Database\Factories\StoreOrderFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class StoreOrder extends Model
{
    /** @use HasFactory<StoreOrderFactory> */
    use HasFactory;

    /** @var array<int, string> */
    protected $fillable = [
        'order_number',
        'access_token',
        'user_id',
        'guest_name',
        'guest_email',
        'guest_phone',
        'shipping_name',
        'shipping_phone',
        'shipping_address',
        'shipping_city',
        'shipping_province',
        'shipping_postal_code',
        'shipping_zone_id',
        'subtotal',
        'shipping_cost',
        'discount_total',
        'total',
        'status',
        'notes',
        'cancel_reason',
        'expires_at',
        'paid_at',
        'shipped_at',
        'completed_at',
        'cancelled_at',
        'stock_restored_at',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'status' => OrderStatus::class,
            'subtotal' => 'integer',
            'shipping_cost' => 'integer',
            'discount_total' => 'integer',
            'total' => 'integer',
            'expires_at' => 'datetime',
            'paid_at' => 'datetime',
            'shipped_at' => 'datetime',
            'completed_at' => 'datetime',
            'cancelled_at' => 'datetime',
            'stock_restored_at' => 'datetime',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function items(): HasMany
    {
        return $this->hasMany(StoreOrderItem::class, 'order_id');
    }

    public function payments(): HasMany
    {
        return $this->hasMany(StorePayment::class, 'order_id')->latest();
    }

    public function shipments(): HasMany
    {
        return $this->hasMany(StoreShipment::class, 'order_id');
    }

    public function statusHistories(): HasMany
    {
        return $this->hasMany(StoreOrderStatusHistory::class, 'order_id')->orderBy('created_at');
    }

    public function shippingZone(): BelongsTo
    {
        return $this->belongsTo(StoreShippingZone::class, 'shipping_zone_id');
    }

    public function latestPayment(): ?StorePayment
    {
        return $this->payments->first();
    }
}
