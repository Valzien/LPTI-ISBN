<?php

namespace App\Enums;

/**
 * Status pesanan toko dan peta transisi sah (docs/TOKO.md §6).
 *
 * Satu-satunya jalur perubahan status adalah Store\OrderStatusService.
 */
enum OrderStatus: string
{
    case PendingPayment = 'pending_payment';
    case AwaitingConfirmation = 'awaiting_confirmation';
    case Paid = 'paid';
    case Processing = 'processing';
    case Shipped = 'shipped';
    case Completed = 'completed';
    case Cancelled = 'cancelled';
    case Expired = 'expired';

    public function label(): string
    {
        return match ($this) {
            self::PendingPayment => 'Menunggu Pembayaran',
            self::AwaitingConfirmation => 'Menunggu Konfirmasi',
            self::Paid => 'Dibayar',
            self::Processing => 'Diproses',
            self::Shipped => 'Dikirim',
            self::Completed => 'Selesai',
            self::Cancelled => 'Dibatalkan',
            self::Expired => 'Kedaluwarsa',
        };
    }

    public function isTerminal(): bool
    {
        return in_array($this, [self::Completed, self::Cancelled, self::Expired], true);
    }

    public function restoresStock(): bool
    {
        return in_array($this, [self::Cancelled, self::Expired], true);
    }

    /**
     * Peta transisi sah beserta peran pelaku.
     *
     * @return array<string, array<int, UserRole>>
     */
    public function allowedTransitions(): array
    {
        return match ($this) {
            self::PendingPayment => [
                self::AwaitingConfirmation->value => [UserRole::Applicant],
                self::Cancelled->value => [UserRole::Applicant, UserRole::Admin, UserRole::SuperAdmin],
            ],
            self::AwaitingConfirmation => [
                self::Paid->value => [UserRole::Admin, UserRole::SuperAdmin],
                self::PendingPayment->value => [UserRole::Admin, UserRole::SuperAdmin],
                self::Cancelled->value => [UserRole::Applicant, UserRole::Admin, UserRole::SuperAdmin],
            ],
            self::Paid => [
                self::Processing->value => [UserRole::Admin, UserRole::SuperAdmin],
                self::Cancelled->value => [UserRole::Admin, UserRole::SuperAdmin],
            ],
            self::Processing => [
                self::Shipped->value => [UserRole::Admin, UserRole::SuperAdmin],
                self::Cancelled->value => [UserRole::Admin, UserRole::SuperAdmin],
            ],
            self::Shipped => [
                self::Completed->value => [UserRole::Applicant, UserRole::Admin, UserRole::SuperAdmin],
            ],
            self::Completed, self::Cancelled, self::Expired => [],
        };
    }

    public function canTransitionTo(self $target, UserRole $actorRole): bool
    {
        $allowedRoles = $this->allowedTransitions()[$target->value] ?? [];

        return in_array($actorRole, $allowedRoles, true);
    }
}
