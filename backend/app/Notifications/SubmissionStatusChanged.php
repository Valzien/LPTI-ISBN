<?php

namespace App\Notifications;

use App\Enums\SubmissionStatus;
use App\Models\BookSubmission;
use App\Models\User;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

/**
 * Notifikasi perubahan status pengajuan (master prompt §5.8).
 *
 * Kanal database langsung tersimpan; email lewat antrean, sehingga gangguan
 * layanan email tidak pernah menggagalkan perubahan status.
 */
class SubmissionStatusChanged extends Notification implements ShouldQueue
{
    use Queueable;

    public int $tries = 3;

    /** @var array<int, int> */
    public array $backoff = [60, 300];

    public bool $deleteWhenMissingModels = true;

    public function __construct(
        public readonly BookSubmission $submission,
        public readonly SubmissionStatus $newStatus,
        public readonly ?string $note = null,
    ) {}

    /**
     * @return array<int, string>
     */
    public function via(object $notifiable): array
    {
        $dikirimEmail = config('mail.active') && ! in_array(
            $this->newStatus,
            [SubmissionStatus::Draft, SubmissionStatus::UnderReview],
            true,
        );

        return $dikirimEmail ? ['database', 'mail'] : ['database'];
    }

    /**
     * Notifikasi dasbor tidak menunggu antrean.
     *
     * @return array<string, string>
     */
    public function viaConnections(): array
    {
        return ['database' => 'sync'];
    }

    public function toMail(User $notifiable): MailMessage
    {
        [$title, $message] = $this->tulisPesan();
        $path = $notifiable->hasAdminPrivileges() ? '/admin/pengajuan/' : '/isbn/pengajuan/';

        return (new MailMessage)
            ->subject($title.' ('.$this->submission->submission_number.')')
            ->view(['emails.pesan', 'emails.pesan-teks'], [
                'nama' => $notifiable->name,
                'judul' => $title,
                'isi' => $message,
                'tombol' => 'Lihat pengajuan',
                'url' => config('app.frontend_url').$path.$this->submission->id,
                'catatan' => 'Email ini dikirim otomatis karena status pengajuan berubah.',
            ]);
    }

    /**
     * Muatan notifikasi yang disimpan di kolom `data`.
     *
     * @return array<string, mixed>
     */
    public function toDatabase(object $notifiable): array
    {
        [$title, $message] = $this->tulisPesan();

        return [
            'title' => $title,
            'message' => $message,
            'submission_id' => $this->submission->id,
            'submission_number' => $this->submission->submission_number,
            'status' => $this->newStatus->value,
            'status_label' => $this->newStatus->label(),
        ];
    }

    /**
     * Judul & isi pesan Bahasa Indonesia per status tujuan.
     *
     * @return array{0: string, 1: string}
     */
    private function tulisPesan(): array
    {
        $judul = $this->submission->title;
        $nomor = $this->submission->submission_number;

        return match ($this->newStatus) {
            SubmissionStatus::Draft => [
                'Pengajuan dibuat',
                'Pengajuan "'.$judul.'" ('.$nomor.') tersimpan sebagai draft. Lengkapi data & dokumen lalu ajukan.',
            ],
            SubmissionStatus::Submitted,
            SubmissionStatus::Resubmitted => [
                'Pengajuan baru menunggu pemeriksaan',
                'Pengajuan "'.$judul.'" ('.$nomor.') menunggu pemeriksaan verifikator.',
            ],
            SubmissionStatus::UnderReview => [
                'Pengajuan sedang diperiksa',
                'Pengajuan "'.$judul.'" ('.$nomor.') sedang berada dalam pemeriksaan verifikator.',
            ],
            SubmissionStatus::NeedsRevision => [
                'Pengajuan perlu direvisi',
                'Pengajuan "'.$judul.'" dikembalikan untuk direvisi. Catatan: '.($this->note ?? '-'),
            ],
            SubmissionStatus::ApprovedForProcessing => [
                'Pengajuan disetujui untuk diproses',
                'Pengajuan "'.$judul.'" disetujui untuk diproses. Nomor ISBN dicatat setelah sah ditetapkan pihak berwenang.',
            ],
            SubmissionStatus::Rejected => [
                'Pengajuan ditolak',
                'Pengajuan "'.$judul.'" ditolak. Alasan: '.($this->note ?? '-'),
            ],
            SubmissionStatus::SubmittedToPerpusnas => [
                'Pengajuan dikirim ke Perpusnas',
                'Pengajuan "'.$judul.'" sudah diajukan ke Perpusnas. Tinggal menunggu nomor ISBN ditetapkan.',
            ],
            SubmissionStatus::IsbnAssigned => [
                'Nomor ISBN telah dicatat',
                'Nomor ISBN '.($this->submission->isbn_number ?? '-').' telah dicatat pada pengajuan "'.$judul.'".',
            ],
        };
    }
}
