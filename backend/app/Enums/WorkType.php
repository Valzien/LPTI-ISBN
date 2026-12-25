<?php

namespace App\Enums;

/**
 * Jenis karya untuk cek kelayakan ISBN di awal pengajuan.
 *
 * Jenis yang tidak layak mengikuti siaran pers Perpusnas tentang Peraturan
 * Perpusnas 11/2025: laporan penelitian, skripsi/tesis/disertasi, panduan
 * praktikum, dan dokumen internal. Selaraskan dengan frontend/lib/work-type.ts.
 */
enum WorkType: string
{
    case Textbook = 'textbook';
    case Reference = 'reference';
    case Nonfiction = 'nonfiction';
    case Fiction = 'fiction';
    case Other = 'other';
    case Thesis = 'thesis';
    case ResearchReport = 'research_report';
    case PracticumGuide = 'practicum_guide';
    case InternalDocument = 'internal_document';

    public function label(): string
    {
        return match ($this) {
            self::Textbook => 'Buku ajar / buku teks',
            self::Reference => 'Buku referensi / monograf',
            self::Nonfiction => 'Buku nonfiksi umum',
            self::Fiction => 'Buku fiksi / sastra',
            self::Other => 'Buku lain untuk umum',
            self::Thesis => 'Skripsi, tesis, atau disertasi',
            self::ResearchReport => 'Laporan penelitian',
            self::PracticumGuide => 'Panduan praktikum',
            self::InternalDocument => 'Dokumen internal',
        };
    }

    public function isEligible(): bool
    {
        return ! in_array($this, [
            self::Thesis,
            self::ResearchReport,
            self::PracticumGuide,
            self::InternalDocument,
        ], true);
    }
}
