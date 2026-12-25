<?php

namespace App\Models;

use App\Enums\ApplicantType;
use App\Enums\UserRole;
use App\Notifications\ResetPasswordLink;
use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\MorphMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\DatabaseNotification;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

#[Fillable(['name', 'email', 'password', 'phone', 'applicant_type', 'publisher_name', 'address'])]
#[Hidden(['password', 'remember_token'])]
class User extends Authenticatable
{
    /** @use HasFactory<UserFactory> */
    use HasApiTokens, HasFactory, Notifiable;

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'privacy_accepted_at' => 'datetime',
            'role' => UserRole::class,
            'applicant_type' => ApplicantType::class,
        ];
    }

    /**
     * @param  string  $token
     */
    public function sendPasswordResetNotification(#[\SensitiveParameter] $token): void
    {
        $this->notify(new ResetPasswordLink($token));
    }

    public function submissions(): HasMany
    {
        return $this->hasMany(BookSubmission::class);
    }

    /**
     * Pesanan toko milik akun ini (tamu tidak punya akun).
     */
    public function orders(): HasMany
    {
        return $this->hasMany(StoreOrder::class);
    }

    public function notifications(): MorphMany
    {
        return $this->morphMany(DatabaseNotification::class, 'notifiable')->orderByDesc('created_at');
    }

    public function auditLogs(): HasMany
    {
        return $this->hasMany(AuditLog::class, 'actor_user_id');
    }

    /** Hanya pemohon yang dimintai persetujuan; versi baru meminta ulang. */
    public function needsPrivacyConsent(): bool
    {
        return $this->role === UserRole::Applicant
            && $this->privacy_version !== config('privacy.version');
    }

    /** Belum menyimpan; panggil save() setelahnya. */
    public function acceptPrivacy(): void
    {
        $this->privacy_accepted_at = now();
        $this->privacy_version = config('privacy.version');
    }

    public function isAdmin(): bool
    {
        return $this->role === UserRole::Admin;
    }

    public function isSuperAdmin(): bool
    {
        return $this->role === UserRole::SuperAdmin;
    }

    public function hasAdminPrivileges(): bool
    {
        return $this->role->hasAdminPrivileges();
    }
}
