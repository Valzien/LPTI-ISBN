<?php

namespace Tests\Feature;

use App\Enums\SubmissionStatus;
use App\Models\User;
use App\Notifications\ResetPasswordLink;
use App\Notifications\SubmissionStatusChanged;
use App\Services\SubmissionStatusService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Password;
use Symfony\Component\Mailer\Bridge\Brevo\Transport\BrevoApiTransport;
use Tests\Concerns\InteractsWithApi;
use Tests\TestCase;

/**
 * Uji lupa password dan email perubahan status.
 */
class EmailTest extends TestCase
{
    use InteractsWithApi, RefreshDatabase;

    private function resetPayload(User $user, string $token): array
    {
        return [
            'token' => $token,
            'email' => $user->email,
            'password' => 'password-baru',
            'password_confirmation' => 'password-baru',
        ];
    }

    public function test_forgot_password_answers_the_same_for_known_and_unknown_email(): void
    {
        Notification::fake();
        $user = $this->applicant();

        $known = $this->postJson('/api/v1/forgot-password', ['email' => $user->email])->assertOk();
        $unknown = $this->postJson('/api/v1/forgot-password', ['email' => 'tidak-ada@example.com'])->assertOk();

        $this->assertSame($known->json(), $unknown->json());
        Notification::assertSentToTimes($user, ResetPasswordLink::class, 1);
        Notification::assertCount(1);
    }

    public function test_reset_link_uses_configured_frontend_and_works_once(): void
    {
        config(['app.frontend_url' => 'https://isbn.test']);
        Notification::fake();
        $user = $this->applicant();
        $user->createToken('api');

        $this->postJson('/api/v1/forgot-password', ['email' => $user->email], ['Host' => 'jahat.test'])->assertOk();

        $url = '';
        Notification::assertSentTo($user, ResetPasswordLink::class, function (ResetPasswordLink $n) use ($user, &$url) {
            $url = $n->url($user);

            return true;
        });
        $this->assertStringStartsWith('https://isbn.test/atur-ulang-password?', $url);
        parse_str((string) parse_url($url, PHP_URL_QUERY), $query);

        $payload = $this->resetPayload($user, $query['token']);
        $this->postJson('/api/v1/reset-password', $payload)->assertOk();

        $this->assertTrue(Hash::check('password-baru', $user->fresh()->password));
        $this->assertSame(0, $user->tokens()->count());
        $this->assertDatabaseHas('audit_logs', ['action' => 'user.password_reset', 'actor_user_id' => $user->id]);

        $this->postJson('/api/v1/reset-password', $payload)->assertUnprocessable();
    }

    public function test_reset_rejects_wrong_expired_and_foreign_token(): void
    {
        $user = $this->applicant();
        $other = $this->applicant();
        $token = Password::createToken($user);

        $this->postJson('/api/v1/reset-password', $this->resetPayload($user, 'salah'))->assertUnprocessable();
        $this->postJson('/api/v1/reset-password', $this->resetPayload($other, $token))->assertUnprocessable();

        $this->travel(61)->minutes();
        $this->postJson('/api/v1/reset-password', $this->resetPayload($user, $token))
            ->assertUnprocessable()
            ->assertJsonPath('message', 'Link tidak valid atau sudah kedaluwarsa. Minta link baru, ya.');

        $this->assertFalse(Hash::check('password-baru', $user->fresh()->password));
    }

    public function test_reset_validates_new_password(): void
    {
        $user = $this->applicant();

        $this->postJson('/api/v1/reset-password', [
            ...$this->resetPayload($user, Password::createToken($user)),
            'password_confirmation' => 'beda',
        ])->assertUnprocessable()->assertJsonPath('errors.password.0', 'Konfirmasi password tidak cocok.');
    }

    public function test_forgot_password_is_rate_limited_per_email(): void
    {
        Notification::fake();

        foreach (range(1, 5) as $_) {
            $this->postJson('/api/v1/forgot-password', ['email' => 'a@example.com'])->assertOk();
        }

        $this->postJson('/api/v1/forgot-password', ['email' => 'a@example.com'])->assertTooManyRequests();
        $this->postJson('/api/v1/forgot-password', ['email' => 'b@example.com'])->assertOk();
    }

