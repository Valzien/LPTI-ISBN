<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Disk dokumen pengajuan
    |--------------------------------------------------------------------------
    |
    | "local" menyimpan di storage/app/private (hilang saat container Render
    | gratis restart). "s3" memakai object storage kompatibel S3 lewat AWS_*.
    | Bucket wajib PRIVAT: isinya KTP dan naskah.
    |
    */

    'disk' => env('DOCUMENT_DISK', 'local'),

];
