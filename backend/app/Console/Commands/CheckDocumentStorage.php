<?php

namespace App\Console\Commands;

use App\Services\SubmissionDocumentService;
use Illuminate\Console\Command;
use Illuminate\Support\Str;
use Throwable;

/**
 * Uji tulis, baca, dan hapus di disk dokumen. Dijalankan entrypoint saat boot
 * supaya kunci atau bucket yang salah langsung terlihat di log, bukan saat
 * pemohon mengunggah.
 */
class CheckDocumentStorage extends Command
{
    protected $signature = 'documents:check';

    protected $description = 'Uji penyimpanan dokumen pengajuan (tulis, baca, hapus)';

    public function handle(): int
    {
        $name = (string) config('documents.disk');
        $path = 'health/'.Str::uuid().'.txt';

        try {
            $disk = SubmissionDocumentService::disk();
            $ok = $disk->put($path, 'ok') && $disk->get($path) === 'ok' && $disk->delete($path);
        } catch (Throwable $e) {
            report($e);
            $ok = false;
        }

        if (! $ok) {
            $this->error("Penyimpanan dokumen ({$name}) GAGAL diuji. Periksa DOCUMENT_DISK dan AWS_*.");

            return self::FAILURE;
        }

        $this->info("Penyimpanan dokumen ({$name}) berfungsi.");

        return self::SUCCESS;
    }
}
