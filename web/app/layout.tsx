import "@fontsource-variable/vazirmatn";
import "./globals.css";
import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "OCR Studio | تبدیل کتاب‌های اسکن‌شده",
  description:
    "تبدیل صفحه‌های اسکن‌شدهٔ کتاب فارسی به متن قابل جست‌وجو و ویرایش.",
  applicationName: "OCR Studio",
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
