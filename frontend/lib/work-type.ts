/**
 * Jenis karya untuk cek kelayakan ISBN di formulir data buku.
 *
 * WAJIB selaras dengan backend/app/Enums/WorkType.php; backend tetap
 * memvalidasi ulang.
 */
export interface WorkTypeOption {
  value: string;
  label: string;
  eligible: boolean;
}

export const WORK_TYPES: WorkTypeOption[] = [
  { value: "textbook", label: "Buku ajar / buku teks", eligible: true },
  { value: "reference", label: "Buku referensi / monograf", eligible: true },
  { value: "nonfiction", label: "Buku nonfiksi umum", eligible: true },
  { value: "fiction", label: "Buku fiksi / sastra", eligible: true },
  { value: "other", label: "Buku lain untuk umum", eligible: true },
  { value: "thesis", label: "Skripsi, tesis, disertasi, atau tugas akhir", eligible: false },
  { value: "research_report", label: "Laporan penelitian", eligible: false },
  { value: "practicum_guide", label: "Modul atau panduan praktikum", eligible: false },
  { value: "internal_document", label: "Dokumen internal", eligible: false },
  { value: "diktat", label: "Diktat", eligible: false },
  { value: "coursework", label: "Tugas kuliah atau laporan KKN", eligible: false },
  { value: "book_chapter", label: "Satu bab buku (book chapter)", eligible: false },
  { value: "policy_brief", label: "Policy brief atau policy paper", eligible: false },
  { value: "periodical", label: "Majalah, jurnal, atau prosiding berkala", eligible: false },
];

/** Alasan karya belum bisa diajukan; null bila layak atau belum dijawab. */
export function alasanTidakLayak(
  workType: string,
  isPublic: string,
): string | null {
  const jenis = WORK_TYPES.find((item) => item.value === workType);

  if (jenis && !jenis.eligible) {
    return `${jenis.label} tidak dapat diajukan karena tidak diberi ISBN oleh Perpusnas.`;
  }

  if (isPublic === "0") {
    return "Hanya buku yang disebarluaskan untuk umum yang dapat diajukan ISBN.";
  }

  return null;
}
