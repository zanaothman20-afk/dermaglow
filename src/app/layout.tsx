import type { Metadata, Viewport } from "next";
import { Vazirmatn } from "next/font/google";
import { Toaster } from "sonner";
import { getLocale } from "@/lib/locale";
import { isRtl } from "@/lib/i18n";
import "./globals.css";

const vazirmatn = Vazirmatn({ subsets: ["arabic", "latin"], variable: "--font-vazirmatn", display: "swap" });
const site = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(site),
  title: { default: "DermaGlow | ڤیتامین و تەواوکەری خۆراکی ئەسڵی", template: "%s | DermaGlow" },
  description: "ڤیتامین D3، ئۆمێگا-٣، مەگنیسیۆم، زینک، مەڵتیڤیتامین و تەواوکەری خۆراکی پەسەندکراو — گەیاندن بۆ هەموو شارەکانی کوردستان و عێراق.",
  openGraph: { type: "website", siteName: "DermaGlow" },
};

export const viewport: Viewport = { themeColor: "#061d14" };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const locale = await getLocale();
  const dir = isRtl(locale) ? "rtl" : "ltr";

  return (
    <html lang={locale} dir={dir} className={vazirmatn.variable} suppressHydrationWarning>
      <body className="font-sans text-leather-950 antialiased selection:bg-leather-700 selection:text-white" suppressHydrationWarning>
        {children}
        <Toaster position="top-center" dir={dir} richColors toastOptions={{ style: { fontFamily: "var(--font-vazirmatn)" } }} />
      </body>
    </html>
  );
}
