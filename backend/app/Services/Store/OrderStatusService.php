<?php

namespace App\Services\Store;

use App\Enums\OrderStatus;
use App\Enums\UserRole;
use App\Models\StoreOrder;
use App\Models\User;
use App\Notifications\StoreOrderStatusChanged;
use App\Services\AuditLogger;
use Illuminate\Support\Facades\DB;

/**
 * Satu-satunya jalur perubahan status pesanan (pola SubmissionStatusService).
 *
 * Tanggung jawab: validasi transisi, stok kembali tepat sekali, riwayat,
 * audit log, dan notifikasi in-app (docs/TOKO.md §6).
 */
class OrderStatusService
{
    /**
     * Transisi yang dilakukan pengguna/admin dengan validasi peran.
     *
     * @return bool true bila diterapkan; false bila tidak diizinkan
     */
    public function transition(StoreOrder $order, OrderStatus $target, User $actor, ?string $note = null): bool
    {
        if (! $order->status->canTransitionTo($target, $actor->role)) {
            return false;
        }

        return $this->apply($order, $target, $actor, $note);
    }

    /**
     * Transisi internal (kedaluwarsa, unggah bukti oleh tamu, verifikasi
     * pembayaran oleh sistem) — tanpa cek peran karena bukan aksi UI admin.
     */
    public function transitionInternal(StoreOrder $order, OrderStatus $target, ?string $note = null): bool
    {
        if (! in_array($target, [OrderStatus::Expired, OrderStatus::AwaitingConfirmation, OrderStatus::Paid, OrderStatus::PendingPayment, OrderStatus::Completed, OrderStatus::Cancelled], true)) {
            return false;
        }

        return $this->apply($order, $target, null, $note);
    }

    public function recordInitial(StoreOrder $order, ?User $actor): void
    {
        $this->writeHistory($order, null, OrderStatus::PendingPayment, $actor, null);
    }

    /**
     * Batalkan pesanan yang melewati batas pembayaran (malas / saat dibaca).
     */
    public function expireIfNeeded(StoreOrder $order): StoreOrder
    {
        if (
            $order->status === OrderStatus::PendingPayment
            && $order->expires_at !== null
            && $order->expires_at->isPast()
        ) {
            $this->transitionInternal($order, OrderStatus::Expired, 'Melewati batas pembayaran.');
            $order->refresh();
        }

        return $order;
    }

    private function apply(StoreOrder $order, OrderStatus $target, ?User $actor, ?string $note): bool
    {
        return DB::transaction(function () use ($order, $target, $actor, $note): bool {
            $previous = $order->status;

            if ($previous === $target) {
                return false;
            }

            if ($target->restoresStock()) {
                $this->restoreStock($order);
            }

            $order->status = $target;

            if ($target === OrderStatus::Paid) {
                $order->paid_at = now();
            }

            if ($target === OrderStatus::Shipped) {
                $order->shipped_at = now();
            }

            if ($target === OrderStatus::Completed) {
                $order->completed_at = now();
            }

            if ($target === OrderStatus::Cancelled) {
                $order->cancelled_at = now();
                $order->cancel_reason = $note;
            }

            $order->save();

            $this->writeHistory($order, $previous, $target, $actor, $note);

            AuditLogger::log($actor, 'store.order.status_changed', $order, [
                'previous_status' => $previous->value,
                'new_status' => $target->value,
            ]);

            $this->notify($order, $target, $note);

            return true;
        });
    }

    /**
     * Kembalikan stok tepat sekali per pesanan.
     */
    private function restoreStock(StoreOrder $order): void
    {
        if ($order->stock_restored_at !== null) {
            return;
        }

        $order->loadMissing('items');

        foreach ($order->items as $item) {
            if ($item->store_product_id === null) {
                continue;
            }

            $item->product?->increment('stock', $item->quantity);
        }

        $order->stock_restored_at = now();
    }

    private function writeHistory(
        StoreOrder $order,
        ?OrderStatus $previous,
        OrderStatus $new,
        ?User $actor,
        ?string $note,
    ): void {
        $order->statusHistories()->create([
            'from_status' => $previous?->value,
            'to_status' => $new->value,
            'actor_id' => $actor?->id,
            'note' => $note,
        ]);
    }

    private function notify(StoreOrder $order, OrderStatus $target, ?string $note): void
    {
        if ($target === OrderStatus::AwaitingConfirmation) {
            User::query()
                ->whereIn('role', [UserRole::Admin->value, UserRole::SuperAdmin->value])
                ->get()
                ->each(fn (User $admin) => $admin->notify(
                    new StoreOrderStatusChanged($order, $target, $note),
                ));

            return;
        }

        $order->user?->notify(new StoreOrderStatusChanged($order, $target, $note));
    }
}
