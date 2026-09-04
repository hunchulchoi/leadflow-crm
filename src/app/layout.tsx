import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "LeadFlow CRM",
  description: "장기렌트·리스 영업 파이프라인 및 귀속 통계 CRM",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko" className="h-full bg-slate-50">
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
      </head>
      <body className="h-full antialiased font-sans bg-slate-50 text-slate-900">
        {children}
      </body>
    </html>
  );
}
