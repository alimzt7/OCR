import {
  BookOpen,
  ChevronLeft,
  Download,
  History,
  LayoutDashboard,
  Settings2,
  ShieldCheck,
} from "lucide-react";

export function SidebarNavigation() {
  return (
    <aside className="fixed inset-y-0 right-0 z-20 hidden w-62.5 flex-col border-l border-[#2d4b3b] bg-[#152d24] px-5 py-6 lg:flex">
      <a
        href="/"
        className="flex items-center gap-3 px-2"
        aria-label="OCR Studio، صفحهٔ اصلی"
      >
        <span className="grid size-11 place-items-center rounded-2xl bg-[#244737] text-[#a9d982]">
          <BookOpen size={23} strokeWidth={2.2} />
        </span>
        <strong className="block text-[19px] font-extrabold tracking-tight">
          OCR Studio
        </strong>
      </a>

      <div className="mt-12 px-3 text-[10px] font-bold tracking-[.2em] text-[#9aa69f]">
        فضای کاری
      </div>
      <nav className="mt-3 space-y-1.5" aria-label="ناوبری اصلی">
        <a
          href="#workspace"
          className="flex items-center gap-3 rounded-xl bg-[#244737] px-3.5 py-3 text-sm font-bold text-[#d7f0dc]"
        >
          <LayoutDashboard size={18} /> میز کار
          <ChevronLeft className="mr-auto" size={15} />
        </a>
        <a
          href="#process"
          className="flex items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-medium text-[#8fa99a] transition hover:bg-[#1b382d] hover:text-[#d5e5d8]"
        >
          <History size={18} /> روش کار
        </a>
        <a
          href="#downloads"
          className="flex items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-medium text-[#8fa99a] transition hover:bg-[#1b382d] hover:text-[#d5e5d8]"
        >
          <Download size={18} /> فایل‌های خروجی
        </a>
      </nav>

      <div className="mt-auto rounded-2xl border border-[#2d4b3b] bg-[#132a21] p-4">
        <div className="mb-3 flex size-9 items-center justify-center rounded-xl bg-[#244737] text-[#7bc892] shadow-sm">
          <ShieldCheck size={18} />
        </div>
        <p className="text-xs font-bold">پردازش کتاب‌ها</p>
        <p className="mt-1.5 text-[11px] leading-6 text-[#8fa99a]">
          موتور OCR برای متن فارسی چاپی و صفحه‌آرایی کتاب‌ها آماده است.
        </p>
      </div>
      <div className="mt-5 flex items-center gap-2 px-2 text-[11px] text-[#98a49d]">
        <span className="size-2 rounded-full bg-[#49b979]" /> موتور OCR آمادهٔ
        کار
      </div>
    </aside>
  );
}

export function TopBar() {
  return (
    <header className="sticky top-0 z-10 border-b border-[#2d4b3b]/90 bg-[#152d24]/95 backdrop-blur-xl">
      <div className="mx-auto flex h-17 max-w-[1440px] items-center justify-between px-5 sm:px-8 xl:px-12">
        <div className="flex items-center gap-3 lg:hidden">
          <span className="grid size-9 place-items-center rounded-xl bg-[#244737] text-[#a9d982]">
            <BookOpen size={19} />
          </span>
          <span className="font-extrabold">OCR Studio</span>
        </div>
        <div className="hidden items-center gap-2 text-xs text-[#93a099] lg:flex">
          <span>فضای کاری</span>
          <ChevronLeft size={14} />
          <span className="font-semibold text-[#d5e5d8]">میز کار</span>
        </div>
        <div className="flex items-center gap-3">
          <span className="hidden items-center gap-2 rounded-full border border-[#2d4b3b] bg-[#132a21] px-3.5 py-2 text-[11px] font-semibold text-[#aac3b0] sm:flex">
            <span className="size-1.5 rounded-full bg-[#49b979]" /> نسخهٔ
            آزمایشی
          </span>
          <span className="grid size-9 place-items-center rounded-full bg-[#244737] text-[#a9d982]">
            <Settings2 size={17} />
          </span>
        </div>
      </div>
    </header>
  );
}
