<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\Http;
use Throwable;

/**
 * Periksa kunci dan alamat pengirim Brevo tanpa mengirim email. Dijalankan
 * entrypoint saat boot agar salah konfigurasi langsung terlihat di log.
 */
class CheckMail extends Command
{
    protected $signature = 'mail:check';

    protected $description = 'Periksa konfigurasi pengiriman email';

    public function handle(): int
    {
        $mailer = (string) config('mail.default');

        if ($mailer !== 'brevo') {
            $this->info("Email memakai mailer \"{$mailer}\"; tidak ada yang diperiksa.");

            return self::SUCCESS;
        }

        $from = (string) config('mail.from.address');

        try {
            $response = Http::withHeaders(['api-key' => (string) config('services.brevo.key')])
                ->acceptJson()->timeout(10)
                ->get('https://api.brevo.com/v3/senders');
        } catch (Throwable $e) {
            $this->error('Email (brevo) GAGAL diperiksa: '.$e::class);

            return self::FAILURE;
        }

        if ($response->failed()) {
            $this->error("Email (brevo) GAGAL: HTTP {$response->status()} ".$response->json('message'));

            return self::FAILURE;
        }

        $verified = collect($response->json('senders'))
            ->contains(fn (array $s) => strcasecmp($s['email'] ?? '', $from) === 0 && ($s['active'] ?? false));

        if (! $verified) {
            $this->error('Email (brevo) GAGAL: MAIL_FROM_ADDRESS belum terverifikasi sebagai pengirim di Brevo.');

            return self::FAILURE;
        }

        $this->info('Email (brevo) siap dipakai.');

        return self::SUCCESS;
    }
}
