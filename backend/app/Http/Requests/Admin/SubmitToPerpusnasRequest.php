<?php

namespace App\Http\Requests\Admin;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

/**
 * Body pencatatan bahwa pengajuan sudah dikirim admin ke portal ISBN
 * Perpusnas. Sistem hanya mencatat; pengirimannya dilakukan di luar sistem.
 */
class SubmitToPerpusnasRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->hasAdminPrivileges() ?? false;
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            // +1 hari: server berjalan di UTC, admin di WIB/WITA/WIT.
            'perpusnas_submitted_at' => ['required', 'date', 'before_or_equal:+1 day'],
            'perpusnas_reference' => ['nullable', 'string', 'max:255'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'perpusnas_submitted_at.required' => 'Tanggal pengajuan ke Perpusnas wajib diisi.',
            'perpusnas_submitted_at.date' => 'Tanggal pengajuan ke Perpusnas tidak valid.',
            'perpusnas_submitted_at.before_or_equal' => 'Tanggal pengajuan ke Perpusnas tidak boleh di masa depan.',
            'perpusnas_reference.max' => 'Nomor referensi maksimal 255 karakter.',
        ];
    }
}
