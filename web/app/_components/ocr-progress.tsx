import { LoaderCircle } from "lucide-react";

type OcrProgressProps = { busy: boolean; pageCount: number };

export function OcrProgress({ busy, pageCount }: OcrProgressProps) {
  return (
    <div className="border-t border-[#edf0ed] bg-white px-5 py-3.5 sm:px-7">
      <div className="flex items-center justify-between gap-3 text-[11px]">
        <span className="flex items-center gap-2 font-semibold text-[#486451]">
          {busy && (
            <LoaderCircle size={14} className="animate-spin text-[#258052]" />
          )}
          {busy ? "در حال پردازش صفحه‌ها" : "پردازش تمام شد"}
        </span>
        <span className="text-[#839087]">
          {pageCount.toLocaleString("fa-IR")} صفحه
        </span>
      </div>
      <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-[#edf1ed]">
        <div
          className={`h-full rounded-full bg-[#398e60] transition-all duration-500 ${busy ? "w-2/5 animate-pulse" : "w-full"}`}
        />
      </div>
    </div>
  );
}