    public function test_nothing_is_sent_while_mail_is_inactive(): void
    {
        config(['mail.active' => false]);
        $user = $this->applicant();

        $this->postJson('/api/v1/forgot-password', ['email' => $user->email])->assertServiceUnavailable();
        $this->assertDatabaseCount('password_reset_tokens', 0);

        $notification = new SubmissionStatusChanged($this->submissionFor($user), SubmissionStatus::Rejected);
        $this->assertSame(['database'], $notification->via($user));
    }

    public function test_status_change_emails_owner_with_escaped_note(): void
    {
        config(['app.frontend_url' => 'https://isbn.test']);
        $owner = $this->applicant();
        $submission = $this->submissionFor($owner, SubmissionStatus::UnderReview);

        app(SubmissionStatusService::class)->transition(
            $submission, SubmissionStatus::NeedsRevision, $this->admin(), 'Perbaiki <b>sampul</b>',
        );

        $messages = Mail::mailer()->getSymfonyTransport()->messages();
        $this->assertCount(1, $messages);
        $email = $messages->first()->getOriginalMessage();

        $this->assertSame($owner->email, $email->getTo()[0]->getAddress());
        $this->assertStringContainsString('&lt;b&gt;sampul', $email->getHtmlBody());
        $this->assertStringContainsString('https://isbn.test/isbn/pengajuan/'.$submission->id, $email->getHtmlBody());
        $this->assertStringContainsString('Perbaiki <b>sampul</b>', $email->getTextBody());
        $this->assertSame(1, $owner->notifications()->count());
    }

    public function test_new_submission_emails_admins_and_review_start_is_silent(): void
    {
        config(['app.frontend_url' => 'https://isbn.test']);
        $admin = $this->admin();
        $owner = $this->applicant();
        $submission = $this->submissionFor($owner);
        $service = app(SubmissionStatusService::class);

        $service->transition($submission, SubmissionStatus::Submitted, $owner);
        $service->transition($submission, SubmissionStatus::UnderReview, $admin);

        $messages = Mail::mailer()->getSymfonyTransport()->messages();
        $this->assertCount(1, $messages);
        $email = $messages->first()->getOriginalMessage();
        $this->assertSame($admin->email, $email->getTo()[0]->getAddress());
        $this->assertStringContainsString('https://isbn.test/admin/pengajuan/'.$submission->id, $email->getHtmlBody());
    }

    public function test_queued_email_does_not_delay_dashboard_or_expose_token(): void
    {
        config(['queue.default' => 'database']);
        $owner = $this->applicant();

        $owner->notify(new SubmissionStatusChanged($this->submissionFor($owner), SubmissionStatus::Rejected, 'x'));
        $this->assertSame(1, $owner->notifications()->count());
        $this->assertDatabaseCount('jobs', 1);

        $owner->notify(new ResetPasswordLink('token-rahasia'));
        $this->assertStringNotContainsString('token-rahasia', DB::table('jobs')->pluck('payload')->implode(''));
    }

    public function test_brevo_mailer_and_check_command(): void
    {
        config(['mail.default' => 'brevo', 'services.brevo.key' => 'kunci', 'mail.from.address' => 'admin@example.com']);
        $this->assertInstanceOf(BrevoApiTransport::class, Mail::mailer('brevo')->getSymfonyTransport());

        Http::fakeSequence('api.brevo.com/*')
            ->push(['senders' => [['email' => 'Admin@example.com', 'active' => true]]])
            ->push(['senders' => [['email' => 'lain@example.com', 'active' => true]]])
            ->push(['message' => 'Key not found'], 401);

        $this->artisan('mail:check')->assertSuccessful();
        $this->artisan('mail:check')->assertFailed();
        $this->artisan('mail:check')->expectsOutputToContain('HTTP 401')->assertFailed();
    }
}
