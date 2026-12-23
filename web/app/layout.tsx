import "@fontsource-variable/vazirmatn";
import "./globals.css";
import type { Metadata } from "next";
import type { ReactNode } from "react";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL
  ? new URL(process.env.NEXT_PUBLIC_SITE_URL)
  : undefined;

export const metadata: Metadata = {
  metadataBase: siteUrl,
  title: {
    default: "OCR Studio | تبدیل کتاب‌های اسکن‌شده به متن",
    template: "%s | OCR Studio",
  },
  description:
    "تبدیل صفحه‌های اسکن‌شدهٔ کتاب فارسی به متن قابل جست‌وجو، ویرایش و خروجی Word و PDF.",
  applicationName: "OCR Studio",
  keywords: [
    "OCR فارسی",
    "تبدیل PDF به متن",
    "استخراج متن کتاب",
    "تشخیص متن فارسی",
  ],
  authors: [{ name: "OCR Studio" }],
  creator: "OCR Studio",
  publisher: "OCR Studio",
  alternates: siteUrl ? { canonical: "/" } : undefined,
  openGraph: {
    type: "website",
    locale: "fa_IR",
    siteName: "OCR Studio",
    title: "OCR Studio | تبدیل کتاب‌های اسکن‌شده به متن",
    description:
      "استخراج سریع متن فارسی از کتاب‌های اسکن‌شده با خروجی TXT، Word و PDF.",
    url: siteUrl,
  },
  twitter: {
    card: "summary",
    title: "OCR Studio | تبدیل کتاب‌های اسکن‌شده به متن",
    description: "استخراج متن فارسی از فایل‌های اسکن‌شده با خروجی قابل ویرایش.",
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="fa" dir="rtl">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
