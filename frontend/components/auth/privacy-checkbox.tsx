import Link from "next/link";

/** Kotak persetujuan kebijakan privasi (daftar & akun lama). */
export function PrivacyCheckbox({ errors }: { errors?: string[] }) {
  return (
    <div className="space-y-2">
      <label className="flex items-start gap-3 text-sm leading-relaxed">
        <input
          type="checkbox"
          name="accept_privacy"
          value="1"
          required
          aria-invalid={errors ? true : undefined}
          aria-describedby={errors ? "accept_privacy-error" : undefined}
          className="mt-1 size-4 shrink-0 accent-primary"
        />
        <span>
          Saya sudah membaca{" "}
          <Link
            href="/privasi"
            target="_blank"
            className="font-medium text-press-blue underline underline-offset-4"
          >
            kebijakan privasi
          </Link>{" "}
          dan setuju data serta dokumen saya diproses untuk pengajuan ISBN,
          termasuk disimpan di server luar negeri.
        </span>
      </label>
      {errors ? (
        <p id="accept_privacy-error" className="text-xs text-destructive">
          {errors[0]}
        </p>
      ) : null}
    </div>
  );
}
