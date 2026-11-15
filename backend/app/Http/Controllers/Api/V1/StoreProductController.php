<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Concerns\ApiResponse;
use App\Http\Controllers\Controller;
use App\Http\Resources\StoreProductResource;
use App\Models\StoreProduct;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/**
 * Katalog publik (tanpa login): hanya produk aktif & sudah terbit.
 * docs/TOKO.md §10.
 */
class StoreProductController extends Controller
{
    use ApiResponse;

    public function index(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'q' => ['nullable', 'string', 'max:100'],
            'category' => ['nullable', 'string', 'max:100'],
            'sort' => ['nullable', 'in:newest,price_asc,price_desc,title'],
            'price_min' => ['nullable', 'integer', 'min:0'],
            'price_max' => ['nullable', 'integer', 'min:0'],
            'featured' => ['nullable', 'boolean'],
            'per_page' => ['nullable', 'integer', 'min:1', 'max:48'],
        ]);

        $products = StoreProduct::query()
            ->visible()
            ->with(['category', 'seller'])
            ->when($validated['q'] ?? null, function ($query, string $keyword): void {
                $like = '%'.$keyword.'%';
                $query->where(function ($inner) use ($like): void {
                    $inner->where('title', 'like', $like)
                        ->orWhere('author', 'like', $like)
                        ->orWhere('isbn', 'like', $like)
                        ->orWhere('publisher', 'like', $like);
                });
            })
            ->when($validated['category'] ?? null, function ($query, string $slug): void {
                $query->whereHas('category', fn ($inner) => $inner->where('slug', $slug));
            })
            ->when($validated['price_min'] ?? null, fn ($query, int $min) => $query->where('price', '>=', $min))
            ->when($validated['price_max'] ?? null, fn ($query, int $max) => $query->where('price', '<=', $max))
            ->when($validated['featured'] ?? false, fn ($query) => $query->where('is_featured', true));

        match ($validated['sort'] ?? 'newest') {
            'price_asc' => $products->orderBy('price'),
            'price_desc' => $products->orderByDesc('price'),
            'title' => $products->orderBy('title'),
            default => $products->orderByDesc('published_at')->orderByDesc('id'),
        };

        $paginator = $products->paginate($validated['per_page'] ?? 12)->withQueryString();

        $paginator->through(fn (StoreProduct $product): StoreProductResource => new StoreProductResource($product));

        return $this->paginatedResponse($paginator);
    }

    public function show(string $slug): JsonResponse
    {
        $product = StoreProduct::query()
            ->visible()
            ->with(['category', 'seller'])
            ->where('slug', $slug)
            ->firstOrFail();

        return $this->successResponse(new StoreProductResource($product));
    }
}
