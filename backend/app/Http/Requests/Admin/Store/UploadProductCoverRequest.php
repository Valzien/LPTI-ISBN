<?php

namespace App\Http\Requests\Admin\Store;

use Illuminate\Foundation\Http\FormRequest;

class UploadProductCoverRequest extends FormRequest
{
    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        $maxKb = (int) config('store.cover.max_kb', 4096);

        return [
            'cover' => [
                'required',
                'file',
                'max:'.$maxKb,
                'mimes:jpg,jpeg,png,webp',
                'mimetypes:image/jpeg,image/png,image/webp',
            ],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'cover.required' => 'Pilih berkas gambar cover.',
            'cover.max' => 'Ukuran cover maksimal '.(int) config('store.cover.max_kb', 4096).' KB.',
            'cover.mimes' => 'Cover harus berupa JPG, PNG, atau WebP.',
        ];
    }
}
