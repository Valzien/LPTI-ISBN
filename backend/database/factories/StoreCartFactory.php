<?php

namespace Database\Factories;

use App\Models\StoreCart;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<StoreCart>
 */
class StoreCartFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'user_id' => null,
            'guest_token' => (string) Str::uuid(),
            'expires_at' => now()->addDays(30),
        ];
    }
}
