import type { Metadata, Viewport } from "next";
import { Onest, Unbounded } from "next/font/google";

import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { InlineScript } from "@/components/ui/InlineScript";
import { SilverDefs } from "@/components/ui/SilverDefs";
import { site } from "@/lib/content";

import "./globals.css";

const unbounded = Unbounded({
  variable: "--font-unbounded",
  subsets: ["latin"],
  display: "swap",
});

// Body text: "optional" avoids a late font swap repainting paragraphs on slow
// connections (the swap would delay Largest Contentful Paint). The font is
// preloaded, so on normal connections Onest is used from the first paint.
const onest = Onest({
  variable: "--font-onest",
  subsets: ["latin"],
  display: "optional",
});

export const metadata: Metadata = {
  title: {
    default: `${site.name} · ${site.role}`,
    template: `%s · ${site.name}`,
  },
  description: `${site.name} is a ${site.role.toLowerCase()} in ${site.location}. ${site.tagline}`,
};

export const viewport: Viewport = {
  themeColor: "#04070f",
  colorScheme: "dark",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${unbounded.variable} ${onest.variable}`} suppressHydrationWarning>
      <head>
        <InlineScript html="document.documentElement.classList.add('js')" />
      </head>
      <body>
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <SilverDefs />
        <div className="ambient" aria-hidden="true" />
        <div className="page">
          <SiteHeader />
          <main id="main">{children}</main>
          <SiteFooter />
        </div>
      </body>
    </html>
  );
}
