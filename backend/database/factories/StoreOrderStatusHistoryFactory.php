<?php

namespace Database\Factories;

use App\Enums\OrderStatus;
use App\Models\StoreOrder;
use App\Models\StoreOrderStatusHistory;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<StoreOrderStatusHistory>
 */
class StoreOrderStatusHistoryFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'order_id' => StoreOrder::factory(),
            'from_status' => null,
            'to_status' => OrderStatus::PendingPayment,
            'actor_id' => null,
            'note' => 'Pesanan dibuat.',
        ];
    }
}
