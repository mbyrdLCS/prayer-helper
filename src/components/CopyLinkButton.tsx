"use client";

import { useState } from "react";

/** Copies an app path as a full URL (built from the current origin). */
export default function CopyLinkButton({ path }: { path: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        await navigator.clipboard.writeText(
          new URL(path, window.location.origin).toString()
        );
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }}
      className="px-3 py-2 rounded-lg border border-border text-sm font-semibold text-primary hover:bg-background transition"
    >
      {copied ? "Copied!" : "Copy invite link"}
    </button>
  );
}
