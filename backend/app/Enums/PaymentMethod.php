<?php

namespace App\Enums;

enum PaymentMethod: string
{
    case ManualTransfer = 'manual_transfer';
    case Gateway = 'gateway';

    public function label(): string
    {
        return match ($this) {
            self::ManualTransfer => 'Transfer Manual',
            self::Gateway => 'Payment Gateway',
        };
    }
}
