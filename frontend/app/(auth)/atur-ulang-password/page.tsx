import type { Metadata } from "next";

import { ResetPasswordForm } from "@/components/auth/reset-password-form";

// Token ada di alamat halaman: jangan ikut terkirim sebagai referrer.
export const metadata: Metadata = {
  title: "Atur Ulang Password",
  referrer: "no-referrer",
  robots: { index: false },
};

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{
    token?: string | string[];
    email?: string | string[];
  }>;
}) {
  const { token, email } = await searchParams;

  return (
    <div className="mx-auto flex w-full max-w-md flex-col px-4 py-16 sm:py-24">
      <ResetPasswordForm
        token={typeof token === "string" ? token : ""}
        email={typeof email === "string" ? email : ""}
      />
    </div>
  );
}
