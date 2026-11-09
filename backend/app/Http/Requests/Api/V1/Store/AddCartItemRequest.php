<?php

namespace App\Http\Requests\Api\V1\Store;

use Illuminate\Foundation\Http\FormRequest;

class AddCartItemRequest extends FormRequest
{
    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'store_product_id' => ['required', 'integer', 'exists:store_products,id'],
            'quantity' => ['required', 'integer', 'min:1', 'max:99'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'store_product_id.exists' => 'Buku tidak ditemukan.',
            'quantity.min' => 'Jumlah minimal 1 buku.',
            'quantity.max' => 'Jumlah maksimal 99 buku per item.',
        ];
    }
}
