import { ShieldCheck } from "lucide-react";

export function SiteFooter() {
  return (
    <footer className="mt-8 flex flex-wrap items-center justify-between gap-2 border-t border-[#e7ebe7] pt-5 text-[10px] text-[#98a39b]">
      <span>
        <span dir="ltr">OCR Studio</span>{" "}
        <span className="text-[#a1aaa3]">· تبدیل هوشمند کتاب</span>
      </span>
      <span className="flex items-center gap-1.5">
        <ShieldCheck size={13} /> ساخته‌شده برای متن فارسی چاپی
      </span>
    </footer>
  );
}
