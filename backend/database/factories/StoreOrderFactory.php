<?php

namespace Database\Factories;

use App\Enums\OrderStatus;
use App\Models\StoreOrder;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<StoreOrder>
 */
class StoreOrderFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $subtotal = fake()->numberBetween(5, 30) * 10000;
        $shipping = 15000;

        return [
            'order_number' => 'UP-'.now()->format('Ymd').'-'.fake()->unique()->numerify('####'),
            'access_token' => Str::random(48),
            'user_id' => null,
            'guest_name' => fake()->name(),
            'guest_email' => fake()->safeEmail(),
            'guest_phone' => fake()->numerify('08##########'),
            'shipping_name' => fake()->name(),
            'shipping_phone' => fake()->numerify('08##########'),
            'shipping_address' => fake()->address(),
            'shipping_city' => fake()->city(),
            'shipping_province' => 'Banten',
            'shipping_postal_code' => fake()->numerify('15###'),
            'shipping_zone_id' => StoreShippingZoneFactory::new(),
            'subtotal' => $subtotal,
            'shipping_cost' => $shipping,
            'discount_total' => 0,
            'total' => $subtotal + $shipping,
            'status' => OrderStatus::PendingPayment,
            'notes' => null,
            'expires_at' => now()->addDay(),
        ];
    }

    public function awaitingConfirmation(): static
    {
        return $this->state(fn (): array => ['status' => OrderStatus::AwaitingConfirmation]);
    }

    public function paid(): static
    {
        return $this->state(fn (): array => [
            'status' => OrderStatus::Paid,
            'paid_at' => now(),
        ]);
    }

    public function processing(): static
    {
        return $this->state(fn (): array => [
            'status' => OrderStatus::Processing,
            'paid_at' => now(),
        ]);
    }

    public function shipped(): static
    {
        return $this->state(fn (): array => [
            'status' => OrderStatus::Shipped,
            'paid_at' => now(),
            'shipped_at' => now(),
        ]);
    }

    public function completed(): static
    {
        return $this->state(fn (): array => [
            'status' => OrderStatus::Completed,
            'paid_at' => now(),
            'shipped_at' => now(),
            'completed_at' => now(),
        ]);
    }

    public function expired(): static
    {
        return $this->state(fn (): array => [
            'status' => OrderStatus::Expired,
            'expires_at' => now()->subHour(),
        ]);
    }
}
