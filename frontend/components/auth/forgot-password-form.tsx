"use client";

import Link from "next/link";
import { useActionState, useState } from "react";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { forgotPasswordAction, type AuthFormState } from "@/lib/actions";

const initialState: AuthFormState = { ok: false, message: "" };

export function ForgotPasswordForm() {
  const [state, formAction, pending] = useActionState(
    forgotPasswordAction,
    initialState,
  );
  const [email, setEmail] = useState("");

  if (state.ok) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-xl">Cek email kamu</CardTitle>
          <CardDescription role="status">
            Kalau <span className="font-medium break-all">{email}</span>{" "}
            terdaftar, link untuk membuat password baru sudah dikirim. Link
            berlaku 60 menit.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Belum masuk? Tunggu beberapa menit dan cek folder spam.
          </p>
          <Button
            variant="outline"
            className="w-full"
            render={<Link href="/masuk" />}
          >
            Kembali ke halaman masuk
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl">Lupa password</CardTitle>
        <CardDescription>
          Isi email akunmu. Kami kirimkan link untuk membuat password baru.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form action={formAction} className="space-y-4">
          {state.message ? (
            <Alert variant="destructive">
              <AlertDescription>{state.message}</AlertDescription>
            </Alert>
          ) : null}

          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="nama@contoh.com"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              aria-invalid={state.fieldErrors?.email ? true : undefined}
            />
            {state.fieldErrors?.email?.map((err) => (
              <p key={err} className="text-xs text-destructive">
                {err}
              </p>
            ))}
          </div>

          <div className="flex flex-col gap-2 pt-2">
            <Button type="submit" className="w-full" disabled={pending}>
              {pending ? "Mengirim..." : "Kirim link"}
            </Button>
            <Button
              variant="ghost"
              className="w-full"
              render={<Link href="/masuk" />}
            >
              Kembali ke halaman masuk
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
