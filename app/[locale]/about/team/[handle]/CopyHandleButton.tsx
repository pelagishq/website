"use client";

import {useState} from "react";

type Props = {
  value: string;
  label?: string;
};

export function CopyHandleButton({value, label = "Copy"}: Props) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="inline-flex items-center gap-1.5 rounded-full bg-white/[0.03] border border-white/10 px-3 py-1 text-xs font-mono text-[#b8b8b8] hover:text-white hover:border-[var(--accent-cyan)]/40 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-cyan)]"
    >
      <span>{copied ? "Copied" : label}</span>
    </button>
  );
}