<?php

namespace App\Services;

use App\Enums\DocumentReviewStatus;
use App\Models\BookSubmission;
use App\Models\DocumentRequirement;
use App\Models\SubmissionDocument;
use App\Models\User;
use Illuminate\Filesystem\FilesystemAdapter;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Symfony\Component\HttpKernel\Exception\ServiceUnavailableHttpException;

/**
 * Penyimpanan dokumen pengajuan pada disk PRIVAT (config/documents.php).
 *
 * Berkas tidak pernah diekspos ke publik — hanya dapat diakses lewat
 * endpoint terotorisasi (docs/API.md §3.2 preview).
 */
class SubmissionDocumentService
{
    /** Disk privat tempat dokumen disimpan (config/documents.php). */
    public static function disk(): FilesystemAdapter
    {
        return Storage::disk((string) config('documents.disk'));
    }

    /**
     * Persyaratan aktif berstatus WAJIB yang belum terpenuhi pada pengajuan ini.
     * Dokumen yang ditolak verifikator tidak dihitung: harus ada penggantinya.
     *
     * @return Collection<int, DocumentRequirement>
     */
    public function missingRequiredRequirements(BookSubmission $submission): Collection
    {
        $fulfilledIds = $submission->documents()
            ->where('review_status', '!=', DocumentReviewStatus::Rejected->value)
            ->pluck('document_requirement_id')
            ->filter()
            ->values();

        return DocumentRequirement::query()
            ->where('is_active', true)
            ->where('is_required', true)
            ->whereNotIn('id', $fulfilledIds->all())
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get();
    }

    /**
     * Simpan berkas ke disk privat lalu buat catatan dokumennya.
     */
    public function store(
        UploadedFile $file,
        BookSubmission $submission,
        DocumentRequirement $requirement,
        User $uploader,
    ): SubmissionDocument {
        $path = self::disk()->putFile(sprintf('submissions/%d', $submission->id), $file);

        if ($path === false) {
            throw new ServiceUnavailableHttpException(message: 'Berkas gagal disimpan. Silakan coba lagi sebentar lagi.');
        }

        // Kolom foreign key diisi eksplisit (konvensi model: tidak mass-assignable).
        $document = new SubmissionDocument([
            'original_filename' => Str::limit($file->getClientOriginalName(), 200, ''),
            'stored_path' => $path,
            'mime_type' => (string) $file->getMimeType(),
            'file_size' => (int) $file->getSize(),
            'review_status' => DocumentReviewStatus::Pending,
        ]);

        $document->book_submission_id = $submission->id;
        $document->document_requirement_id = $requirement->id;
        $document->uploaded_by = $uploader->id;
        $document->save();

        return $document;
    }

    /**
     * Hapus berkas + record satu dokumen.
     */
    public function delete(SubmissionDocument $document): void
    {
        self::disk()->delete($document->stored_path);

        $document->delete();
    }

    /**
     * Hapus seluruh berkas milik pengajuan (sebelum record-nya ter-cascade
     * saat pengajuan dihapus — mencegah file orphan).
     *
     * @return int jumlah berkas yang dihapus
     */
    public function deleteFilesFor(BookSubmission $submission): int
    {
        $deleted = 0;
        $disk = self::disk();

        foreach ($submission->documents()->pluck('stored_path') as $path) {
            if ($disk->delete($path)) {
                $deleted++;
            }
        }

        return $deleted;
    }
}
