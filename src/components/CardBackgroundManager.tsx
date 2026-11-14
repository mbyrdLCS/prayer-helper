"use client";

import { useActionState } from "react";
import {
  uploadCardBackground,
  deleteCardBackground,
  type BackgroundState,
} from "@/app/(main)/cards/actions";

const MONTHS = [
  "january", "february", "march", "april", "may", "june",
  "july", "august", "september", "october", "november", "december",
];

export type BackgroundItem = {
  id: number;
  monthKey: string;
  label: string | null;
  url: string;
};

export default function CardBackgroundManager({
  backgrounds,
  currentMonth,
}: {
  backgrounds: BackgroundItem[];
  currentMonth: string;
}) {
  const [state, action, pending] = useActionState<BackgroundState, FormData>(
    uploadCardBackground,
    null
  );

  return (
    <div className="card p-5 flex flex-col gap-4">
      <div>
        <h2 className="text-lg font-bold">Your own backgrounds</h2>
        <p className="text-sm text-muted max-w-2xl">
          Upload a full card design (border and all) and it becomes an extra
          Style choice above for the month you pick. The image is used exactly
          as-is, filling the whole card, with the names written on top — so use
          a light or faded picture. Landscape shaped like the card (about
          940×788) works best.
        </p>
      </div>

      <form action={action} className="flex flex-wrap items-end gap-3">
        <label className="text-sm font-semibold flex flex-col gap-1">
          Image
          <input
            type="file"
            name="image"
            required
            accept="image/jpeg,image/png,image/webp"
            className="rounded-lg border border-border bg-surface px-3 py-2 text-sm"
          />
        </label>
        <label className="text-sm font-semibold flex flex-col gap-1">
          For month
          <select
            name="month"
            defaultValue={currentMonth}
            className="rounded-lg border border-border bg-surface px-3 py-2 text-sm w-fit capitalize"
          >
            {MONTHS.map((m) => (
              <option key={m} value={m} className="capitalize">{m}</option>
            ))}
          </select>
        </label>
        <label className="text-sm font-semibold flex flex-col gap-1">
          Name (optional)
          <input
            name="label"
            maxLength={80}
            placeholder="e.g. Fall leaves"
            className="rounded-lg border border-border bg-surface px-3 py-2 text-sm"
          />
        </label>
        <button
          type="submit"
          disabled={pending}
          className="px-4 py-2 rounded-lg bg-primary text-white text-sm font-semibold hover:opacity-90 disabled:opacity-60"
        >
          {pending ? "Uploading…" : "⬆ Upload background"}
        </button>
      </form>
      {state?.error && <p className="text-sm text-primary">{state.error}</p>}

      {backgrounds.length > 0 && (
        <div className="flex flex-wrap gap-4">
          {backgrounds.map((bg) => (
            <div
              key={bg.id}
              className="flex flex-col gap-2 rounded-lg border border-border p-3 bg-surface w-44"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={bg.url}
                alt={bg.label || `${bg.monthKey} background`}
                className="w-full h-24 object-cover rounded-md border border-border"
              />
              <div className="text-xs">
                <div className="font-semibold capitalize">{bg.monthKey}</div>
                {bg.label && <div className="text-muted truncate">{bg.label}</div>}
              </div>
              <form
                action={deleteCardBackground.bind(null, bg.id)}
                onSubmit={(e) => {
                  if (!confirm("Delete this background? Cards using it go back to the built-in styles.")) {
                    e.preventDefault();
                  }
                }}
              >
                <button
                  type="submit"
                  className="w-full px-2 py-1.5 rounded-md border border-border text-xs font-semibold text-primary hover:bg-background"
                >
                  Delete
                </button>
              </form>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
