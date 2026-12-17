import type { Metadata, Viewport } from "next";
import type { CSSProperties, ReactNode } from "react";
import { KeyboardInset } from "@/components/keyboard-inset";
import { ThemeProvider } from "@/components/theme-provider";
import { store } from "@/data/store";
import "./globals.css";

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000");

const title = `${store.name} · Catálogo`;
const description = `${store.kind} em ${store.city}. Veja as peças, escolha tamanho e cor e consulte a disponibilidade pelo WhatsApp.`;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title,
  description,
  openGraph: { type: "website", locale: "pt_BR", siteName: store.name, title, description },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#000000" },
  ],
};

const brandVars = {
  "--brand-light": store.brand.light,
  "--brand-dark": store.brand.dark,
  "--brand-on-light": store.brand.onLight,
  "--brand-on-dark": store.brand.onDark,
} as CSSProperties;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    // suppressHydrationWarning: o next-themes aplica a classe do tema antes da hidratação.
    <html lang="pt-BR" style={brandVars} suppressHydrationWarning>
      <body>
        <KeyboardInset />
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
