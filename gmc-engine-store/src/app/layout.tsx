import type { Metadata } from "next";
import "./globals.css";
import "@/components/navigation/navigation.css";
import QuoteModalProvider from "@/components/quote/QuoteModal";
import { CookiePreferencesProvider, CookieSettingsTrigger } from "@/components/consent/CookiePreferencesProvider";
import { SiteHeader } from "@/components/navigation/SiteHeader";
import { SiteFooter } from "@/components/navigation/SiteFooter";
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Replacement Engines | Used & Reconditioned | Engined",
  description:
    "Find Used and Reconditioned replacement engines for your vehicle. Explore listings, request supplier quotes and arrange your purchase directly with a UK supplier.",
  icons: {
    icon: [
      { url: "/favicon.svg?v=2", type: "image/svg+xml", sizes: "any" },
      { url: "/favicon-32.png?v=2", type: "image/png", sizes: "32x32" },
    ],
    shortcut: "/favicon.svg?v=2",
    apple: "/favicon-180.png?v=2",
  },
  // relative canonicals in each page resolve against this; no canonical here, or every page would inherit one
  metadataBase: new URL(SITE_URL),
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-white text-ink-900 antialiased">
        <QuoteModalProvider>
          <CookiePreferencesProvider>
            <SiteHeader />
            {children}
            <SiteFooter cookieSettingsControl={<CookieSettingsTrigger />} />
          </CookiePreferencesProvider>
        </QuoteModalProvider>
      </body>
    </html>
  );
}
