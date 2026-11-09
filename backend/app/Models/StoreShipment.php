<?php

namespace App\Models;

use Database\Factories\StoreShipmentFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class StoreShipment extends Model
{
    /** @use HasFactory<StoreShipmentFactory> */
    use HasFactory;

    /** @var array<int, string> */
    protected $fillable = [
        'order_id',
        'courier',
        'service',
        'tracking_number',
        'shipped_at',
        'delivered_at',
        'note',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'shipped_at' => 'datetime',
            'delivered_at' => 'datetime',
        ];
    }

    public function order(): BelongsTo
    {
        return $this->belongsTo(StoreOrder::class, 'order_id');
    }
}
