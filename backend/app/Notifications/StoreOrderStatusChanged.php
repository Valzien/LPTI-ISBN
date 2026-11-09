<?php

namespace App\Notifications;

use App\Enums\OrderStatus;
use App\Models\StoreOrder;
use Illuminate\Notifications\Notification;

/**
 * Notifikasi in-app untuk perubahan status pesanan toko.
 * Tamu (tanpa akun) memantau status lewat halaman pesanan bertoken.
 */
class StoreOrderStatusChanged extends Notification
{
    public function __construct(
        public readonly StoreOrder $order,
        public readonly OrderStatus $newStatus,
        public readonly ?string $note = null,
    ) {}

    /**
     * @return array<int, string>
     */
    public function via(object $notifiable): array
    {
        return ['database'];
    }

    /**
     * @return array<string, mixed>
     */
    public function toDatabase(object $notifiable): array
    {
        [$title, $message] = $this->tulisPesan();

        return [
            'title' => $title,
            'message' => $message,
            'order_id' => $this->order->id,
            'order_number' => $this->order->order_number,
            'status' => $this->newStatus->value,
            'status_label' => $this->newStatus->label(),
            'total' => $this->order->total,
        ];
    }

    /**
     * @return array{0: string, 1: string}
     */
    private function tulisPesan(): array
    {
        $nomor = $this->order->order_number;

        return match ($this->newStatus) {
            OrderStatus::PendingPayment => [
                'Menunggu pembayaran',
                'Pesanan '.$nomor.' menunggu pembayaran. Selesaikan sebelum batas waktu.',
            ],
            OrderStatus::AwaitingConfirmation => [
                'Bukti pembayaran diterima',
                'Bukti pembayaran pesanan '.$nomor.' sudah diterima dan menunggu verifikasi admin.',
            ],
            OrderStatus::Paid => [
                'Pembayaran terverifikasi',
                'Pembayaran pesanan '.$nomor.' telah diverifikasi. Pesanan akan segera diproses.',
            ],
            OrderStatus::Processing => [
                'Pesanan sedang dikemas',
                'Pesanan '.$nomor.' sedang disiapkan oleh Unpam Press.',
            ],
            OrderStatus::Shipped => [
                'Pesanan dikirim',
                'Pesanan '.$nomor.' telah dikirim.'.($this->note !== null ? ' '.$this->note : ''),
            ],
            OrderStatus::Completed => [
                'Pesanan selesai',
                'Pesanan '.$nomor.' telah selesai. Terima kasih telah membeli buku Unpam Press.',
            ],
            OrderStatus::Cancelled => [
                'Pesanan dibatalkan',
                'Pesanan '.$nomor.' dibatalkan.'.($this->note !== null ? ' Alasan: '.$this->note : ''),
            ],
            OrderStatus::Expired => [
                'Pesanan kedaluwarsa',
                'Pesanan '.$nomor.' kedaluwarsa karena melewati batas pembayaran.',
            ],
        };
    }
}
