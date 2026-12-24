import { LoaderCircle } from "lucide-react";

type OcrProgressProps = { busy: boolean; pageCount: number };

export function OcrProgress({ busy, pageCount }: OcrProgressProps) {
  return (
    <div className="border-t border-[#2d4b3b] bg-[#132a21] px-5 py-3.5 sm:px-7">
      <div className="flex items-center justify-between gap-3 text-[11px]">
        <span className="flex items-center gap-2 font-semibold text-[#b9d2bf]">
          {busy && (
            <LoaderCircle size={14} className="animate-spin text-[#7bc892]" />
          )}
          {busy ? "در حال پردازش صفحه‌ها" : "پردازش تمام شد"}
        </span>
        <span className="text-[#839087]">
          {pageCount.toLocaleString("fa-IR")} صفحه
        </span>
      </div>
      <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-[#244737]">
        <div
          className={`h-full rounded-full bg-[#7bc892] transition-all duration-500 ${busy ? "w-2/5 animate-pulse" : "w-full"}`}
        />
      </div>
    </div>
  );
}
