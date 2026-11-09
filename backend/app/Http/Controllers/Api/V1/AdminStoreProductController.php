<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Concerns\ApiResponse;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\Store\StoreProductRequest;
use App\Http\Requests\Admin\Store\UpdateProductRequest;
use App\Http\Requests\Admin\Store\UploadProductCoverRequest;
use App\Http\Resources\StoreProductResource;
use App\Models\Seller;
use App\Models\StoreProduct;
use App\Services\AuditLogger;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

/**
 * Kelola katalog toko (admin & super_admin) — docs/TOKO.md §10.
 */
class AdminStoreProductController extends Controller
{
    use ApiResponse;

    public function index(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'q' => ['nullable', 'string', 'max:100'],
            'status' => ['nullable', 'in:all,active,inactive,out_of_stock'],
            'category_id' => ['nullable', 'integer'],
            'per_page' => ['nullable', 'integer', 'min:1', 'max:50'],
        ]);

        $products = StoreProduct::query()
            ->with(['category', 'seller'])
            ->when($validated['q'] ?? null, function ($query, string $keyword): void {
                $like = '%'.$keyword.'%';
                $query->where(function ($inner) use ($like): void {
                    $inner->where('title', 'like', $like)
                        ->orWhere('author', 'like', $like)
                        ->orWhere('isbn', 'like', $like);
                });
            })
            ->when($validated['status'] ?? null, function ($query, string $status): void {
                match ($status) {
                    'active' => $query->where('is_active', true),
                    'inactive' => $query->where('is_active', false),
                    'out_of_stock' => $query->where('stock', 0),
                    default => null,
                };
            })
            ->when($validated['category_id'] ?? null, fn ($query, int $id) => $query->where('category_id', $id))
            ->orderByDesc('created_at')
            ->paginate($validated['per_page'] ?? 15)
            ->withQueryString();

        return $this->paginatedResponse($products);
    }

    public function show(StoreProduct $product): JsonResponse
    {
        return $this->successResponse(
            new StoreProductResource($product->load(['category', 'seller'])),
        );
    }

    public function store(StoreProductRequest $request): JsonResponse
    {
        $seller = $this->defaultSeller();

        if ($seller === null) {
            return $this->failResponse('Penjual default (Unpam Press) belum tersedia. Jalankan seeder.', 422);
        }

        $data = $request->validated();
        $data['seller_id'] = $seller->id;

        if (($data['is_active'] ?? false) && ($data['published_at'] ?? null) === null) {
            $data['published_at'] = now();
        }

        $product = StoreProduct::create($data);

        AuditLogger::log($request->user(), 'store.product.created', $product, [
            'title' => $product->title,
            'price' => $product->price,
            'stock' => $product->stock,
        ]);

        return $this->createdResponse(
            new StoreProductResource($product->load(['category', 'seller'])),
            'Produk berhasil ditambahkan.',
        );
    }

    public function update(UpdateProductRequest $request, StoreProduct $product): JsonResponse
    {
        $data = $request->validated();

        if (($data['is_active'] ?? false) && $product->published_at === null) {
            $data['published_at'] = now();
        }

        $product->update($data);

        AuditLogger::log($request->user(), 'store.product.updated', $product, [
            'title' => $product->title,
            'price' => $product->price,
            'stock' => $product->stock,
            'is_active' => $product->is_active,
        ]);

        return $this->successResponse(
            new StoreProductResource($product->fresh(['category', 'seller'])),
            'Produk berhasil diperbarui.',
        );
    }

    public function destroy(Request $request, StoreProduct $product): JsonResponse|Response
    {
        if ($product->orderItems()->exists()) {
            $product->update(['is_active' => false]);

            AuditLogger::log($request->user(), 'store.product.archived', $product, [
                'title' => $product->title,
            ]);

            return $this->successResponse(
                new StoreProductResource($product->fresh(['category', 'seller'])),
                'Produk sudah pernah dipesan — dinonaktifkan agar riwayat pesanan tetap utuh.',
            );
        }

        $title = $product->title;

        if ($product->cover_path !== null) {
            Storage::disk((string) config('store.cover.disk', 'public'))->delete($product->cover_path);
        }

        $product->delete();

        AuditLogger::log($request->user(), 'store.product.deleted', null, ['title' => $title]);

        return response()->noContent();
    }

    public function uploadCover(UploadProductCoverRequest $request, StoreProduct $product): JsonResponse
    {
        $disk = (string) config('store.cover.disk', 'public');

        if ($product->cover_path !== null) {
            Storage::disk($disk)->delete($product->cover_path);
        }

        $file = $request->file('cover');
        $name = Str::uuid()->toString().'.'.strtolower($file->getClientOriginalExtension());

        Storage::disk($disk)->putFileAs('store/covers', $file, $name);

        $product->update(['cover_path' => 'store/covers/'.$name]);

        AuditLogger::log($request->user(), 'store.product.cover_uploaded', $product, [
            'title' => $product->title,
        ]);

        return $this->successResponse(
            new StoreProductResource($product->fresh(['category', 'seller'])),
            'Cover produk berhasil diunggah.',
        );
    }

    private function defaultSeller(): ?Seller
    {
        return Seller::query()
            ->where('is_active', true)
            ->orderBy('id')
            ->first();
    }
}
