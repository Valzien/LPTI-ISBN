<?php

namespace App\Services\Store;

use App\Enums\OrderStatus;
use App\Enums\UserRole;
use App\Models\StoreCart;
use App\Models\StoreOrder;
use App\Models\StoreProduct;
use App\Models\StoreShippingZone;
use App\Models\User;
use App\Notifications\StoreOrderStatusChanged;
use App\Services\AuditLogger;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

/**
 * Membuat pesanan dari keranjang dalam satu transaksi:
 * validasi stok dengan lock, hitung total di server, kurangi stok
 * (reservasi), simpan snapshot item, lalu kosongkan keranjang.
 */
class CheckoutService
{
    public function __construct(
        private readonly OrderNumberGenerator $numbers,
        private readonly OrderStatusService $statuses,
    ) {}

    /**
     * @param  array<string, mixed>  $data  data checkout yang sudah divalidasi
     */
    public function create(StoreCart $cart, array $data, ?User $user): StoreOrder
    {
        return DB::transaction(function () use ($cart, $data, $user): StoreOrder {
            $cartItems = $cart->items()->orderBy('id')->get();

            if ($cartItems->isEmpty()) {
                throw ValidationException::withMessages([
                    'cart' => 'Keranjang masih kosong.',
                ]);
            }

            $zone = StoreShippingZone::query()
                ->where('is_active', true)
                ->find($data['shipping_zone_id']);

            if ($zone === null) {
                throw ValidationException::withMessages([
                    'shipping_zone_id' => 'Zona pengiriman tidak valid.',
                ]);
            }

            $products = StoreProduct::query()
                ->whereIn('id', $cartItems->pluck('store_product_id'))
                ->lockForUpdate()
                ->get()
                ->keyBy('id');

            $subtotal = 0;
            $lines = [];

            foreach ($cartItems as $cartItem) {
                $product = $products->get($cartItem->store_product_id);

                if ($product === null || ! $product->is_active) {
                    throw ValidationException::withMessages([
                        'cart' => 'Salah satu buku sudah tidak dijual. Perbarui keranjang.',
                    ]);
                }

                if ($product->stock < $cartItem->quantity) {
                    throw ValidationException::withMessages([
                        'cart' => 'Stok "'.$product->title.'" tersisa '.$product->stock.' buku.',
                    ]);
                }

                $lineTotal = $product->price * $cartItem->quantity;
                $subtotal += $lineTotal;

                $lines[] = [
                    'product' => $product,
                    'quantity' => $cartItem->quantity,
                    'subtotal' => $lineTotal,
                ];
            }

            $shippingCost = $zone->free_min_total !== null && $subtotal >= $zone->free_min_total
                ? 0
                : $zone->cost;

            $order = StoreOrder::create([
                'order_number' => $this->numbers->next(),
                'access_token' => $this->numbers->accessToken(),
                'user_id' => $user?->id,
                'guest_name' => $data['contact_name'],
                'guest_email' => $data['contact_email'],
                'guest_phone' => $data['contact_phone'],
                'shipping_name' => $data['shipping_name'],
                'shipping_phone' => $data['shipping_phone'],
                'shipping_address' => $data['shipping_address'],
                'shipping_city' => $data['shipping_city'],
                'shipping_province' => $data['shipping_province'],
                'shipping_postal_code' => $data['shipping_postal_code'] ?? null,
                'shipping_zone_id' => $zone->id,
                'subtotal' => $subtotal,
                'shipping_cost' => $shippingCost,
                'discount_total' => 0,
                'total' => $subtotal + $shippingCost,
                'status' => OrderStatus::PendingPayment,
                'notes' => $data['notes'] ?? null,
                'expires_at' => now()->addHours((int) config('store.order.expiry_hours', 24)),
            ]);

            foreach ($lines as $line) {
                $product = $line['product'];

                $order->items()->create([
                    'store_product_id' => $product->id,
                    'seller_id' => $product->seller_id,
                    'title_snapshot' => $product->title,
                    'author_snapshot' => $product->author,
                    'isbn_snapshot' => $product->isbn,
                    'price' => $product->price,
                    'quantity' => $line['quantity'],
                    'weight_grams' => $product->weight_grams,
                    'subtotal' => $line['subtotal'],
                ]);

                $product->decrement('stock', $line['quantity']);
            }

            $this->statuses->recordInitial($order, $user);

            AuditLogger::log($user, 'store.order.created', $order, [
                'order_number' => $order->order_number,
                'total' => $order->total,
                'items' => count($lines),
            ]);

            User::query()
                ->whereIn('role', [UserRole::Admin->value, UserRole::SuperAdmin->value])
                ->get()
                ->each(fn (User $admin) => $admin->notify(
                    new StoreOrderStatusChanged($order, OrderStatus::PendingPayment),
                ));

            $cart->items()->delete();

            return $order->load(['items', 'payments', 'shipments', 'shippingZone']);
        });
    }
}
