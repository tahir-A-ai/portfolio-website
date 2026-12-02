"use client";

/**
 * Runs a tiny script during HTML parsing, before first paint (see the Next.js
 * "preventing flash before hydration" guide). The type switch stops React from
 * warning about rendering <script> on the client.
 */
export function InlineScript({ html }: { html: string }) {
  return (
    <script
      type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
