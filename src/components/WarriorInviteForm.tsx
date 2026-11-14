"use client";

import { useRef } from "react";
import { useActionState } from "react";
import { createWarriorInvite, type WarriorInviteState } from "@/app/(main)/warriors/actions";

export default function WarriorInviteForm() {
  const formRef = useRef<HTMLFormElement>(null);
  const [state, action, pending] = useActionState<WarriorInviteState, FormData>(
    async (prev, formData) => {
      const result = await createWarriorInvite(prev, formData);
      if (!result?.error) formRef.current?.reset();
      return result;
    },
    null
  );

  return (
    <form ref={formRef} action={action} className="flex flex-col gap-3">
      <div className="flex flex-col sm:flex-row gap-3">
        <input
          name="name"
          placeholder="Their name (optional)"
          className="flex-1 rounded-lg border border-border bg-surface px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
        />
        <input
          name="email"
          type="email"
          placeholder="Their email (optional)"
          className="flex-1 rounded-lg border border-border bg-surface px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
        />
      </div>
      {state?.error && <p className="text-sm text-primary">{state.error}</p>}
      <button
        type="submit"
        disabled={pending}
        className="self-start px-5 py-3 rounded-lg bg-primary text-white font-semibold hover:opacity-90 disabled:opacity-60"
      >
        {pending ? "Creating invite…" : "Create invite"}
      </button>
      <p className="text-xs text-muted">
        Add an email and we&apos;ll send the invite for you — or leave it blank
        and share the link yourself.
      </p>
    </form>
  );
}
