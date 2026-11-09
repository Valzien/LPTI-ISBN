<?php

namespace App\Http\Controllers\Api\V1;

use App\Enums\OrderStatus;
use App\Enums\PaymentStatus;
use App\Http\Controllers\Concerns\ApiResponse;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\Store\CancelOrderRequest;
use App\Http\Requests\Admin\Store\RejectPaymentRequest;
use App\Http\Requests\Admin\Store\ShipOrderRequest;
use App\Http\Resources\StoreOrderResource;
use App\Models\StoreOrder;
use App\Services\Store\OrderStatusService;
use App\Services\Store\PaymentService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/**
 * Pesanan dari sisi admin: verifikasi pembayaran, proses, kirim, selesai,
 * dan pembatalan (docs/TOKO.md §10).
 */
class AdminStoreOrderController extends Controller
{
    use ApiResponse;

    public function __construct(
        private readonly OrderStatusService $statuses,
        private readonly PaymentService $payments,
    ) {}

    public function index(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'q' => ['nullable', 'string', 'max:100'],
            'status' => ['nullable', 'string', 'max:40'],
            'from' => ['nullable', 'date'],
            'to' => ['nullable', 'date'],
            'per_page' => ['nullable', 'integer', 'min:1', 'max:50'],
        ]);

        $orders = StoreOrder::query()
            ->with(['items', 'payments', 'shipments'])
            ->when($validated['q'] ?? null, function ($query, string $keyword): void {
                $like = '%'.$keyword.'%';
                $query->where(function ($inner) use ($like): void {
                    $inner->where('order_number', 'like', $like)
                        ->orWhere('guest_name', 'like', $like)
                        ->orWhere('guest_email', 'like', $like)
                        ->orWhere('guest_phone', 'like', $like);
                });
            })
            ->when($validated['status'] ?? null, function ($query, string $status): void {
                $statuses = array_filter(explode(',', $status));
                $query->whereIn('status', $statuses);
            })
            ->when($validated['from'] ?? null, fn ($query, string $from) => $query->whereDate('created_at', '>=', $from))
            ->when($validated['to'] ?? null, fn ($query, string $to) => $query->whereDate('created_at', '<=', $to))
            ->orderByDesc('created_at')
            ->paginate($validated['per_page'] ?? 15)
            ->withQueryString();

        return $this->successResponse(
            StoreOrderResource::collection($orders->getCollection()),
            null,
            200,
            [
                'current_page' => $orders->currentPage(),
                'last_page' => $orders->lastPage(),
                'per_page' => $orders->perPage(),
                'total' => $orders->total(),
            ],
        );
    }

    public function show(StoreOrder $order): JsonResponse
    {
        $order->load(['items', 'payments', 'shipments', 'shippingZone', 'statusHistories']);

        return $this->successResponse(new StoreOrderResource($order));
    }

    public function verifyPayment(Request $request, StoreOrder $order): JsonResponse
    {
        $payment = $order->payments()->first();

        if ($payment === null || $payment->status !== PaymentStatus::AwaitingVerification) {
            return $this->failResponse('Tidak ada bukti pembayaran yang menunggu verifikasi.', 409);
        }

        $this->payments->verify($payment, $request->user());

        return $this->successResponse(
            new StoreOrderResource($this->reload($order)),
            'Pembayaran diverifikasi. Status pesanan menjadi Dibayar.',
        );
    }

    public function rejectPayment(RejectPaymentRequest $request, StoreOrder $order): JsonResponse
    {
        $payment = $order->payments()->first();

        if ($payment === null) {
            return $this->failResponse('Pesanan ini belum memiliki bukti pembayaran.', 409);
        }

        $this->payments->reject($payment, $request->user(), (string) $request->validated('reason'));

        return $this->successResponse(
            new StoreOrderResource($this->reload($order)),
            'Bukti pembayaran ditolak. Pembeli dapat mengunggah ulang.',
        );
    }

    public function process(Request $request, StoreOrder $order): JsonResponse
    {
        if (! $this->statuses->transition($order, OrderStatus::Processing, $request->user(), 'Pesanan mulai diproses.')) {
            return $this->failResponse('Pesanan tidak dapat diproses pada status ini.', 409);
        }

        return $this->successResponse(
            new StoreOrderResource($this->reload($order)),
            'Pesanan masuk antrean pengemasan.',
        );
    }

    public function ship(ShipOrderRequest $request, StoreOrder $order): JsonResponse
    {
        if ($order->status !== OrderStatus::Processing) {
            return $this->failResponse('Hanya pesanan berstatus Diproses yang dapat dikirim.', 409);
        }

        $data = $request->validated();

        $order->shipments()->create([
            'courier' => $data['courier'],
            'service' => $data['service'] ?? null,
            'tracking_number' => $data['tracking_number'],
            'shipped_at' => now(),
            'note' => $data['note'] ?? null,
        ]);

        $note = 'Dikirim via '.$data['courier'].' — resi '.$data['tracking_number'].'.';

        if (! $this->statuses->transition($order, OrderStatus::Shipped, $request->user(), $note)) {
            return $this->failResponse('Status pesanan tidak dapat diubah menjadi Dikirim.', 409);
        }

        return $this->successResponse(
            new StoreOrderResource($this->reload($order)),
            'Pesanan ditandai dikirim beserta nomor resi.',
        );
    }

    public function complete(Request $request, StoreOrder $order): JsonResponse
    {
        if (! $this->statuses->transition($order, OrderStatus::Completed, $request->user(), 'Pesanan diterima pembeli.')) {
            return $this->failResponse('Pesanan belum dapat diselesaikan.', 409);
        }

        return $this->successResponse(
            new StoreOrderResource($this->reload($order)),
            'Pesanan ditandai selesai.',
        );
    }

    public function cancel(CancelOrderRequest $request, StoreOrder $order): JsonResponse
    {
        $reason = (string) $request->validated('reason');

        if (! $this->statuses->transition($order, OrderStatus::Cancelled, $request->user(), $reason)) {
            return $this->failResponse('Pesanan tidak dapat dibatalkan pada status ini.', 409);
        }

        return $this->successResponse(
            new StoreOrderResource($this->reload($order)),
            'Pesanan dibatalkan dan stok dikembalikan.',
        );
    }

    private function reload(StoreOrder $order): StoreOrder
    {
        return $order->fresh(['items', 'payments', 'shipments', 'shippingZone', 'statusHistories']);
    }
}
