<?php

namespace App\Http\Controllers\Api\V1;

use App\Enums\OrderStatus;
use App\Http\Controllers\Concerns\ApiResponse;
use App\Http\Controllers\Concerns\ResolvesStoreOrder;
use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\Store\PaymentProofRequest;
use App\Http\Resources\StoreOrderResource;
use App\Models\StoreOrder;
use App\Models\StorePayment;
use App\Services\Store\OrderStatusService;
use App\Services\Store\PaymentService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\StreamedResponse;

/**
 * Pesanan dari sisi pembeli (termasuk tamu dengan token akses).
 */
class StoreOrderController extends Controller
{
    use ApiResponse;
    use ResolvesStoreOrder;

    public function __construct(
        private readonly OrderStatusService $statuses,
        private readonly PaymentService $payments,
    ) {}

    public function index(Request $request): JsonResponse
    {
        $orders = $request->user()
            ->orders()
            ->with(['items', 'payments', 'shipments'])
            ->orderByDesc('created_at')
            ->paginate(10);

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

    public function show(Request $request, string $orderNumber): JsonResponse
    {
        $order = $this->findOrder($orderNumber);

        $this->authorizeOrderAccess($order, $request);
        $this->statuses->expireIfNeeded($order);

        $order->load(['items', 'payments', 'shipments', 'shippingZone', 'statusHistories']);

        return $this->successResponse(new StoreOrderResource($order));
    }

    public function cancel(Request $request, string $orderNumber): JsonResponse
    {
        $validated = $request->validate([
            'reason' => ['nullable', 'string', 'max:500'],
        ]);

        $order = $this->findOrder($orderNumber);

        $this->authorizeOrderAccess($order, $request);

        if (! in_array($order->status, [OrderStatus::PendingPayment, OrderStatus::AwaitingConfirmation], true)) {
            return $this->failResponse('Pesanan tidak dapat dibatalkan pada status ini.', 409);
        }

        if ($order->status === OrderStatus::PendingPayment && $order->expires_at?->isPast()) {
            $this->statuses->transitionInternal($order, OrderStatus::Expired, 'Melewati batas pembayaran.');

            return $this->failResponse('Pesanan sudah kedaluwarsa.', 409);
        }

        if (! $this->statuses->transitionInternal($order, OrderStatus::Cancelled, $validated['reason'] ?? 'Dibatalkan oleh pembeli.')) {
            return $this->failResponse('Pesanan tidak dapat dibatalkan pada status ini.', 409);
        }

        $order->refresh()->load(['items', 'payments', 'shipments', 'shippingZone', 'statusHistories']);

        return $this->successResponse(new StoreOrderResource($order), 'Pesanan dibatalkan.');
    }

    public function complete(Request $request, string $orderNumber): JsonResponse
    {
        $order = $this->findOrder($orderNumber);

        $this->authorizeOrderAccess($order, $request);

        if ($order->status !== OrderStatus::Shipped) {
            return $this->failResponse('Pesanan belum dapat diselesaikan.', 409);
        }

        if (! $this->statuses->transitionInternal($order, OrderStatus::Completed, 'Dikonfirmasi diterima oleh pembeli.')) {
            return $this->failResponse('Pesanan belum dapat diselesaikan.', 409);
        }

        $order->refresh()->load(['items', 'payments', 'shipments', 'shippingZone', 'statusHistories']);

        return $this->successResponse(new StoreOrderResource($order), 'Terima kasih, pesanan ditandai selesai.');
    }

    public function uploadProof(PaymentProofRequest $request, string $orderNumber): JsonResponse
    {
        $order = $this->findOrder($orderNumber);

        $this->authorizeOrderAccess($order, $request);

        if ($order->status === OrderStatus::PendingPayment) {
            $this->statuses->expireIfNeeded($order);
        }

        $this->payments->submitProof($order, $request->file('proof'), $this->orderUser());

        $order->refresh()->load(['items', 'payments', 'shipments', 'shippingZone', 'statusHistories']);

        return $this->successResponse(
            new StoreOrderResource($order),
            'Bukti pembayaran terkirim. Menunggu verifikasi admin.',
        );
    }

    public function downloadProof(Request $request, StorePayment $payment): StreamedResponse
    {
        $this->authorizeOrderAccess($payment->order, $request);

        abort_if($payment->proof_path === null, 404);

        $disk = (string) config('store.proof.disk', 'local');

        abort_unless(Storage::disk($disk)->exists($payment->proof_path), 404);

        return Storage::disk($disk)->download(
            $payment->proof_path,
            'bukti-'.$payment->order->order_number.'.'.pathinfo($payment->proof_path, PATHINFO_EXTENSION),
        );
    }

    private function findOrder(string $orderNumber): StoreOrder
    {
        return StoreOrder::where('order_number', $orderNumber)->firstOrFail();
    }
}
