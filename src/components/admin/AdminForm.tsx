"use client";

import { useActionState, useEffect } from "react";
import { toast } from "@/components/admin/Toaster";

type ActionResult = { ok: boolean; message?: string } | void;

export function AdminForm({
  action,
  children,
  className,
}: {
  action: (formData: FormData) => Promise<ActionResult>;
  children: React.ReactNode;
  className?: string;
}) {
  const [state, formAction] = useActionState(
    async (_previous: ActionResult | null, formData: FormData): Promise<ActionResult> => {
      return (await action(formData)) ?? { ok: true as const };
    },
    null,
  );

  useEffect(() => {
    if (!state || typeof state !== "object") {
      return;
    }

    if (state.ok) {
      toast("Saved");
      return;
    }

    toast(state.message || "Could not save those changes.", "error");
  }, [state]);

  return (
    <form action={formAction} className={className}>
      {children}
    </form>
  );
}
