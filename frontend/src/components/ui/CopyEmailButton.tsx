"use client";

import { useEffect, useRef, useState } from "react";

import { Check } from "./Icons";

type CopyEmailButtonProps = {
  email: string;
  className?: string;
};

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Fallback for browsers or contexts without the async clipboard API.
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand("copy");
    area.remove();
    return ok;
  }
}

export function CopyEmailButton({ email, className = "btn btn-glass btn-lg" }: CopyEmailButtonProps) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  async function handleClick() {
    if (await copyText(email)) {
      setCopied(true);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 1800);
    }
  }

  return (
    <button type="button" className={className} onClick={handleClick} aria-live="polite">
      {copied ? (
        <>
          <Check size={16} /> Copied
        </>
      ) : (
        "Copy email"
      )}
    </button>
  );
}
