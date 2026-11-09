<?php

namespace App\Services\Store;

use App\Enums\OrderStatus;
use App\Enums\UserRole;
use App\Models\StoreOrder;
use Illuminate\Support\Str;

/**
 * Nomor pesanan manusiawi: UP-YYYYMMDD-XXXX (docs/TOKO.md §5.5).
 */
class OrderNumberGenerator
{
    public function next(): string
    {
        do {
            $number = 'UP-'.now()->format('Ymd').'-'.str_pad(
                (string) random_int(0, 9999),
                4,
                '0',
                STR_PAD_LEFT,
            );
        } while (StoreOrder::where('order_number', $number)->exists());

        return $number;
    }

    /**
     * Token akses tamu (48 karakter acak, tidak dapat ditebak).
     */
    public function accessToken(): string
    {
        return Str::random(48);
    }

    /**
     * Peran pembeli untuk validasi transisi.
     */
    public function buyerRole(): UserRole
    {
        return UserRole::Applicant;
    }

    /**
     * Status awal pesanan baru.
     */
    public function initialStatus(): OrderStatus
    {
        return OrderStatus::PendingPayment;
    }
}
