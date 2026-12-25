"use client";

import { Trash2 } from "lucide-react";
import { useActionState } from "react";

import {
  deleteSubmissionAction,
  type SubmissionFormState,
} from "@/lib/actions";
import { Button } from "@/components/ui/button";

const initialState: SubmissionFormState = { ok: false, message: "" };

/**
 * Tombol hapus draft dengan konfirmasi browser — Server Action
 * DELETE /api/v1/submissions/{id} (hanya status Draft yang boleh dihapus).
 */
export function DeleteSubmissionButton({ submissionId }: { submissionId: number }) {
  const [state, formAction, pending] = useActionState(
    deleteSubmissionAction,
    initialState,
  );

  return (
    <form
      action={formAction}
      onSubmit={(event) => {
        const yakin = confirm(
          "Hapus pengajuan draft ini beserta seluruh dokumennya? Tindakan tidak dapat dibatalkan.",
        );

        if (!yakin) {
          event.preventDefault();
        }
      }}
    >
      <input type="hidden" name="id" value={submissionId} />
      <Button
        type="submit"
        variant="outline"
        size="sm"
        className="text-destructive"
        disabled={pending}
      >
        <Trash2 />
        {pending ? "Menghapus..." : "Hapus Draft"}
      </Button>
      {state.message ? (
        <p role="alert" className="mt-1 max-w-64 text-xs text-destructive">
          {state.message}
        </p>
      ) : null}
    </form>
  );
}
