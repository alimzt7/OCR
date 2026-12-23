import {
  Download,
  FileDown,
  FileText,
  FileType2,
  ShieldCheck,
} from "lucide-react";
import type { OcrDownloads } from "../hooks/use-ocr-job";

type DownloadPanelProps = { downloads?: OcrDownloads };

export function DownloadPanel({ downloads }: DownloadPanelProps) {
  const outputs = [
    {
      label: "فایل متنی",
      format: "TXT",
      detail: "متن ساده و قابل جست‌وجو",
      icon: FileText,
      href: downloads?.txt,
    },
    {
      label: "سند Word",
      format: "DOCX",
      detail: "قابل ویرایش در Word",
      icon: FileType2,
      href: downloads?.docx,
    },
    {
      label: "فایل PDF",
      format: "PDF",
      detail: "نسخهٔ صفحه‌آرایی‌شده و قابل جست‌وجو",
      icon: FileDown,
      href: downloads?.pdf,
    },
  ];

  return (
    <aside
      id="downloads"
      aria-labelledby="downloads-title"
      className="scroll-mt-24 border-t border-[#dfeae1] bg-[#f2f8f3] p-5 sm:p-7 lg:border-r lg:border-t-0"
    >
      <div className="mb-5 flex items-center gap-3">
        <span className="grid size-9 place-items-center rounded-xl bg-[#cfe4d2] text-[#247d52]">
          <Download size={17} />
        </span>
        <div>
          <h3 id="downloads-title" className="text-sm font-bold">
            دانلود فایل‌ها
          </h3>
          <p className="mt-0.5 text-[10px] text-[#829087]">
            خروجی‌ها بعد از پایان پردازش آماده می‌شوند.
          </p>
        </div>
      </div>
      <div className="space-y-2.5">
        {outputs.map(({ label, format, detail, icon: Icon, href }) => {
          const className = `flex min-h-[66px] w-full items-center gap-3 rounded-xl border px-3.5 py-2.5 text-right transition ${href ? "border-[#c9dfce] bg-white hover:border-[#80b795] hover:bg-[#fafffb] hover:shadow-sm" : "cursor-not-allowed border-[#e0eae2] bg-[#f7faf7] opacity-55"}`;
          const content = (
            <>
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#e2f0e5] text-[#247d52]">
                <Icon size={19} strokeWidth={1.8} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-xs font-bold text-[#30493b]">
                  {label}
                </span>
                <span className="mt-1 block truncate text-[10px] text-[#829087]">
                  {detail}
                </span>
              </span>
              <span className="rounded-md bg-[#edf5ef] px-2 py-1 text-[9px] font-extrabold tracking-wide text-[#397756]">
                {format}
              </span>
              <Download size={15} className="shrink-0 text-[#4d9569]" />
            </>
          );

          return href ? (
            <a key={format} href={href} download className={className}>
              {content}
            </a>
          ) : (
            <button key={format} type="button" disabled className={className}>
              {content}
            </button>
          );
        })}
      </div>
      <p className="mt-4 flex items-start gap-2 text-[10px] leading-5 text-[#829087]">
        <ShieldCheck size={14} className="mt-0.5 shrink-0 text-[#4d9569]" />
        فایل‌های خروجی پس از پایان OCR در همین بخش فعال می‌شوند.
      </p>
    </aside>
  );
}
