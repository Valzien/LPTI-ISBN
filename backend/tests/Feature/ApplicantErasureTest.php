<?php

namespace Tests\Feature;

use App\Enums\SubmissionStatus;
use App\Models\AuditLog;
use App\Models\SubmissionStatusHistory;
use App\Models\User;
use App\Notifications\SubmissionStatusChanged;
use App\Services\AuditLogger;
use App\Services\SubmissionDocumentService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Mockery;
use Tests\Concerns\InteractsWithApi;
use Tests\TestCase;

/**
 * Penghapusan seluruh data pemohon atas permintaannya.
 */
class ApplicantErasureTest extends TestCase
{
    use InteractsWithApi, RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        Storage::fake(config('documents.disk'));
    }

    public function test_super_admin_erases_all_applicant_data_and_files(): void
    {
        $target = $this->applicant(['name' => 'Budi Terhapus', 'email' => 'budi@contoh.com']);
        $lain = $this->applicant();
        $submission = $this->submissionFor($target, SubmissionStatus::IsbnAssigned, ['isbn_number' => '978-602-8519-93-9']);
        $submissionLain = $this->submissionFor($lain);
        $path = $this->unggah($target, $submission);
        $pathLain = $this->unggah($lain, $submissionLain);

        $target->createToken('api');
        AuditLogger::log($target, 'user.login', $target);
        DB::table('password_reset_tokens')->insert(['email' => $target->email, 'token' => 'x', 'created_at' => now()]);

        $superAdmin = $this->actingAsSuperAdmin();
        $superAdmin->notify(new SubmissionStatusChanged($submission, SubmissionStatus::Submitted));
        $superAdmin->notify(new SubmissionStatusChanged($submissionLain, SubmissionStatus::Submitted));

        $this->deleteJson("/api/v1/admin/users/{$target->id}/data", ['confirm_email' => ' Budi@contoh.com'])
            ->assertNoContent();

        SubmissionDocumentService::disk()->assertMissing($path);
        SubmissionDocumentService::disk()->assertExists($pathLain);
        $this->assertDatabaseMissing('users', ['id' => $target->id]);
        $this->assertDatabaseMissing('book_submissions', ['id' => $submission->id]);
        $this->assertDatabaseMissing('submission_documents', ['book_submission_id' => $submission->id]);
        $this->assertDatabaseMissing('personal_access_tokens', ['tokenable_id' => $target->id]);
        $this->assertDatabaseMissing('password_reset_tokens', ['email' => $target->email]);
        $this->assertDatabaseHas('book_submissions', ['id' => $submissionLain->id]);
        $this->assertSame(1, $superAdmin->notifications()->count());
        $this->assertNull(AuditLog::query()->where('action', 'user.login')->sole()->ip_address);

        $log = AuditLog::query()->where('action', 'user.data_erased')->sole();
        $this->assertSame($superAdmin->id, $log->actor_user_id);
        $this->assertSame(['978-602-8519-93-9'], $log->metadata['isbn_numbers']);
        $this->assertStringNotContainsStringIgnoringCase('budi', json_encode(AuditLog::all()));
    }

    public function test_erasure_requires_matching_email(): void
    {
        $target = $this->applicant();
        $this->actingAsSuperAdmin();

        foreach ([[], ['confirm_email' => 'salah@contoh.com'], ['confirm_email' => ['x']]] as $body) {
            $this->deleteJson("/api/v1/admin/users/{$target->id}/data", $body)
                ->assertUnprocessable()
                ->assertJsonValidationErrors('confirm_email');
        }

        $this->assertDatabaseHas('users', ['id' => $target->id]);
    }

    public function test_only_super_admin_may_erase_and_only_applicants(): void
    {
        $target = $this->applicant();
        $admin = $this->actingAsAdmin();
        $this->deleteJson("/api/v1/admin/users/{$target->id}/data", ['confirm_email' => $target->email])->assertForbidden();

        $this->actingAsSuperAdmin();
        $this->deleteJson("/api/v1/admin/users/{$admin->id}/data", ['confirm_email' => $admin->email])->assertStatus(409);

        $this->assertDatabaseHas('users', ['id' => $target->id]);
        $this->assertDatabaseHas('users', ['id' => $admin->id]);
    }

    public function test_histories_recorded_by_erased_former_reviewer_are_kept(): void
    {
        $target = $this->applicant();
        $history = $this->riwayatOleh($target);

        $this->actingAsSuperAdmin();
        $this->deleteJson("/api/v1/admin/users/{$target->id}/data", ['confirm_email' => $target->email])->assertNoContent();

        $this->assertNull($history->fresh()->actor_user_id);
    }

    public function test_histories_are_kept_when_admin_account_is_deleted(): void
    {
        $admin = $this->admin();
        $history = $this->riwayatOleh($admin);

        $this->actingAsSuperAdmin();
        $this->deleteJson("/api/v1/admin/users/{$admin->id}")->assertNoContent();

        $this->assertDatabaseMissing('users', ['id' => $admin->id]);
        $this->getJson("/api/v1/admin/submissions/{$history->book_submission_id}")
            ->assertOk()
            ->assertJsonFragment(['note' => 'Catatan lama', 'actor_name' => 'Akun sudah dihapus']);
    }

    public function test_nothing_is_removed_from_database_when_a_file_cannot_be_deleted(): void
    {
        $target = $this->applicant();
        $submission = $this->submissionFor($target);
        $this->unggah($target, $submission);

        $disk = Mockery::mock(SubmissionDocumentService::disk())->makePartial();
        $disk->shouldReceive('delete')->andReturnFalse();
        Storage::set(config('documents.disk'), $disk);

        $this->actingAsSuperAdmin();
        $this->deleteJson("/api/v1/admin/users/{$target->id}/data", ['confirm_email' => $target->email])
            ->assertStatus(503);

        $this->assertDatabaseHas('users', ['id' => $target->id]);
        $this->assertDatabaseCount('submission_documents', 1);
        $this->assertDatabaseMissing('audit_logs', ['action' => 'user.data_erased']);
    }

    private function riwayatOleh(User $actor): SubmissionStatusHistory
    {
        $history = (new SubmissionStatusHistory)->forceFill([
            'book_submission_id' => $this->submissionFor($this->applicant())->id,
            'actor_user_id' => $actor->id,
            'new_status' => SubmissionStatus::UnderReview,
            'note' => 'Catatan lama',
        ]);
        $history->save();

        return $history;
    }

    private function unggah(User $owner, $submission): string
    {
        return app(SubmissionDocumentService::class)->store(
            UploadedFile::fake()->create('ktp.pdf', 10, 'application/pdf'),
            $submission,
            $this->pdfRequirement(),
            $owner,
        )->stored_path;
    }
}
