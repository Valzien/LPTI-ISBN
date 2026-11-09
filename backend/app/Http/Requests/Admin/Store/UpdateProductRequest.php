<?php

namespace App\Http\Requests\Admin\Store;

use App\Models\StoreProduct;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class UpdateProductRequest extends StoreProductRequest
{
    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        /** @var StoreProduct|null $product */
        $product = $this->route('product');
        $productId = $product?->id;

        $rules = parent::rules();
        $rules['slug'] = [
            'required',
            'string',
            'max:200',
            'alpha_dash',
            Rule::unique('store_products', 'slug')->ignore($productId),
        ];
        $rules['isbn'] = [
            'nullable',
            'string',
            'max:30',
            Rule::unique('store_products', 'isbn')->ignore($productId),
            function (string $attribute, mixed $value, \Closure $fail): void {
                if ($value !== null && preg_match('/^(\d{9}[\dXx]|\d{13})$/', (string) $value) !== 1) {
                    $fail('Nomor ISBN harus 10 digit (boleh berakhiran X) atau 13 digit.');
                }
            },
        ];

        return $rules;
    }

    protected function prepareForValidation(): void
    {
        /** @var StoreProduct|null $product */
        $product = $this->route('product');
        $slug = $this->input('slug');
        $isbn = $this->input('isbn');

        $this->merge([
            'slug' => $slug !== null && $slug !== ''
                ? Str::slug((string) $slug)
                : $this->uniqueSlug(Str::slug((string) $this->input('title')), $product?->id),
            'isbn' => $isbn !== null && $isbn !== ''
                ? preg_replace('/[-\s]/', '', (string) $isbn)
                : null,
            'weight_grams' => $this->input('weight_grams') ?? 300,
            'is_active' => $this->boolean('is_active'),
            'is_featured' => $this->boolean('is_featured'),
        ]);
    }

    protected function uniqueSlug(string $slug, ?int $ignoreId = null): string
    {
        $base = $slug !== '' ? $slug : 'buku';
        $candidate = $base;
        $suffix = 2;

        while (
            StoreProduct::where('slug', $candidate)
                ->when($ignoreId !== null, fn ($query) => $query->whereKeyNot($ignoreId))
                ->exists()
        ) {
            $candidate = $base.'-'.$suffix;
            $suffix++;
        }

        return $candidate;
    }
}
