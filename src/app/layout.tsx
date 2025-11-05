import { ClerkProvider } from "@clerk/nextjs";
import { SiteHeader } from "@/components/layouts/site-header";
import { ThemeProvider } from "@/components/providers";
import { TailwindIndicator } from "@/components/tailwind-indicator";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";

import "@/styles/globals.css";

import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import Script from "next/script";
import { Toaster } from "@/components/ui/sonner";
import { fontMono, fontSans } from "@/lib/fonts";

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: siteConfig.name,
    template: `%s - ${siteConfig.name}`,
  },
  description: siteConfig.description,
  keywords: [
    "nextjs",
    "react",
    "table",
    "react-table",
    "tanstack-table",
    "shadcn-table",
    "tablecn",
  ],
  authors: [
    {
      name: "IT CAT",
      url: "https://www.itcat6.com",
    },
  ],
  creator: "IT CAT",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: siteConfig.url,
    title: siteConfig.name,
    description: siteConfig.description,
    siteName: siteConfig.name,
  },
  icons: {
    icon: "/icon.png",
  },
};

export const viewport: Viewport = {
  colorScheme: "dark light",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "white" },
    { media: "(prefers-color-scheme: dark)", color: "black" },
  ],
};

export default function RootLayout({ children }: React.PropsWithChildren) {
  return (
    <ClerkProvider>
      <html lang="en" suppressHydrationWarning>
        <head />
        <body
          className={cn(
            "min-h-screen bg-background font-sans antialiased",
            fontSans.variable,
            fontMono.variable
          )}
        >
          <Script
            defer
            data-site-id={siteConfig.url}
            src="https://assets.onedollarstats.com/stonks.js"
          />
          <ThemeProvider
            attribute="class"
            defaultTheme="system"
            enableSystem
            disableTransitionOnChange
          >
            <div className="relative flex min-h-screen flex-col">
              <Suspense
                fallback={
                  <header className="sticky top-0 z-50 w-full border-border/40 border-b bg-background/95 backdrop-blur-sm supports-backdrop-filter:bg-background/60">
                    <div className="container flex h-14 items-center">
                      <div className="mr-2 flex items-center md:mr-6 md:space-x-2">
                        <div className="size-4 animate-pulse bg-muted rounded" />
                        <div className="hidden h-4 w-20 animate-pulse bg-muted rounded md:inline-block" />
                      </div>
                      <nav className="flex w-full items-center gap-6 text-sm">
                        <div className="h-4 w-16 animate-pulse bg-muted rounded" />
                        <div className="h-4 w-12 animate-pulse bg-muted rounded" />
                      </nav>
                      <nav className="flex flex-1 items-center justify-end gap-2">
                        <div className="h-8 w-16 animate-pulse bg-muted rounded" />
                        <div className="h-8 w-16 animate-pulse bg-muted rounded" />
                      </nav>
                    </div>
                  </header>
                }
              >
                <SiteHeader />
              </Suspense>
              <main className="flex-1">{children}</main>
            </div>
            <TailwindIndicator />
          </ThemeProvider>
          <Toaster />
        </body>
      </html>
    </ClerkProvider>
  );
}
