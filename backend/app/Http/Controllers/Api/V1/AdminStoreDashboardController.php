<?php

namespace App\Http\Controllers\Api\V1;

use App\Enums\OrderStatus;
use App\Http\Controllers\Concerns\ApiResponse;
use App\Http\Controllers\Controller;
use App\Http\Resources\StoreOrderResource;
use App\Http\Resources\StoreProductResource;
use App\Models\StoreOrder;
use App\Models\StoreProduct;
use Illuminate\Http\JsonResponse;

/**
 * Ringkasan singkat untuk dasbor admin toko.
 */
class AdminStoreDashboardController extends Controller
{
    use ApiResponse;

    public function index(): JsonResponse
    {
        $today = now()->toDateString();

        $counts = StoreOrder::query()
            ->get(['status'])
            ->groupBy(fn (StoreOrder $order): string => $order->status->value)
            ->map(fn ($group): int => $group->count());

        $todayRevenue = (int) StoreOrder::query()
            ->whereIn('status', [
                OrderStatus::Paid->value,
                OrderStatus::Processing->value,
                OrderStatus::Shipped->value,
                OrderStatus::Completed->value,
            ])
            ->whereDate('created_at', $today)
            ->sum('total');

        $lowStock = StoreProduct::query()
            ->where('is_active', true)
            ->where('stock', '<=', 5)
            ->orderBy('stock')
            ->limit(5)
            ->get();

        $latestOrders = StoreOrder::query()
            ->with(['items', 'payments', 'shipments'])
            ->orderByDesc('created_at')
            ->limit(5)
            ->get();

        return $this->successResponse([
            'counts' => [
                'pending_payment' => $counts->get(OrderStatus::PendingPayment->value, 0),
                'awaiting_confirmation' => $counts->get(OrderStatus::AwaitingConfirmation->value, 0),
                'paid' => $counts->get(OrderStatus::Paid->value, 0),
                'processing' => $counts->get(OrderStatus::Processing->value, 0),
                'shipped' => $counts->get(OrderStatus::Shipped->value, 0),
                'completed' => $counts->get(OrderStatus::Completed->value, 0),
                'cancelled' => $counts->get(OrderStatus::Cancelled->value, 0),
                'expired' => $counts->get(OrderStatus::Expired->value, 0),
            ],
            'today_revenue' => $todayRevenue,
            'low_stock' => StoreProductResource::collection($lowStock),
            'latest_orders' => StoreOrderResource::collection($latestOrders),
        ]);
    }
}
