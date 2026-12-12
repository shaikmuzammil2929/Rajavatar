import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Rajavatar Business 360 | Rajavatar Constructions",
  description: "Enterprise Construction & Business Management Operating System for Rajavatar Constructions / Rajavatar Infra Projects LLP",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  viewportFit: "cover",
  themeColor: "#08245B",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#EAF6FF] text-slate-900 antialiased">
        {children}
      </body>
    </html>
  );
}
