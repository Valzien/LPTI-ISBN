<?php

namespace App\Console\Commands;

use App\Enums\OrderStatus;
use App\Models\StoreOrder;
use App\Services\Store\OrderStatusService;
use Illuminate\Console\Command;

/**
 * Tandai pesanan yang melewati batas pembayaran sebagai kedaluwarsa dan
 * kembalikan stoknya. Dijalankan manual/cron: `php artisan store:expire-orders`.
 * Pembacaan halaman pesanan juga memicu pengecekan malas (expireIfNeeded).
 */
class ExpireStoreOrders extends Command
{
    protected $signature = 'store:expire-orders';

    protected $description = 'Kedaluwarsakan pesanan toko yang melewati batas pembayaran';

    public function handle(OrderStatusService $statuses): int
    {
        $expired = 0;

        StoreOrder::query()
            ->where('status', OrderStatus::PendingPayment->value)
            ->whereNotNull('expires_at')
            ->where('expires_at', '<=', now())
            ->orderBy('id')
            ->chunkById(100, function ($orders) use ($statuses, &$expired): void {
                foreach ($orders as $order) {
                    if ($statuses->transitionInternal($order, OrderStatus::Expired, 'Melewati batas pembayaran.')) {
                        $expired++;
                    }
                }
            });

        $this->info("Pesanan kedaluwarsa diproses: {$expired}");

        return self::SUCCESS;
    }
}
