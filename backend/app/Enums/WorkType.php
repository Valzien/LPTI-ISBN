<?php

namespace App\Enums;

/**
 * Jenis karya untuk cek kelayakan ISBN di awal pengajuan.
 *
 * Jenis yang tidak layak mengikuti siaran pers Perpusnas tentang Peraturan
 * Perpusnas 11/2025 dan daftar terbitan perguruan tinggi di halaman Info ISBN
 * (isbn.perpusnas.go.id). Selaraskan dengan frontend/lib/work-type.ts.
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
    case Diktat = 'diktat';
    case Coursework = 'coursework';
    case BookChapter = 'book_chapter';
    case PolicyBrief = 'policy_brief';
    case Periodical = 'periodical';

    public function label(): string
    {
        return match ($this) {
            self::Textbook => 'Buku ajar / buku teks',
            self::Reference => 'Buku referensi / monograf',
            self::Nonfiction => 'Buku nonfiksi umum',
            self::Fiction => 'Buku fiksi / sastra',
            self::Other => 'Buku lain untuk umum',
            self::Thesis => 'Skripsi, tesis, disertasi, atau tugas akhir',
            self::ResearchReport => 'Laporan penelitian',
            self::PracticumGuide => 'Modul atau panduan praktikum',
            self::InternalDocument => 'Dokumen internal',
            self::Diktat => 'Diktat',
            self::Coursework => 'Tugas kuliah atau laporan KKN',
            self::BookChapter => 'Satu bab buku (book chapter)',
            self::PolicyBrief => 'Policy brief atau policy paper',
            self::Periodical => 'Majalah, jurnal, atau prosiding berkala',
        };
    }

    public function isEligible(): bool
    {
        return ! in_array($this, [
            self::Thesis,
            self::ResearchReport,
            self::PracticumGuide,
            self::InternalDocument,
            self::Diktat,
            self::Coursework,
            self::BookChapter,
            self::PolicyBrief,
            self::Periodical,
        ], true);
    }
}
