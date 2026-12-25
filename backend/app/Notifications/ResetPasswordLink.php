<?php

namespace App\Notifications;

use App\Models\User;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldBeEncrypted;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

/**
 * Link atur ulang password. Dienkripsi di antrean karena memuat token.
 */
class ResetPasswordLink extends Notification implements ShouldBeEncrypted, ShouldQueue
{
    use Queueable;

    public int $tries = 3;

    /** @var array<int, int> */
    public array $backoff = [30, 120];

    public function __construct(private readonly string $token) {}

    /**
     * @return array<int, string>
     */
    public function via(object $notifiable): array
    {
        return ['mail'];
    }

    public function toMail(User $notifiable): MailMessage
    {
        $menit = config('auth.passwords.'.config('auth.defaults.passwords').'.expire');

        return (new MailMessage)
            ->subject('Atur ulang password LPTI-ISBN')
            ->view(['emails.pesan', 'emails.pesan-teks'], [
                'nama' => $notifiable->name,
                'judul' => 'Atur ulang password',
                'isi' => 'Kami menerima permintaan untuk mengatur ulang password akunmu. Klik tombol di bawah untuk membuat password baru.',
                'tombol' => 'Buat password baru',
                'url' => $this->url($notifiable),
                'catatan' => "Link ini berlaku {$menit} menit. Kalau kamu tidak meminta ini, abaikan saja email ini; password-mu tidak berubah.",
            ]);
    }

    /** Alamat selalu dari konfigurasi, tidak pernah dari request. */
    public function url(User $notifiable): string
    {
        return config('app.frontend_url').'/atur-ulang-password?'.http_build_query([
            'token' => $this->token,
            'email' => $notifiable->getEmailForPasswordReset(),
        ]);
    }
}
