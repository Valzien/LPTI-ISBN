<?php

namespace App\Http\Resources;

use App\Enums\OrderStatus;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class StoreOrderResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'order_number' => $this->order_number,
            'status' => $this->status->value,
            'status_label' => $this->status->label(),
            'subtotal' => $this->subtotal,
            'shipping_cost' => $this->shipping_cost,
            'discount_total' => $this->discount_total,
            'total' => $this->total,
            'notes' => $this->notes,
            'cancel_reason' => $this->cancel_reason,
            'expires_at' => $this->expires_at?->toIso8601String(),
            'paid_at' => $this->paid_at?->toIso8601String(),
            'shipped_at' => $this->shipped_at?->toIso8601String(),
            'completed_at' => $this->completed_at?->toIso8601String(),
            'cancelled_at' => $this->cancelled_at?->toIso8601String(),
            'created_at' => $this->created_at?->toIso8601String(),

            'contact' => [
                'name' => $this->guest_name,
                'email' => $this->guest_email,
                'phone' => $this->guest_phone,
            ],

            'shipping' => [
                'name' => $this->shipping_name,
                'phone' => $this->shipping_phone,
                'address' => $this->shipping_address,
                'city' => $this->shipping_city,
                'province' => $this->shipping_province,
                'postal_code' => $this->shipping_postal_code,
                'zone' => $this->whenLoaded('shippingZone', fn (): ?array => $this->shippingZone === null ? null : [
                    'id' => $this->shippingZone->id,
                    'name' => $this->shippingZone->name,
                    'cost' => $this->shippingZone->cost,
                ]),
            ],

            'items' => $this->whenLoaded('items', fn (): array => $this->items->map(fn ($item): array => [
                'id' => $item->id,
                'store_product_id' => $item->store_product_id,
                'title' => $item->title_snapshot,
                'author' => $item->author_snapshot,
                'isbn' => $item->isbn_snapshot,
                'price' => $item->price,
                'quantity' => $item->quantity,
                'subtotal' => $item->subtotal,
            ])->all()),

            'payments' => $this->whenLoaded('payments', fn (): array => $this->payments->map(fn ($payment): array => [
                'id' => $payment->id,
                'method' => $payment->method->value,
                'method_label' => $payment->method->label(),
                'status' => $payment->status->value,
                'status_label' => $payment->status->label(),
                'amount' => $payment->amount,
                'has_proof' => $payment->proof_path !== null,
                'rejection_reason' => $payment->rejection_reason,
                'verified_at' => $payment->verified_at?->toIso8601String(),
                'paid_at' => $payment->paid_at?->toIso8601String(),
                'created_at' => $payment->created_at?->toIso8601String(),
            ])->all()),

            'shipments' => $this->whenLoaded('shipments', fn (): array => $this->shipments->map(fn ($shipment): array => [
                'id' => $shipment->id,
                'courier' => $shipment->courier,
                'service' => $shipment->service,
                'tracking_number' => $shipment->tracking_number,
                'shipped_at' => $shipment->shipped_at?->toIso8601String(),
                'delivered_at' => $shipment->delivered_at?->toIso8601String(),
                'note' => $shipment->note,
            ])->all()),

            'history' => $this->whenLoaded('statusHistories', fn (): array => $this->statusHistories->map(fn ($history): array => [
                'id' => $history->id,
                'from_status' => $history->from_status?->value,
                'to_status' => $history->to_status->value,
                'to_status_label' => $history->to_status->label(),
                'note' => $history->note,
                'actor_id' => $history->actor_id,
                'created_at' => $history->created_at?->toIso8601String(),
            ])->all()),

            'can' => [
                'upload_proof' => in_array($this->status, [
                    OrderStatus::PendingPayment,
                    OrderStatus::AwaitingConfirmation,
                ], true),
                'cancel' => in_array($this->status, [
                    OrderStatus::PendingPayment,
                    OrderStatus::AwaitingConfirmation,
                ], true),
                'complete' => $this->status === OrderStatus::Shipped,
            ],
        ];
    }
}
