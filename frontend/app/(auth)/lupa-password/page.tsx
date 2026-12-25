import { ForgotPasswordForm } from "@/components/auth/forgot-password-form";

export const metadata = { title: "Lupa Password" };

export default function ForgotPasswordPage() {
  return (
    <div className="mx-auto flex w-full max-w-md flex-col px-4 py-16 sm:py-24">
      <ForgotPasswordForm />
    </div>
  );
}
