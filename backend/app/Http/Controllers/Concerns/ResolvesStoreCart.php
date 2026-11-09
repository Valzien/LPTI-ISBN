<?php

namespace App\Http\Controllers\Concerns;

use App\Models\StoreCart;
use App\Models\User;
use App\Services\Store\CartService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

/**
 * Resolusi keranjang untuk endpoint yang boleh diakses tamu maupun pengguna
 * login. Token keranjang tamu dikirim frontend lewat header `X-Cart-Token`
 * (disimpan di cookie httpOnly).
 */
trait ResolvesStoreCart
{
    protected function storeUser(): ?User
    {
        /** @var User|null $user */
        $user = Auth::guard('sanctum')->user();

        return $user;
    }

    protected function cartToken(Request $request): ?string
    {
        $token = $request->header('X-Cart-Token');

        if (! is_string($token) || $token === '' || strlen($token) > 64) {
            return null;
        }

        return $token;
    }

    protected function resolveCart(Request $request, bool $createIfMissing = false): ?StoreCart
    {
        return app(CartService::class)
            ->resolve($this->storeUser(), $this->cartToken($request), $createIfMissing);
    }
}
