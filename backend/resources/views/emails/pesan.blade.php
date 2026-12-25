<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>{{ $judul }}</title>
</head>
<body style="margin:0;padding:24px 12px;background:#f4f4f2;font-family:Arial,Helvetica,sans-serif;color:#1f2933;">
    <div style="max-width:520px;margin:0 auto;background:#ffffff;border:1px solid #e2e2de;border-radius:8px;padding:28px 24px;">
        <p style="margin:0 0 20px;font-size:14px;font-weight:bold;">LPTI-ISBN</p>
        <h1 style="margin:0 0 16px;font-size:20px;line-height:1.35;">{{ $judul }}</h1>
        <p style="margin:0 0 12px;font-size:15px;line-height:1.6;">Halo {{ $nama }},</p>
        <p style="margin:0 0 24px;font-size:15px;line-height:1.6;white-space:pre-line;">{{ $isi }}</p>
        <p style="margin:0 0 24px;">
            <a href="{{ $url }}" style="display:inline-block;background:#1b66b8;color:#ffffff;text-decoration:none;font-size:15px;font-weight:bold;padding:12px 20px;border-radius:6px;">{{ $tombol }}</a>
        </p>
        <p style="margin:0 0 16px;font-size:13px;line-height:1.6;color:#52606d;">{{ $catatan }}</p>
        <p style="margin:0;font-size:13px;line-height:1.6;color:#52606d;">Tombol tidak bisa diklik? Salin alamat ini ke browser:<br><span style="word-break:break-all;">{{ $url }}</span></p>
    </div>
</body>
</html>
