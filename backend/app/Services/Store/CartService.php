<?php

namespace App\Services\Store;

use App\Models\StoreCart;
use App\Models\StoreCartItem;
use App\Models\StoreProduct;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

/**
 * Keranjang tamu & pengguna login (docs/TOKO.md §5.4).
 *
 * Tamu memakai `guest_token` dari cookie httpOnly yang dikelola frontend;
 * saat pengguna login, isi keranjang tamu digabung ke keranjang akun.
 */
class CartService
{
    public function resolve(?User $user, ?string $guestToken, bool $createIfMissing = false): ?StoreCart
    {
        if ($user !== null) {
            $cart = StoreCart::firstOrCreate(
                ['user_id' => $user->id],
                ['expires_at' => now()->addDays(30)],
            );

            if ($guestToken !== null && $guestToken !== '') {
                $this->mergeGuestCart($cart, $guestToken);
            }

            return $cart;
        }

        if ($guestToken === null || $guestToken === '') {
            return null;
        }

        $cart = StoreCart::where('guest_token', $guestToken)->first();

        if ($cart === null && $createIfMissing) {
            $cart = StoreCart::create([
                'guest_token' => $guestToken,
                'expires_at' => now()->addDays(30),
            ]);
        }

        return $cart;
    }

    /**
     * Gabungkan keranjang tamu ke keranjang akun (dipanggil saat login).
     */
    public function mergeGuestCart(StoreCart $userCart, string $guestToken): void
    {
        $guestCart = StoreCart::query()
            ->where('guest_token', $guestToken)
            ->whereNull('user_id')
            ->first();

        if ($guestCart === null || $guestCart->id === $userCart->id) {
            return;
        }

        DB::transaction(function () use ($userCart, $guestCart): void {
            foreach ($guestCart->items()->with('product')->get() as $item) {
                $product = $item->product;

                if ($product === null || ! $product->is_active || $product->stock < 1) {
                    continue;
                }

                $existing = $userCart->items()
                    ->where('store_product_id', $product->id)
                    ->first();

                $quantity = min($product->stock, ($existing?->quantity ?? 0) + $item->quantity);

                if ($existing !== null) {
                    $existing->update(['quantity' => $quantity]);
                } else {
                    $userCart->items()->create([
                        'store_product_id' => $product->id,
                        'quantity' => $quantity,
                    ]);
                }
            }

            $guestCart->delete();
        });
    }

    public function addItem(StoreCart $cart, StoreProduct $product, int $quantity): StoreCartItem
    {
        if (! $product->is_active) {
            throw ValidationException::withMessages([
                'store_product_id' => 'Buku ini sedang tidak dijual.',
            ]);
        }

        if ($product->stock < 1) {
            throw ValidationException::withMessages([
                'store_product_id' => 'Stok buku ini sedang habis.',
            ]);
        }

        $item = $cart->items()->where('store_product_id', $product->id)->first();
        $requested = ($item?->quantity ?? 0) + $quantity;

        if ($requested > $product->stock) {
            throw ValidationException::withMessages([
                'quantity' => 'Stok tersisa '.$product->stock.' buku.',
            ]);
        }

        if ($item !== null) {
            $item->update(['quantity' => $requested]);

            return $item->fresh('product');
        }

        return $cart->items()->create([
            'store_product_id' => $product->id,
            'quantity' => $quantity,
        ])->load('product');
    }

    public function updateItem(StoreCart $cart, StoreCartItem $item, int $quantity): StoreCartItem
    {
        $this->ensureOwnedBy($cart, $item);

        $product = $item->product;

        if ($product !== null && $quantity > $product->stock) {
            throw ValidationException::withMessages([
                'quantity' => 'Stok tersisa '.$product->stock.' buku.',
            ]);
        }

        $item->update(['quantity' => $quantity]);

        return $item->fresh('product');
    }

    public function removeItem(StoreCart $cart, StoreCartItem $item): void
    {
        $this->ensureOwnedBy($cart, $item);

        $item->delete();
    }

    public function clear(StoreCart $cart): void
    {
        $cart->items()->delete();
    }

    /**
     * @return array{items: array<int, array<string, mixed>>, subtotal: int, count: int}
     */
    public function summary(?StoreCart $cart): array
    {
        if ($cart === null) {
            return ['items' => [], 'subtotal' => 0, 'count' => 0];
        }

        $items = $cart->items()->with('product.category')->orderBy('id')->get();

        $lines = [];
        $subtotal = 0;
        $count = 0;

        foreach ($items as $item) {
            $product = $item->product;

            if ($product === null) {
                continue;
            }

            $lineTotal = $product->price * $item->quantity;
            $subtotal += $lineTotal;
            $count += $item->quantity;

            $lines[] = [
                'id' => $item->id,
                'quantity' => $item->quantity,
                'subtotal' => $lineTotal,
                'product' => $product,
            ];
        }

        return ['items' => $lines, 'subtotal' => $subtotal, 'count' => $count];
    }

    private function ensureOwnedBy(StoreCart $cart, StoreCartItem $item): void
    {
        abort_unless($item->cart_id === $cart->id, 404);
    }
}
