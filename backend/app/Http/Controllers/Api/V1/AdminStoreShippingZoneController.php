<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Concerns\ApiResponse;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\Store\ShippingZoneRequest;
use App\Http\Resources\StoreShippingZoneResource;
use App\Models\StoreOrder;
use App\Models\StoreShippingZone;
use App\Services\AuditLogger;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;

class AdminStoreShippingZoneController extends Controller
{
    use ApiResponse;

    public function index(): JsonResponse
    {
        $zones = StoreShippingZone::query()
            ->orderBy('sort_order')
            ->orderBy('name')
            ->get();

        return $this->successResponse(StoreShippingZoneResource::collection($zones));
    }

    public function store(ShippingZoneRequest $request): JsonResponse
    {
        $zone = StoreShippingZone::create($request->validated());

        AuditLogger::log($request->user(), 'store.shipping_zone.created', $zone, [
            'name' => $zone->name,
            'cost' => $zone->cost,
        ]);

        return $this->createdResponse(
            new StoreShippingZoneResource($zone),
            'Zona pengiriman ditambahkan.',
        );
    }

    public function update(ShippingZoneRequest $request, StoreShippingZone $shippingZone): JsonResponse
    {
        $shippingZone->update($request->validated());

        AuditLogger::log($request->user(), 'store.shipping_zone.updated', $shippingZone, [
            'name' => $shippingZone->name,
            'cost' => $shippingZone->cost,
        ]);

        return $this->successResponse(
            new StoreShippingZoneResource($shippingZone->fresh()),
            'Zona pengiriman diperbarui.',
        );
    }

    public function destroy(Request $request, StoreShippingZone $shippingZone): JsonResponse|Response
    {
        if (StoreOrder::where('shipping_zone_id', $shippingZone->id)->exists()) {
            return $this->failResponse(
                'Zona ini sudah dipakai pesanan. Nonaktifkan saja agar riwayat tetap utuh.',
                409,
            );
        }

        $name = $shippingZone->name;

        $shippingZone->delete();

        AuditLogger::log($request->user(), 'store.shipping_zone.deleted', null, ['name' => $name]);

        return response()->noContent();
    }
}
