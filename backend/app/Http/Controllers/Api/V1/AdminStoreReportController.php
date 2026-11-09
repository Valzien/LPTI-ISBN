<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Concerns\ApiResponse;
use App\Http\Controllers\Controller;
use App\Models\StoreOrder;
use App\Models\StoreOrderItem;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\StreamedResponse;

/**
 * Laporan penjualan sederhana (docs/TOKO.md §10): ringkasan, produk terlaris,
 * dan ekspor CSV. Tidak memakai fungsi tanggal khusus DB agar portabel
 * (SQLite lokal & PostgreSQL/Neon produksi).
 */
class AdminStoreReportController extends Controller
{
    use ApiResponse;

    private const PAID_STATUSES = [
        'paid',
        'processing',
        'shipped',
        'completed',
    ];

    public function sales(Request $request): JsonResponse
    {
        [$from, $to] = $this->range($request);

        $paidOrders = StoreOrder::query()
            ->whereIn('status', self::PAID_STATUSES)
            ->whereDate('created_at', '>=', $from)
            ->whereDate('created_at', '<=', $to);

        $revenue = (clone $paidOrders)->sum('total');
        $orderCount = (clone $paidOrders)->count();
        $itemsSold = (int) StoreOrderItem::query()
            ->whereIn('order_id', (clone $paidOrders)->select('id'))
            ->sum('quantity');

        $statusCounts = StoreOrder::query()
            ->whereDate('created_at', '>=', $from)
            ->whereDate('created_at', '<=', $to)
            ->get(['status'])
            ->groupBy(fn (StoreOrder $order): string => $order->status->value)
            ->map(fn ($group): int => $group->count());

        $topProducts = StoreOrderItem::query()
            ->whereIn('order_id', (clone $paidOrders)->select('id'))
            ->get(['title_snapshot', 'quantity', 'subtotal'])
            ->groupBy('title_snapshot')
            ->map(fn ($items, string $title): array => [
                'title' => $title,
                'quantity' => (int) $items->sum('quantity'),
                'revenue' => (int) $items->sum('subtotal'),
            ])
            ->sortByDesc('quantity')
            ->take(10)
            ->values();

        $daily = StoreOrder::query()
            ->whereIn('status', self::PAID_STATUSES)
            ->whereDate('created_at', '>=', $from)
            ->whereDate('created_at', '<=', $to)
            ->get(['created_at', 'total'])
            ->groupBy(fn (StoreOrder $order): string => $order->created_at->toDateString())
            ->map(fn ($orders, string $date): array => [
                'date' => $date,
                'orders' => $orders->count(),
                'revenue' => (int) $orders->sum('total'),
            ])
            ->sortKeys()
            ->values();

        return $this->successResponse([
            'range' => ['from' => $from, 'to' => $to],
            'summary' => [
                'revenue' => (int) $revenue,
                'paid_orders' => $orderCount,
                'items_sold' => $itemsSold,
                'average_order' => $orderCount > 0 ? (int) round($revenue / $orderCount) : 0,
            ],
            'status_counts' => $statusCounts,
            'top_products' => $topProducts,
            'daily' => $daily,
        ]);
    }

    public function salesCsv(Request $request): StreamedResponse
    {
        [$from, $to] = $this->range($request);

        $orders = StoreOrder::query()
            ->withCount('items')
            ->whereDate('created_at', '>=', $from)
            ->whereDate('created_at', '<=', $to)
            ->orderBy('created_at')
            ->cursor();

        $filename = 'penjualan-'.$from.'-'.$to.'.csv';

        return response()->streamDownload(function () use ($orders): void {
            $handle = fopen('php://output', 'w');

            fputcsv($handle, [
                'Nomor Pesanan',
                'Tanggal',
                'Status',
                'Nama',
                'Email',
                'Telepon',
                'Kota',
                'Provinsi',
                'Jumlah Item',
                'Subtotal',
                'Ongkir',
                'Total',
            ]);

            foreach ($orders as $order) {
                fputcsv($handle, [
                    $order->order_number,
                    $order->created_at?->format('Y-m-d H:i'),
                    $order->status->label(),
                    $order->guest_name,
                    $order->guest_email,
                    $order->guest_phone,
                    $order->shipping_city,
                    $order->shipping_province,
                    $order->items_count,
                    $order->subtotal,
                    $order->shipping_cost,
                    $order->total,
                ]);
            }

            fclose($handle);
        }, $filename, ['Content-Type' => 'text/csv; charset=UTF-8']);
    }

    /**
     * @return array{0: string, 1: string}
     */
    private function range(Request $request): array
    {
        $validated = $request->validate([
            'from' => ['nullable', 'date'],
            'to' => ['nullable', 'date'],
        ]);

        $from = $validated['from'] ?? now()->subDays(29)->toDateString();
        $to = $validated['to'] ?? now()->toDateString();

        return [$from, $to];
    }
}
