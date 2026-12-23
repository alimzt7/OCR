import {
  ArrowLeft,
  BookOpen,
  Check,
  FileText,
  Sparkles,
  WandSparkles,
} from "lucide-react";
import Link from "next/link";

const structuredData = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "OCR Studio",
  applicationCategory: "BusinessApplication",
  operatingSystem: "Web",
  description:
    "استخراج متن فارسی از کتاب‌های اسکن‌شده با خروجی TXT، Word و PDF.",
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
};

const features = [
  {
    icon: FileText,
    title: "متن قابل جست‌وجو",
    text: "صفحه‌های اسکن‌شده را به متن فارسی قابل ویرایش تبدیل کن.",
  },
  {
    icon: WandSparkles,
    title: "خروجی آمادهٔ استفاده",
    text: "فایل TXT، Word و PDF را با یک پردازش دریافت کن.",
  },
  {
    icon: BookOpen,
    title: "ساخته‌شده برای کتاب",
    text: "ترتیب صفحه‌ها و ساختار متن کتاب تا حد ممکن حفظ می‌شود.",
  },
];

export default function LandingPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <main className="min-h-screen overflow-hidden bg-[#dfece1] text-[#12352d]">
        <nav className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 sm:px-8 lg:px-12">
          <Link href="/" className="flex items-center gap-3">
            <span className="grid size-11 place-items-center rounded-2xl bg-[#0d392d] text-[#c5e69a]">
              <BookOpen size={22} />
            </span>
            <span className="text-lg font-black tracking-tight">
              OCR Studio
            </span>
          </Link>
          <div className="flex items-center gap-3 text-sm font-bold">
            <Link
              href="/dashboard"
              className="hidden rounded-xl px-4 py-2.5 text-[#567064] transition hover:bg-white sm:block"
            >
              ورود به میز کار
            </Link>
            <Link
              href="/signup"
              className="rounded-xl bg-[#126044] px-4 py-2.5 text-white shadow-lg shadow-[#126044]/15 transition hover:bg-[#126244]"
            >
              شروع رایگان
            </Link>
          </div>
        </nav>
        <section className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 pb-20 pt-10 sm:px-8 sm:pt-16 lg:grid-cols-[1.05fr_.95fr] lg:px-12 lg:pb-28">
          <div className="relative z-10">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#c2d8c6] bg-white/70 px-3.5 py-2 text-xs font-bold text-[#126044]">
              <Sparkles size={14} /> OCR فارسی برای کتاب‌های اسکن‌شده
            </span>
            <h1 className="mt-6 max-w-2xl text-4xl font-black leading-[1.5] tracking-tight sm:text-6xl">
              کتاب‌های اسکن‌شده را به{" "}
              <span className="text-[#126044]">متن زنده</span> تبدیل کن.
            </h1>
            <p className="mt-6 max-w-xl text-base leading-8 text-[#63786d] sm:text-lg">
              OCR Studio کمک می‌کند متن فارسی کتاب‌ها را سریع استخراج کنی،
              ساختار آن را نگه داری و خروجی آمادهٔ ویرایش و جست‌وجو تحویل بگیری.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href="/signup"
                className="inline-flex items-center gap-2 rounded-2xl bg-[#0d392d] px-6 py-4 text-sm font-extrabold text-white shadow-xl shadow-[#0d392d]/20 transition hover:-translate-y-0.5 hover:bg-[#0f3027]"
              >
                شروع استخراج <ArrowLeft size={17} />
              </Link>
              <Link
                href="#features"
                className="rounded-2xl border border-[#c2d8c6] bg-white/60 px-6 py-4 text-sm font-bold text-[#567064] transition hover:bg-white"
              >
                آشنایی بیشتر
              </Link>
            </div>
            <div className="mt-8 flex flex-wrap gap-5 text-xs font-bold text-[#71857a]">
              <span className="flex items-center gap-2">
                <Check size={15} className="text-[#299866]" /> پشتیبانی از PDF و
                تصویر
              </span>
              <span className="flex items-center gap-2">
                <Check size={15} className="text-[#299866]" /> خروجی Word و PDF
              </span>
            </div>
          </div>
          <div className="relative mx-auto w-full max-w-[500px]">
            <div className="absolute -inset-8 rounded-[45px] bg-[#b9df8b]/25 blur-3xl" />
            <div className="relative rounded-[32px] border border-white/80 bg-[#0d392d] p-5 shadow-2xl shadow-[#0d392d]/20 sm:p-7">
              <div className="flex items-center justify-between border-b border-white/10 pb-5 text-white">
                <div className="flex items-center gap-2 text-sm font-bold">
                  <span className="grid size-8 place-items-center rounded-lg bg-white/10">
                    <BookOpen size={16} />
                  </span>{" "}
                  میز کار OCR
                </div>
                <span className="rounded-full bg-[#a9d982]/15 px-3 py-1 text-[10px] font-bold text-[#cbe9a4]">
                  آمادهٔ پردازش
                </span>
              </div>
              <div className="mt-6 rounded-2xl border border-white/10 bg-white/[.06] p-5">
                <div className="flex items-center gap-4">
                  <div className="grid size-12 place-items-center rounded-xl bg-[#a9d982] text-[#0d392d]">
                    <FileText size={23} />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-white">
                      کتاب فارسی.pdf
                    </p>
                    <p className="mt-1 text-xs text-[#b9cec0]">
                      ۱۴ صفحه · آماده برای استخراج
                    </p>
                  </div>
                </div>
                <div className="mt-5 h-2 overflow-hidden rounded-full bg-white/10">
                  <div className="h-full w-[82%] rounded-full bg-[#a9d982]" />
                </div>
                <p className="mt-2 text-left text-[11px] text-[#b9cec0]">
                  ۸۲٪ آماده
                </p>
              </div>
              <div className="mt-4 grid grid-cols-3 gap-2 text-center text-[11px] font-bold text-[#cde0d1]">
                <span className="rounded-xl bg-white/[.06] px-2 py-3">TXT</span>
                <span className="rounded-xl bg-white/[.06] px-2 py-3">
                  Word
                </span>
                <span className="rounded-xl bg-[#a9d982] px-2 py-3 text-[#0d392d]">
                  PDF
                </span>
              </div>
            </div>
          </div>
        </section>
        <section
          id="features"
          className="mx-auto grid max-w-7xl gap-4 px-5 pb-20 sm:grid-cols-3 sm:px-8 lg:px-12"
        >
          {features.map(({ icon: Icon, title, text }) => (
            <div
              key={title}
              className="rounded-3xl border border-[#c9ddcc] bg-white/70 p-6 transition hover:-translate-y-1 hover:bg-white"
            >
              <span className="grid size-11 place-items-center rounded-2xl bg-[#d7eadb] text-[#126044]">
                <Icon size={21} />
              </span>
              <h2 className="mt-5 text-base font-black">{title}</h2>
              <p className="mt-2 text-sm leading-7 text-[#71857a]">{text}</p>
            </div>
          ))}
        </section>
        <footer className="border-t border-[#c9ddcc] py-7 text-center text-xs font-semibold text-[#8a9b91]">
          OCR Studio · استخراج متن فارسی با دقت و سادگی
        </footer>
      </main>
    </>
  );
}
