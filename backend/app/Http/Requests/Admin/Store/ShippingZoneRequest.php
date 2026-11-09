<?php

namespace App\Http\Requests\Admin\Store;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ShippingZoneRequest extends FormRequest
{
    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        $zoneId = $this->route('shipping_zone')?->id;

        return [
            'name' => [
                'required',
                'string',
                'max:100',
                Rule::unique('store_shipping_zones', 'name')->ignore($zoneId),
            ],
            'cost' => ['required', 'integer', 'min:0', 'max:10000000'],
            'free_min_total' => ['nullable', 'integer', 'min:0', 'max:100000000'],
            'is_active' => ['boolean'],
            'sort_order' => ['nullable', 'integer', 'min:0', 'max:1000'],
        ];
    }

    protected function prepareForValidation(): void
    {
        $this->merge([
            'is_active' => $this->boolean('is_active'),
            'sort_order' => $this->input('sort_order') ?? 0,
        ]);
    }
}
