<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Concerns\ApiResponse;
use App\Http\Controllers\Controller;
use App\Http\Resources\StoreCategoryResource;
use App\Models\StoreCategory;
use Illuminate\Http\JsonResponse;

class StoreCategoryController extends Controller
{
    use ApiResponse;

    public function index(): JsonResponse
    {
        $categories = StoreCategory::query()
            ->where('is_active', true)
            ->withCount(['products' => fn ($query) => $query->visible()])
            ->orderBy('sort_order')
            ->orderBy('name')
            ->get();

        return $this->successResponse(StoreCategoryResource::collection($categories));
    }
}
