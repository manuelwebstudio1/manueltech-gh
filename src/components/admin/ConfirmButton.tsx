"use client";

import { useState } from "react";

export function ConfirmButton({
  label,
  message,
  className,
}: {
  label: string;
  message: string;
  className?: string;
}) {
  const [pending, setPending] = useState(false);

  return (
    <button
      type="submit"
      className={className}
      disabled={pending}
      onClick={(event) => {
        if (!window.confirm(message)) {
          event.preventDefault();
          return;
        }
        setPending(true);
      }}
    >
      {pending ? "Working…" : label}
    </button>
  );
}
