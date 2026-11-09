<?php

namespace App\Models;

use Database\Factories\StoreShippingZoneFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class StoreShippingZone extends Model
{
    /** @use HasFactory<StoreShippingZoneFactory> */
    use HasFactory;

    /** @var array<int, string> */
    protected $fillable = ['name', 'cost', 'free_min_total', 'is_active', 'sort_order'];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'cost' => 'integer',
            'free_min_total' => 'integer',
            'is_active' => 'boolean',
            'sort_order' => 'integer',
        ];
    }
}
