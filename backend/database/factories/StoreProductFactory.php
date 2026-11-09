<?php

namespace Database\Factories;

use App\Models\Seller;
use App\Models\StoreCategory;
use App\Models\StoreProduct;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<StoreProduct>
 */
class StoreProductFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $title = Str::title(fake()->unique()->words(3, true));

        return [
            'seller_id' => Seller::factory(),
            'category_id' => StoreCategory::factory(),
            'isbn' => null,
            'slug' => Str::slug($title).'-'.fake()->unique()->numerify('####'),
            'title' => $title,
            'subtitle' => null,
            'author' => fake()->name(),
            'publisher' => 'Unpam Press',
            'synopsis' => fake()->paragraph(),
            'cover_path' => null,
            'price' => fake()->numberBetween(5, 30) * 10000,
            'weight_grams' => fake()->numberBetween(200, 900),
            'stock' => fake()->numberBetween(0, 50),
            'is_active' => true,
            'is_featured' => false,
            'published_at' => now()->subDay(),
        ];
    }

    public function inactive(): static
    {
        return $this->state(fn (array $attributes): array => [
            'is_active' => false,
            'published_at' => null,
        ]);
    }

    public function draft(): static
    {
        return $this->state(fn (array $attributes): array => [
            'published_at' => null,
        ]);
    }

    public function outOfStock(): static
    {
        return $this->state(fn (array $attributes): array => [
            'stock' => 0,
        ]);
    }

    public function featured(): static
    {
        return $this->state(fn (array $attributes): array => [
            'is_featured' => true,
        ]);
    }
}
