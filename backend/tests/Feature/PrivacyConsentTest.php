<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\Concerns\InteractsWithApi;
use Tests\TestCase;

class PrivacyConsentTest extends TestCase
{
    use InteractsWithApi, RefreshDatabase;

    private const PAYLOAD = [
        'name' => 'Calon Pemohon',
        'email' => 'calon@example.com',
        'password' => 'rahasia123',
        'password_confirmation' => 'rahasia123',
        'applicant_type' => 'author',
    ];

    public function test_registration_requires_and_records_consent(): void
    {
        $this->postJson('/api/v1/register', self::PAYLOAD)
            ->assertUnprocessable()
            ->assertJsonPath('errors.accept_privacy.0', 'Kamu perlu menyetujui kebijakan privasi untuk mendaftar.');
        $this->postJson('/api/v1/register', [...self::PAYLOAD, 'accept_privacy' => false])->assertUnprocessable();
        $this->assertDatabaseCount('users', 0);

        $this->postJson('/api/v1/register', [...self::PAYLOAD, 'accept_privacy' => true])
            ->assertCreated()
            ->assertJsonPath('data.user.needs_privacy_consent', false);

        $user = User::query()->firstOrFail();
        $this->assertNotNull($user->privacy_accepted_at);
        $this->assertSame(config('privacy.version'), $user->privacy_version);
    }

    public function test_existing_account_can_accept_once(): void
    {
        $user = $this->applicant(['privacy_accepted_at' => null, 'privacy_version' => null]);
        Sanctum::actingAs($user);

        $this->getJson('/api/v1/me')->assertJsonPath('data.needs_privacy_consent', true);
        $this->postJson('/api/v1/me/privacy')->assertUnprocessable();
        $this->postJson('/api/v1/me/privacy', ['accept_privacy' => true])
            ->assertOk()
            ->assertJsonPath('data.needs_privacy_consent', false);
        $this->postJson('/api/v1/me/privacy', ['accept_privacy' => true])->assertOk();

        $this->assertDatabaseCount('audit_logs', 1);
        $this->assertDatabaseHas('audit_logs', ['action' => 'user.privacy_accepted', 'actor_user_id' => $user->id]);
    }

    public function test_new_version_asks_applicants_again_but_never_admins(): void
    {
        config(['privacy.version' => '2099-01-01']);

        $this->assertTrue($this->applicant(['privacy_version' => '2026-12-25'])->needsPrivacyConsent());
        $this->assertFalse($this->admin(['privacy_version' => null])->needsPrivacyConsent());
    }

    public function test_guest_cannot_accept(): void
    {
        $this->postJson('/api/v1/me/privacy', ['accept_privacy' => true])->assertUnauthorized();
    }
}
