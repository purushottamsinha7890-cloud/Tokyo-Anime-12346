import "./globals.css";
import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import { Suspense } from "react";

import NavBar from "@/components/navbar";
import Footer from "@/components/footer";
import FloatingDock from "@/components/floating-dock";
import QueryProvider from "@/providers/query-provider";
import { ThemeProvider } from "@/components/theme-provider";
import { Toaster } from "@/components/ui/sonner";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-jakarta",
  display: "swap",
});

const APP_NAME = "TokyoAnime";
const APP_DEFAULT_TITLE = "TokyoAnime | Anime Streaming";
const APP_DESCRIPTION = "Stream your favourite anime in HD with ease and no ads";

export const metadata: Metadata = {
  applicationName: APP_NAME,
  title: APP_DEFAULT_TITLE,
  description: APP_DESCRIPTION,
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: APP_DEFAULT_TITLE,
  },
  manifest: "/manifest.json",
  formatDetection: {
    telephone: false,
  },
  openGraph: {
    type: "website",
    siteName: APP_NAME,
    title: APP_DEFAULT_TITLE,
    description: APP_DESCRIPTION,
  },
  twitter: {
    card: "summary_large_image",
    title: APP_DEFAULT_TITLE,
    description: APP_DESCRIPTION,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`dark ${jakarta.variable}`} suppressHydrationWarning>
      <head>
        <link rel="icon" href="/icon.png" type="image/png" sizes="192x192" />
      </head>
      <body
        className={`${jakarta.className} bg-[#09090b] text-zinc-50 antialiased max-w-[100vw] overflow-x-hidden selection:bg-sky-500/30 selection:text-sky-100`}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          forcedTheme="dark"
          disableTransitionOnChange
        >
          <QueryProvider>
            <NavBar />
            <main className="min-h-screen">{children}</main>
            <Footer />
            <Suspense fallback={null}>
              <FloatingDock />
            </Suspense>
          </QueryProvider>
        </ThemeProvider>
        <Toaster />
      </body>
    </html>
  );
}
