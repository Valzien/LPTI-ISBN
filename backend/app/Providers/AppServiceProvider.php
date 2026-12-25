<?php

namespace App\Providers;

use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;
use Illuminate\Support\Str;
use Symfony\Component\HttpClient\HttpClient;
use Symfony\Component\Mailer\Bridge\Brevo\Transport\BrevoTransportFactory;
use Symfony\Component\Mailer\Transport\Dsn;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        Mail::extend('brevo', fn () => (new BrevoTransportFactory(
            client: HttpClient::create(['timeout' => 15]),
        ))->create(new Dsn('brevo+api', 'default', (string) config('services.brevo.key'))));

        // Rate limit endpoint sensitif (master prompt §5.1 & §9):
        // login 5/menit per email+IP, registrasi 3/menit per IP.
        RateLimiter::for('login', function (Request $request) {
            $key = Str::transliterate(Str::lower((string) $request->input('email'))).'|'.$request->ip();

            return Limit::perMinute(5)->by($key);
        });

        RateLimiter::for('register', function (Request $request) {
            return Limit::perMinute(3)->by($request->ip());
        });

        // Per email, ditambah batas per IP yang longgar: lewat BFF banyak
        // pengguna bisa tercatat memakai IP yang sama.
        RateLimiter::for('password-reset', function (Request $request) {
            $email = Str::transliterate(Str::lower((string) $request->input('email')));

            return [
                Limit::perMinute(5)->by('email|'.$request->path().'|'.$email),
                Limit::perMinute(30)->by('ip|'.$request->ip()),
            ];
        });

        // Toko: cegah spam keranjang/checkout/bukti bayar & tebak nomor pesanan.
        RateLimiter::for('store-cart', function (Request $request) {
            return Limit::perMinute(60)->by($request->header('X-Cart-Token') ?: $request->ip());
        });

        RateLimiter::for('store-checkout', function (Request $request) {
            return Limit::perMinute(10)->by($request->ip());
        });

        RateLimiter::for('store-proof', function (Request $request) {
            return Limit::perMinute(10)->by($request->ip());
        });

        RateLimiter::for('store-track', function (Request $request) {
            return Limit::perMinute(10)->by($request->ip());
        });
    }
}
