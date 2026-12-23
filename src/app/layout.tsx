import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Rajavatar Business 360 | Rajavatar Constructions",
  description: "Enterprise Construction & Business Management Operating System for Rajavatar Constructions / Rajavatar Infra Projects LLP",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover",
  themeColor: "#08245B",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="overflow-x-clip">
      <body className="min-h-[100dvh] w-full max-w-[100vw] overflow-x-clip bg-[#EAF6FF] text-slate-900 antialiased">
        {children}
      </body>
    </html>
  );
}
