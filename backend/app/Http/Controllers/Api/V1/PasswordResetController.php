<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Concerns\ApiResponse;
use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\Auth\ForgotPasswordRequest;
use App\Http\Requests\Api\V1\Auth\ResetPasswordRequest;
use App\Models\User;
use App\Services\AuditLogger;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Password;

class PasswordResetController extends Controller
{
    use ApiResponse;

    /**
     * Jawaban selalu sama, baik email terdaftar maupun tidak.
     */
    public function sendLink(ForgotPasswordRequest $request): JsonResponse
    {
        if (! config('mail.active')) {
            return $this->failResponse('Pengiriman email belum aktif. Hubungi admin LPTI untuk mengatur ulang password.', 503);
        }

        Password::sendResetLink($request->safe()->only(['email']));

        return $this->successResponse(
            message: 'Kalau email itu terdaftar, link untuk mengatur ulang password sudah dikirim.',
        );
    }

    public function reset(ResetPasswordRequest $request): JsonResponse
    {
        $status = Password::reset(
            $request->safe()->only(['token', 'email', 'password']),
            function (User $user, string $password): void {
                $user->password = $password;
                $user->save();

                // Keluarkan semua perangkat yang masih memakai sesi lama.
                $user->tokens()->delete();

                AuditLogger::log($user, 'user.password_reset', $user);
            },
        );

        if ($status !== Password::PasswordReset) {
            return $this->failResponse('Link tidak valid atau sudah kedaluwarsa. Minta link baru, ya.', 422);
        }

        return $this->successResponse(message: 'Password berhasil diganti. Silakan masuk dengan password baru.');
    }
}
