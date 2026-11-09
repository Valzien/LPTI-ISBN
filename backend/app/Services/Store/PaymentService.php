<?php

namespace App\Services\Store;

use App\Enums\OrderStatus;
use App\Enums\PaymentMethod;
use App\Enums\PaymentStatus;
use App\Models\StoreOrder;
use App\Models\StorePayment;
use App\Models\User;
use App\Services\AuditLogger;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

/**
 * Pembayaran transfer manual: unggah bukti → verifikasi/tolak admin.
 * Struktur tabel & method ini disiapkan agar payment gateway dapat
 * ditambahkan tanpa mengubah alur pesanan (docs/TOKO.md §7.3).
 */
class PaymentService
{
    public function __construct(private readonly OrderStatusService $statuses) {}

    public function submitProof(StoreOrder $order, UploadedFile $file, ?User $actor): StorePayment
    {
        abort_unless(
            in_array($order->status, [OrderStatus::PendingPayment, OrderStatus::AwaitingConfirmation], true),
            409,
            'Bukti pembayaran tidak dapat diunggah pada status pesanan saat ini.',
        );

        abort_if(
            $order->status === OrderStatus::PendingPayment
                && $order->expires_at !== null
                && $order->expires_at->isPast(),
            409,
            'Batas waktu pembayaran sudah lewat.',
        );

        $disk = (string) config('store.proof.disk', 'local');
        $path = $file->store('store/payment-proofs', $disk);

        $payment = DB::transaction(function () use ($order, $path): StorePayment {
            $payment = $order->payments()
                ->where('method', PaymentMethod::ManualTransfer->value)
                ->whereIn('status', [
                    PaymentStatus::Pending->value,
                    PaymentStatus::Rejected->value,
                    PaymentStatus::AwaitingVerification->value,
                ])
                ->first();

            if ($payment !== null && $payment->proof_path !== null) {
                Storage::disk((string) config('store.proof.disk', 'local'))->delete($payment->proof_path);
            }

            if ($payment === null) {
                $payment = new StorePayment([
                    'order_id' => $order->id,
                    'method' => PaymentMethod::ManualTransfer,
                    'amount' => $order->total,
                ]);
            }

            $payment->fill([
                'status' => PaymentStatus::AwaitingVerification,
                'proof_path' => $path,
                'rejection_reason' => null,
            ]);
            $payment->verified_by = null;
            $payment->verified_at = null;
            $payment->save();

            return $payment;
        });

        if ($order->status === OrderStatus::PendingPayment) {
            $this->statuses->transitionInternal($order, OrderStatus::AwaitingConfirmation, 'Bukti pembayaran diunggah.');
        }

        AuditLogger::log($actor, 'store.payment.proof_uploaded', $payment, [
            'order_number' => $order->order_number,
            'amount' => $payment->amount,
        ]);

        return $payment->fresh();
    }

    public function verify(StorePayment $payment, User $admin): StorePayment
    {
        abort_unless(
            $payment->status === PaymentStatus::AwaitingVerification,
            409,
            'Pembayaran ini tidak sedang menunggu verifikasi.',
        );

        $payment = DB::transaction(function () use ($payment, $admin): StorePayment {
            $payment->update([
                'status' => PaymentStatus::Verified,
                'verified_by' => $admin->id,
                'verified_at' => now(),
                'paid_at' => now(),
                'rejection_reason' => null,
            ]);

            return $payment->fresh();
        });

        $order = $payment->order;

        if ($order->status === OrderStatus::AwaitingConfirmation) {
            $this->statuses->transition($order, OrderStatus::Paid, $admin, 'Pembayaran diverifikasi.');
        }

        AuditLogger::log($admin, 'store.payment.verified', $payment, [
            'order_number' => $order->order_number,
            'amount' => $payment->amount,
        ]);

        return $payment;
    }

    public function reject(StorePayment $payment, User $admin, string $reason): StorePayment
    {
        abort_unless(
            $payment->status === PaymentStatus::AwaitingVerification,
            409,
            'Pembayaran ini tidak sedang menunggu verifikasi.',
        );

        $payment->update([
            'status' => PaymentStatus::Rejected,
            'verified_by' => $admin->id,
            'verified_at' => now(),
            'rejection_reason' => $reason,
        ]);

        $order = $payment->order;

        if ($order->status === OrderStatus::AwaitingConfirmation) {
            $this->statuses->transition($order, OrderStatus::PendingPayment, $admin, 'Bukti pembayaran ditolak: '.$reason);
        }

        AuditLogger::log($admin, 'store.payment.rejected', $payment, [
            'order_number' => $order->order_number,
            'reason' => $reason,
        ]);

        return $payment->fresh();
    }

    public function latestFor(StoreOrder $order): ?StorePayment
    {
        return $order->payments()->first();
    }
}
