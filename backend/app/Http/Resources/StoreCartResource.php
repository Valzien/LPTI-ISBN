<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * Ringkasan keranjang: item + subtotal, dihitung di server.
 */
class StoreCartResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        /** @var array{items: array<int, array<string, mixed>>, subtotal: int, count: int} $summary */
        $summary = $this->resource;

        return [
            'items' => array_map(fn (array $line): array => [
                'id' => $line['id'],
                'quantity' => $line['quantity'],
                'subtotal' => $line['subtotal'],
                'product' => new StoreProductResource($line['product']),
            ], $summary['items']),
            'subtotal' => $summary['subtotal'],
            'count' => $summary['count'],
        ];
    }
}
