<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Concerns\ApiResponse;
use App\Http\Controllers\Controller;
use App\Http\Resources\StoreShippingZoneResource;
use App\Models\StoreShippingZone;
use Illuminate\Http\JsonResponse;

class StoreShippingZoneController extends Controller
{
    use ApiResponse;

    public function index(): JsonResponse
    {
        $zones = StoreShippingZone::query()
            ->where('is_active', true)
            ->orderBy('sort_order')
            ->orderBy('name')
            ->get();

        return $this->successResponse(StoreShippingZoneResource::collection($zones));
    }
}
