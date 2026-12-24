import { BookOpen, Check, Sparkles } from "lucide-react";

export function HeroSection() {
  return (
    <section className="relative overflow-hidden rounded-[26px] bg-[#09251d] px-6 py-8 text-white shadow-[0_18px_42px_-30px_#133a2b] sm:px-10 sm:py-10">
      <div className="absolute -left-16 -top-24 size-64 rounded-full border border-white/[.06]" />
      <div className="absolute -left-4 -top-12 size-40 rounded-full border border-white/[.07]" />
      <div className="absolute bottom-0 left-[28%] size-28 translate-y-1/2 rounded-full bg-[#90c89a]/10 blur-2xl" />
      <div className="relative max-w-[710px]">
        <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/[.12] px-3 py-1.5 text-[11px] font-medium text-[#c5d9cb]">
          <Sparkles size={13} className="text-[#b9df8b]" /> استودیوی هوشمند
          کتاب‌های فارسی
        </span>
        <h1 className="mt-5 text-[27px] font-extrabold leading-[1.55] tracking-tight sm:text-[36px]">
          صفحه‌های کتاب را به متن <span className="text-[#a9d982]">زنده </span>
          تبدیل کن.
        </h1>
        <p className="mt-2 max-w-xl text-[13px] leading-7 text-[#d0ded4] sm:text-sm">
          فایل اسکن‌شده را وارد کن؛ متن فارسی را استخراج کن، بازبینی کن و برای
          ادامهٔ کار ذخیره کن.
        </p>
        <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-[11px] text-[#c5d9cb]">
          <span className="flex items-center gap-1.5">
            <Check size={14} className="text-[#a9d982]" /> حفظ ترتیب صفحه‌ها
          </span>
          <span className="flex items-center gap-1.5">
            <Check size={14} className="text-[#a9d982]" /> خروجی قابل ویرایش
          </span>
          <span className="flex items-center gap-1.5">
            <Check size={14} className="text-[#a9d982]" /> مناسب متن چاپی فارسی
          </span>
        </div>
      </div>
      <div className="absolute bottom-0 left-7 hidden h-40 w-40 items-center justify-center rounded-t-full border border-[#315441]/60 bg-[#152d24]/[.035] sm:flex xl:left-14">
        <BookOpen size={62} strokeWidth={1} className="text-[#a9d982]/80" />
        <span className="absolute right-7 top-8 size-2 rounded-full bg-[#a9d982]" />
      </div>
    </section>
  );
}
