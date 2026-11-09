<?php

namespace Database\Factories;

use App\Enums\PaymentMethod;
use App\Enums\PaymentStatus;
use App\Models\StoreOrder;
use App\Models\StorePayment;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<StorePayment>
 */
class StorePaymentFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'order_id' => StoreOrder::factory(),
            'method' => PaymentMethod::ManualTransfer,
            'provider' => null,
            'provider_reference' => null,
            'amount' => 100000,
            'status' => PaymentStatus::AwaitingVerification,
            'proof_path' => 'store/payment-proofs/contoh.jpg',
            'verified_by' => null,
            'verified_at' => null,
            'rejection_reason' => null,
            'paid_at' => null,
            'raw_payload' => null,
        ];
    }

    public function verified(): static
    {
        return $this->state(fn (): array => [
            'status' => PaymentStatus::Verified,
            'verified_at' => now(),
            'paid_at' => now(),
        ]);
    }
}
