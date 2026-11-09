<?php

namespace App\Http\Requests\Api\V1\Store;

use Illuminate\Foundation\Http\FormRequest;

class PaymentProofRequest extends FormRequest
{
    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        $maxKb = (int) config('store.proof.max_kb', 4096);

        return [
            'proof' => [
                'required',
                'file',
                'max:'.$maxKb,
                'mimes:pdf,jpg,jpeg,png',
                'mimetypes:application/pdf,image/jpeg,image/png',
            ],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'proof.required' => 'Pilih berkas bukti pembayaran.',
            'proof.max' => 'Ukuran bukti pembayaran maksimal '.(int) config('store.proof.max_kb', 4096).' KB.',
            'proof.mimes' => 'Format bukti harus PDF, JPG, atau PNG.',
        ];
    }
}
