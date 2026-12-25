<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Concerns\ApiResponse;
use App\Http\Controllers\Controller;
use App\Http\Resources\UserResource;
use App\Services\AuditLogger;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/**
 * Persetujuan kebijakan privasi untuk akun yang belum menyetujui versi terbaru.
 */
class PrivacyConsentController extends Controller
{
    use ApiResponse;

    public function store(Request $request): JsonResponse
    {
        $request->validate(
            ['accept_privacy' => ['accepted']],
            ['accept_privacy.accepted' => 'Centang persetujuan untuk melanjutkan.'],
        );

        $user = $request->user();

        if ($user->needsPrivacyConsent()) {
            $user->acceptPrivacy();
            $user->save();

            AuditLogger::log($user, 'user.privacy_accepted', $user, ['version' => $user->privacy_version]);
        }

        return $this->successResponse(new UserResource($user), 'Persetujuan tersimpan.');
    }
}
