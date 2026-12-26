<?php

use App\Http\Controllers\Api\V1\AdminAuditLogController;
use App\Http\Controllers\Api\V1\AdminDashboardController;
use App\Http\Controllers\Api\V1\AdminDocumentController;
use App\Http\Controllers\Api\V1\AdminDocumentRequirementController;
use App\Http\Controllers\Api\V1\AdminReportController;
use App\Http\Controllers\Api\V1\AdminStoreDashboardController;
use App\Http\Controllers\Api\V1\AdminStoreOrderController;
use App\Http\Controllers\Api\V1\AdminStoreProductController;
use App\Http\Controllers\Api\V1\AdminStoreReportController;
use App\Http\Controllers\Api\V1\AdminStoreShippingZoneController;
use App\Http\Controllers\Api\V1\AdminSubmissionController;
use App\Http\Controllers\Api\V1\AdminUserController;
use App\Http\Controllers\Api\V1\AuthController;
use App\Http\Controllers\Api\V1\DocumentRequirementController;
use App\Http\Controllers\Api\V1\NotificationController;
use App\Http\Controllers\Api\V1\PasswordResetController;
use App\Http\Controllers\Api\V1\PrivacyConsentController;
use App\Http\Controllers\Api\V1\StoreCartController;
use App\Http\Controllers\Api\V1\StoreCategoryController;
use App\Http\Controllers\Api\V1\StoreCheckoutController;
use App\Http\Controllers\Api\V1\StoreOrderController;
use App\Http\Controllers\Api\V1\StoreProductController;
use App\Http\Controllers\Api\V1\StoreSettingController;
use App\Http\Controllers\Api\V1\StoreShippingZoneController;
use App\Http\Controllers\Api\V1\StoreTrackController;
use App\Http\Controllers\Api\V1\SubmissionController;
use App\Http\Controllers\Api\V1\SubmissionDocumentController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| API Routes — prefix /api/v1 (docs/API.md)
|--------------------------------------------------------------------------
*/

