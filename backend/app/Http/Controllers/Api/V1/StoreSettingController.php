<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Concerns\ApiResponse;
use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;

/**
 * Informasi publik toko: rekening tujuan transfer, kontak, dan batas bayar.
 * Nilainya berasal dari config (environment), bukan hardcode.
 */
class StoreSettingController extends Controller
{
    use ApiResponse;

    public function show(): JsonResponse
    {
        return $this->successResponse([
            'bank' => config('store.bank'),
            'contact' => config('store.contact'),
            'order_expiry_hours' => (int) config('store.order.expiry_hours', 24),
            'payment_driver' => config('store.payment_driver', 'manual'),
        ]);
    }
}
