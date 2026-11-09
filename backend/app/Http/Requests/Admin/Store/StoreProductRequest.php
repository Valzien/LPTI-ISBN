<?php

namespace App\Http\Requests\Admin\Store;

use App\Models\StoreProduct;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class StoreProductRequest extends FormRequest
{
    protected function prepareForValidation(): void
    {
        $slug = $this->input('slug');
        $title = (string) $this->input('title');
        $isbn = $this->input('isbn');

        $this->merge([
            'slug' => $slug !== null && $slug !== ''
                ? Str::slug((string) $slug)
                : $this->uniqueSlug(Str::slug($title)),
            'isbn' => $isbn !== null && $isbn !== ''
                ? preg_replace('/[-\s]/', '', (string) $isbn)
                : null,
            'weight_grams' => $this->input('weight_grams') ?? 300,
            'is_active' => $this->boolean('is_active'),
            'is_featured' => $this->boolean('is_featured'),
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'title' => ['required', 'string', 'max:200'],
            'subtitle' => ['nullable', 'string', 'max:200'],
            'author' => ['required', 'string', 'max:150'],
            'publisher' => ['required', 'string', 'max:150'],
            'isbn' => [
                'nullable',
                'string',
                'max:30',
                Rule::unique('store_products', 'isbn'),
                function (string $attribute, mixed $value, \Closure $fail): void {
                    if ($value !== null && preg_match('/^(\d{9}[\dXx]|\d{13})$/', (string) $value) !== 1) {
                        $fail('Nomor ISBN harus 10 digit (boleh berakhiran X) atau 13 digit.');
                    }
                },
            ],
            'slug' => ['required', 'string', 'max:200', 'alpha_dash', Rule::unique('store_products', 'slug')],
            'category_id' => ['nullable', 'integer', 'exists:store_categories,id'],
            'book_submission_id' => ['nullable', 'integer', 'exists:book_submissions,id'],
            'price' => ['required', 'integer', 'min:0', 'max:100000000'],
            'weight_grams' => ['required', 'integer', 'min:1', 'max:50000'],
            'stock' => ['required', 'integer', 'min:0', 'max:100000'],
            'synopsis' => ['nullable', 'string', 'max:5000'],
            'is_active' => ['boolean'],
            'is_featured' => ['boolean'],
            'published_at' => ['nullable', 'date'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'slug.unique' => 'Slug sudah dipakai produk lain.',
            'isbn.unique' => 'ISBN ini sudah terdaftar pada produk lain.',
            'price.required' => 'Harga wajib diisi.',
        ];
    }

    protected function uniqueSlug(string $slug): string
    {
        $base = $slug !== '' ? $slug : 'buku';
        $candidate = $base;
        $suffix = 2;

        while (StoreProduct::where('slug', $candidate)->exists()) {
            $candidate = $base.'-'.$suffix;
            $suffix++;
        }

        return $candidate;
    }
}
