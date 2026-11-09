<?php

namespace App\Http\Controllers\Concerns;

use App\Models\StoreOrder;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

/**
 * Akses pesanan: pemilik akun, admin, atau tamu yang membawa token akses.
 * Selain itu selalu 404 (anti-enumeration) — docs/TOKO.md §12.
 */
trait ResolvesStoreOrder
{
    protected function orderUser(): ?User
    {
        /** @var User|null $user */
        $user = Auth::guard('sanctum')->user();

        return $user;
    }

    protected function authorizeOrderAccess(StoreOrder $order, Request $request): void
    {
        $user = $this->orderUser();

        if ($user !== null) {
            if ($user->hasAdminPrivileges() || $order->user_id === $user->id) {
                return;
            }
        }

        $token = $request->query('token');

        if (! is_string($token) || $token === '') {
            $token = (string) $request->header('X-Order-Token');
        }

        if ($token !== '' && hash_equals($order->access_token, $token)) {
            return;
        }

        abort(404);
    }
}
