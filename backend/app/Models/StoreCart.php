<?php

namespace App\Models;

use Database\Factories\StoreCartFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * Keranjang user login atau tamu (guest_token dari cookie httpOnly).
 */
class StoreCart extends Model
{
    /** @use HasFactory<StoreCartFactory> */
    use HasFactory;

    /** @var array<int, string> */
    protected $fillable = ['user_id', 'guest_token', 'expires_at'];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return ['expires_at' => 'datetime'];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function items(): HasMany
    {
        return $this->hasMany(StoreCartItem::class, 'cart_id');
    }
}
