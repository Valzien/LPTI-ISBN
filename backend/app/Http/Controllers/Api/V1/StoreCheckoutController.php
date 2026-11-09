<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Concerns\ApiResponse;
use App\Http\Controllers\Concerns\ResolvesStoreCart;
use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\Store\CheckoutRequest;
use App\Http\Resources\StoreOrderResource;
use App\Services\Store\CheckoutService;
use Illuminate\Http\JsonResponse;

class StoreCheckoutController extends Controller
{
    use ApiResponse;
    use ResolvesStoreCart;

    public function __construct(private readonly CheckoutService $checkout) {}

    public function store(CheckoutRequest $request): JsonResponse
    {
        $cart = $this->resolveCart($request);

        if ($cart === null) {
            return $this->failResponse('Keranjang masih kosong.', 422);
        }

        $order = $this->checkout->create($cart, $request->validated(), $this->storeUser());

        $order->load(['items', 'payments', 'shipments', 'shippingZone', 'statusHistories']);

        return $this->createdResponse([
            'order' => new StoreOrderResource($order),
            'access_token' => $order->access_token,
        ], 'Pesanan berhasil dibuat. Selesaikan pembayaran sebelum batas waktu.');
    }
}
