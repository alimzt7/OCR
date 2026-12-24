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
      className="scroll-mt-24 border-t border-[#2d4b3b] bg-[#132a21] p-5 sm:p-7 lg:border-r lg:border-t-0"
    >
      <div className="mb-5 flex items-center gap-3">
        <span className="grid size-9 place-items-center rounded-xl bg-[#244737] text-[#7bc892]">
          <Download size={17} />
        </span>
        <div>
          <h3 id="downloads-title" className="text-sm font-bold">
            دانلود فایل‌ها
          </h3>
          <p className="mt-0.5 text-[10px] text-[#8fa99a]">
            خروجی‌ها بعد از پایان پردازش آماده می‌شوند.
          </p>
        </div>
      </div>
      <div className="space-y-2.5">
        {outputs.map(({ label, format, detail, icon: Icon, href }) => {
          const className = `flex min-h-[66px] w-full items-center gap-3 rounded-xl border px-3.5 py-2.5 text-right transition ${href ? "border-[#2d4b3b] bg-[#152d24] hover:border-[#80b795] hover:bg-[#1b382d] hover:shadow-sm" : "cursor-not-allowed border-[#2d4b3b] bg-[#132a21] opacity-55"}`;
          const content = (
            <>
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#244737] text-[#7bc892]">
                <Icon size={19} strokeWidth={1.8} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-xs font-bold text-[#d5e5d8]">
                  {label}
                </span>
                <span className="mt-1 block truncate text-[10px] text-[#8fa99a]">
                  {detail}
                </span>
              </span>
              <span className="rounded-md bg-[#244737] px-2 py-1 text-[9px] font-extrabold tracking-wide text-[#a9d982]">
                {format}
              </span>
              <Download size={15} className="shrink-0 text-[#7bc892]" />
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
      <p className="mt-4 flex items-start gap-2 text-[10px] leading-5 text-[#8fa99a]">
        <ShieldCheck size={14} className="mt-0.5 shrink-0 text-[#7bc892]" />
        فایل‌های خروجی پس از پایان OCR در همین بخش فعال می‌شوند.
      </p>
    </aside>
  );
}
