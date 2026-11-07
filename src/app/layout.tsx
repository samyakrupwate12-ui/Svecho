import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { SITE_URL, SITE_DESCRIPTION } from "@/lib/seo";
import { DoodleBackground } from "@/components/DoodleBackground";
import { SiteFooter } from "@/components/SiteFooter";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  weight: ["400", "500", "600", "700", "800"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "Svecho | Google Review QR Codes for Local Businesses", template: "%s | Svecho" },
  description: SITE_DESCRIPTION,
  applicationName: "Svecho",
  icons: { icon: "/favicon.ico" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: "#fbf9f5",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={plusJakartaSans.variable}>
      <body className="min-h-screen bg-[#fbf9f5] text-neutral-900 font-sans antialiased selection:bg-lime-200 selection:text-neutral-900">
        <DoodleBackground />
        <div className="relative z-10 min-h-screen flex flex-col justify-between">
          <div className="flex-1 flex flex-col">
            {children}
          </div>
          <SiteFooter />
        </div>
      </body>
    </html>
  );
}

