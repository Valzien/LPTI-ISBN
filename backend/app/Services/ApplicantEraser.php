<?php

namespace App\Services;

use App\Models\BookSubmission;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Symfony\Component\HttpKernel\Exception\ServiceUnavailableHttpException;

/**
 * Hapus permanen seluruh data seorang pemohon atas permintaannya.
 *
 * Yang tersisa hanya catatan audit tanpa nama: ID akun, nomor pengajuan, dan
 * nomor ISBN yang sudah dicatat, sebagai bukti penghapusan dan arsip ISBN.
 */
class ApplicantEraser
{
    public function __construct(private readonly SubmissionDocumentService $documents) {}

    public function erase(User $applicant, User $actor): void
    {
        $applicant->tokens()->delete();

        $submissions = $applicant->submissions()->get();

        // Berkas lebih dulu: bila ada yang gagal, catatannya masih ada
        // sehingga penghapusan bisa diulang dan tidak ada berkas tertinggal.
        foreach ($submissions as $submission) {
            if ($this->documents->deleteFilesFor($submission) !== $submission->documents()->count()) {
                throw new ServiceUnavailableHttpException(
                    message: 'Sebagian dokumen gagal dihapus dari penyimpanan, jadi data belum dihapus. Silakan coba lagi sebentar lagi.',
                );
            }
        }

        DB::transaction(function () use ($applicant, $actor, $submissions): void {
            $submissions->each(fn (BookSubmission $submission) => DB::table('notifications')
                ->where('data', 'like', '%"submission_number":"'.$submission->submission_number.'"%')
                ->delete());

            $applicant->notifications()->delete();
            $applicant->auditLogs()->update(['ip_address' => null]);
            DB::table('password_reset_tokens')->where('email', $applicant->email)->delete();
            DB::table('sessions')->where('user_id', $applicant->id)->delete();

            $deletedId = $applicant->id;
            $applicant->delete();

            AuditLogger::log($actor, 'user.data_erased', null, [
                'deleted_user_id' => $deletedId,
                'submission_numbers' => $submissions->pluck('submission_number')->all(),
                'isbn_numbers' => $submissions->pluck('isbn_number')->filter()->values()->all(),
            ]);
        });
    }
}