Route::prefix('v1')->group(function () {
    Route::post('register', [AuthController::class, 'register'])->middleware('throttle:register');
    Route::post('login', [AuthController::class, 'login'])->middleware('throttle:login');
    Route::post('forgot-password', [PasswordResetController::class, 'sendLink'])->middleware('throttle:password-reset');
    Route::post('reset-password', [PasswordResetController::class, 'reset'])->middleware('throttle:password-reset');

    /*
    |--------------------------------------------------------------------------
    | Toko Unpam Press — publik (docs/TOKO.md §10)
    |--------------------------------------------------------------------------
    | Keranjang & checkout boleh diakses tamu. Keranjang tamu memakai header
    | X-Cart-Token; pesanan tamu memakai access_token pada query/header.
    */
    Route::prefix('store')->middleware('store.enabled')->group(function () {
        Route::get('products', [StoreProductController::class, 'index']);
        Route::get('products/{slug}', [StoreProductController::class, 'show']);
        Route::get('categories', [StoreCategoryController::class, 'index']);
        Route::get('shipping-zones', [StoreShippingZoneController::class, 'index']);
        Route::get('settings', [StoreSettingController::class, 'show']);
        Route::post('track', [StoreTrackController::class, 'store'])->middleware('throttle:store-track');

        Route::get('cart', [StoreCartController::class, 'index']);
        Route::post('cart/items', [StoreCartController::class, 'storeItem'])->middleware('throttle:store-cart');
        Route::patch('cart/items/{item}', [StoreCartController::class, 'updateItem'])->middleware('throttle:store-cart');
        Route::delete('cart/items/{item}', [StoreCartController::class, 'destroyItem'])->middleware('throttle:store-cart');
        Route::delete('cart', [StoreCartController::class, 'clear']);

        Route::post('checkout', [StoreCheckoutController::class, 'store'])->middleware('throttle:store-checkout');

        Route::get('orders/{orderNumber}', [StoreOrderController::class, 'show']);
        Route::post('orders/{orderNumber}/cancel', [StoreOrderController::class, 'cancel']);
        Route::post('orders/{orderNumber}/complete', [StoreOrderController::class, 'complete']);
        Route::post('orders/{orderNumber}/payment-proof', [StoreOrderController::class, 'uploadProof'])
            ->middleware('throttle:store-proof');
        Route::get('payments/{payment}/proof', [StoreOrderController::class, 'downloadProof']);
    });

    Route::middleware('auth:sanctum')->group(function () {
        Route::get('me', [AuthController::class, 'me']);
        Route::put('me', [AuthController::class, 'update']);
        Route::post('me/privacy', [PrivacyConsentController::class, 'store']);
        Route::post('logout', [AuthController::class, 'logout']);

        // Riwayat pesanan toko milik akun yang login.
        Route::get('store/orders', [StoreOrderController::class, 'index'])->middleware('store.enabled');

        // Pengajuan & dokumen (docs/API.md §3.2 — Tahap 5).
        Route::get('document-requirements', [DocumentRequirementController::class, 'index']);

        Route::get('submissions', [SubmissionController::class, 'index']);
        Route::get('submissions/stats', [SubmissionController::class, 'stats']);
        Route::post('submissions', [SubmissionController::class, 'store']);
        Route::get('submissions/{submission}', [SubmissionController::class, 'show']);
        Route::put('submissions/{submission}', [SubmissionController::class, 'update']);
        Route::delete('submissions/{submission}', [SubmissionController::class, 'destroy']);
        Route::post('submissions/{submission}/submit', [SubmissionController::class, 'submit']);
        Route::post('submissions/{submission}/resubmit', [SubmissionController::class, 'resubmit']);
        Route::get('submissions/{submission}/history', [SubmissionController::class, 'history']);
        Route::post('submissions/{submission}/documents', [SubmissionDocumentController::class, 'store']);
        Route::delete('submissions/{submission}/documents/{document}', [SubmissionDocumentController::class, 'destroy']);
        Route::get('documents/{document}/preview', [SubmissionDocumentController::class, 'preview']);

        // Notifikasi dalam aplikasi (docs/API.md §3.3 — Tahap 7).
        Route::get('notifications', [NotificationController::class, 'index']);
        Route::patch('notifications/read-all', [NotificationController::class, 'readAll']);
        Route::patch('notifications/{id}/read', [NotificationController::class, 'markRead']);

        // Verifikasi admin (docs/API.md §3.4 — Tahap 6): wajib role admin.
        Route::prefix('admin')->middleware('admin')->group(function () {
            Route::get('dashboard', [AdminDashboardController::class, 'index']);
            Route::get('submissions', [AdminSubmissionController::class, 'index']);
            Route::get('submissions/{submission}', [AdminSubmissionController::class, 'show']);
            Route::post('submissions/{submission}/start-review', [AdminSubmissionController::class, 'startReview']);
            Route::post('submissions/{submission}/request-revision', [AdminSubmissionController::class, 'requestRevision']);
            Route::post('submissions/{submission}/approve', [AdminSubmissionController::class, 'approve']);
            Route::post('submissions/{submission}/reject', [AdminSubmissionController::class, 'reject']);
            Route::post('submissions/{submission}/submit-to-perpusnas', [AdminSubmissionController::class, 'submitToPerpusnas']);
            Route::post('submissions/{submission}/record-isbn', [AdminSubmissionController::class, 'recordIsbn']);
            Route::patch('documents/{document}/review', [AdminDocumentController::class, 'review']);
            Route::get('documents/{document}/download', [AdminDocumentController::class, 'download']);

            // Notifikasi, laporan, audit, pemohon, persyaratan & akun
            // (docs/API.md §3.4 — Tahap 7).
            Route::get('pemohon', [AdminUserController::class, 'applicants']);
            Route::get('reports/submissions', [AdminReportController::class, 'submissions']);
            Route::get('reports/submissions.csv', [AdminReportController::class, 'submissionsCsv']);
            Route::get('audit-log', [AdminAuditLogController::class, 'index']);
            Route::apiResource('document-requirements', AdminDocumentRequirementController::class)
                ->except(['show']);
            Route::apiResource('users', AdminUserController::class)
                ->only(['index', 'store', 'show', 'update', 'destroy'])
                ->middleware('super_admin');
            Route::delete('users/{user}/data', [AdminUserController::class, 'eraseData'])
                ->middleware('super_admin');

            // ---------------------------------------------------------------
            // Toko Unpam Press — kelola katalog, pesanan, ongkir, laporan.
            // ---------------------------------------------------------------
            Route::prefix('store')->middleware('store.enabled')->group(function () {
                Route::get('dashboard', [AdminStoreDashboardController::class, 'index']);

                Route::get('products', [AdminStoreProductController::class, 'index']);
                Route::get('products/{product}', [AdminStoreProductController::class, 'show']);
                Route::post('products', [AdminStoreProductController::class, 'store']);
                Route::put('products/{product}', [AdminStoreProductController::class, 'update']);
                Route::delete('products/{product}', [AdminStoreProductController::class, 'destroy']);
                Route::post('products/{product}/cover', [AdminStoreProductController::class, 'uploadCover']);

                Route::get('orders', [AdminStoreOrderController::class, 'index']);
                Route::get('orders/{order}', [AdminStoreOrderController::class, 'show']);
                Route::post('orders/{order}/verify-payment', [AdminStoreOrderController::class, 'verifyPayment']);
                Route::post('orders/{order}/reject-payment', [AdminStoreOrderController::class, 'rejectPayment']);
                Route::post('orders/{order}/process', [AdminStoreOrderController::class, 'process']);
                Route::post('orders/{order}/ship', [AdminStoreOrderController::class, 'ship']);
                Route::post('orders/{order}/complete', [AdminStoreOrderController::class, 'complete']);
                Route::post('orders/{order}/cancel', [AdminStoreOrderController::class, 'cancel']);

                Route::apiResource('shipping-zones', AdminStoreShippingZoneController::class)
                    ->except(['show']);

                Route::get('reports/sales', [AdminStoreReportController::class, 'sales']);
                Route::get('reports/sales.csv', [AdminStoreReportController::class, 'salesCsv']);
            });
        });
    });
});
