<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Concerns\ApiResponse;
use App\Http\Controllers\Concerns\ResolvesStoreCart;
use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\Store\AddCartItemRequest;
use App\Http\Requests\Api\V1\Store\UpdateCartItemRequest;
use App\Http\Resources\StoreCartResource;
use App\Models\StoreCartItem;
use App\Models\StoreProduct;
use App\Services\Store\CartService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/**
 * Keranjang tamu & login. Tamu wajib mengirim header `X-Cart-Token`
 * (cookie httpOnly `store_cart_token` di frontend).
 */
class StoreCartController extends Controller
{
    use ApiResponse;
    use ResolvesStoreCart;

    public function __construct(private readonly CartService $carts) {}

    public function index(Request $request): JsonResponse
    {
        $cart = $this->resolveCart($request);

        return $this->successResponse(new StoreCartResource($this->carts->summary($cart)));
    }

    public function storeItem(AddCartItemRequest $request): JsonResponse
    {
        $cart = $this->resolveCart($request, true);

        if ($cart === null) {
            return $this->failResponse(
                'Sesi keranjang tidak ditemukan. Muat ulang halaman lalu coba lagi.',
                422,
            );
        }

        $product = StoreProduct::findOrFail((int) $request->validated('store_product_id'));

        $this->carts->addItem($cart, $product, (int) $request->validated('quantity'));

        return $this->createdResponse(
            new StoreCartResource($this->carts->summary($cart)),
            'Buku ditambahkan ke keranjang.',
        );
    }

    public function updateItem(UpdateCartItemRequest $request, StoreCartItem $item): JsonResponse
    {
        $cart = $this->resolveCart($request);

        abort_if($cart === null, 404);

        $this->carts->updateItem($cart, $item, (int) $request->validated('quantity'));

        return $this->successResponse(
            new StoreCartResource($this->carts->summary($cart)),
            'Jumlah buku diperbarui.',
        );
    }

    public function destroyItem(Request $request, StoreCartItem $item): JsonResponse
    {
        $cart = $this->resolveCart($request);

        abort_if($cart === null, 404);

        $this->carts->removeItem($cart, $item);

        return $this->successResponse(
            new StoreCartResource($this->carts->summary($cart)),
            'Buku dihapus dari keranjang.',
        );
    }

    public function clear(Request $request): JsonResponse
    {
        $cart = $this->resolveCart($request);

        if ($cart !== null) {
            $this->carts->clear($cart);
        }

        return $this->successResponse(
            new StoreCartResource($this->carts->summary($cart)),
            'Keranjang dikosongkan.',
        );
    }
}
