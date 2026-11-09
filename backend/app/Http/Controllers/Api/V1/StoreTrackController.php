<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Concerns\ApiResponse;
use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\Store\TrackOrderRequest;
use App\Models\StoreOrder;
use Illuminate\Http\JsonResponse;

/**
 * Lacak pesanan untuk tamu: nomor pesanan + email/HP yang dipakai saat
 * memesan. Jawaban selalu generik bila tidak cocok (anti-enumeration).
 */
class StoreTrackController extends Controller
{
    use ApiResponse;

    public function store(TrackOrderRequest $request): JsonResponse
    {
        $orderNumber = (string) $request->validated('order_number');
        $contact = trim((string) $request->validated('contact'));

        $order = StoreOrder::query()
            ->where('order_number', $orderNumber)
            ->first();

        $cocok = $order !== null && $this->contactMatches($order, $contact);

        if (! $cocok) {
            return $this->failResponse(
                'Pesanan tidak ditemukan. Periksa kembali nomor pesanan dan email/nomor HP.',
                404,
            );
        }

        return $this->successResponse([
            'order_number' => $order->order_number,
            'access_token' => $order->access_token,
        ], 'Pesanan ditemukan.');
    }

    private function contactMatches(StoreOrder $order, string $contact): bool
    {
        $normalized = strtolower($contact);

        if (strtolower($order->guest_email) === $normalized) {
            return true;
        }

        $digits = preg_replace('/\D+/', '', $contact) ?? '';

        if ($digits === '') {
            return false;
        }

        $phone = preg_replace('/\D+/', '', $order->guest_phone) ?? '';

        if ($phone === '' || $digits !== $phone) {
            return false;
        }

        return true;
    }
}
