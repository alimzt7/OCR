"use client";

import { useRef, useState, type ChangeEvent, type DragEvent } from "react";
import {
  ChevronLeft,
  CloudUpload,
  FileText,
  FileUp,
  LoaderCircle,
  ScanText,
  X,
} from "lucide-react";

type UploadPanelProps = {
  file: File | null;
  busy: boolean;
  status: string;
  onSelectFile: (file?: File) => void;
  onClearFile: () => void;
  onStartOcr: () => void;
};

function formatSize(bytes: number) {
  return bytes >= 1024 * 1024
    ? `${(bytes / 1024 / 1024).toFixed(1)} مگابایت`
    : `${Math.max(1, Math.round(bytes / 1024))} کیلوبایت`;
}

export function UploadPanel({
  file,
  busy,
  status,
  onSelectFile,
  onClearFile,
  onStartOcr,
}: UploadPanelProps) {
  const picker = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    onSelectFile(event.currentTarget.files?.[0]);
    event.currentTarget.value = "";
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setDragging(false);
    onSelectFile(event.dataTransfer.files[0]);
  }

  return (
    <section aria-labelledby="upload-title" className="p-5 sm:p-7">
      <div className="mb-5 flex items-center gap-3">
        <span className="grid size-9 place-items-center rounded-xl bg-[#edf6f0] text-[#208058]">
          <FileUp size={17} />
        </span>
        <div>
          <h3 id="upload-title" className="text-sm font-bold">
            فایل ورودی
          </h3>
          <p className="mt-0.5 text-[10px] text-[#8c9991]">
            PDF یا تصویر صفحه‌های کتاب
          </p>
        </div>
      </div>
      <div
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        className={`group relative flex min-h-[230px] flex-col items-center justify-center rounded-2xl border border-dashed px-5 py-7 text-center transition duration-200 ${dragging ? "border-[#3b9568] bg-[#e1f1e5]" : "border-[#bad1bf] bg-[#f1f7f2] hover:border-[#62a77b] hover:bg-[#eaf4ec]"}`}
      >
        <span
          className={`mb-3 grid size-14 place-items-center rounded-[18px] transition ${dragging ? "bg-[#c8e6d0] text-[#0f543a]" : "bg-[#e0eee3] text-[#247d52] shadow-[0_5px_16px_-10px_#1a5635]"}`}
        >
          <CloudUpload size={26} strokeWidth={1.7} />
        </span>
        <p className="text-sm font-bold">
          {dragging ? "اینجا رها کن" : "فایل را اینجا رها کن"}
        </p>
        <p className="mt-1.5 text-[11px] text-[#87948c]">
          یا برای انتخاب از دستگاه کلیک کن
        </p>
        <input
          ref={picker}
          type="file"
          accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
          className="sr-only"
          onChange={handleFileChange}
        />
        <button
          type="button"
          onClick={() => picker.current?.click()}
          disabled={busy}
          className="mt-4 inline-flex min-h-10 items-center gap-2 rounded-xl bg-[#1b7651] px-4 text-xs font-bold text-white shadow-sm transition hover:bg-[#155e41] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1b7651] disabled:opacity-50"
        >
          <FileUp size={15} /> انتخاب فایل
        </button>
        <p className="mt-3 text-[10px] text-[#9aa69e]">
          PDF، JPG یا PNG <span className="mx-1 text-[#ccd4cd]">·</span> حداکثر
          ۵۰ مگابایت
        </p>
      </div>

      {file && (
        <div className="mt-3 flex items-center gap-3 rounded-xl border border-[#e7eee8] bg-[#fbfdfb] p-3">
          <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-[#eaf4ed] text-[#347d57]">
            <FileText size={17} />
          </span>
          <span className="min-w-0 flex-1">
            <span
              dir="auto"
              className="block truncate text-xs font-bold text-[#30473b]"
            >
              {file.name}
            </span>
            <span className="mt-1 block text-[10px] text-[#92a097]">
              {formatSize(file.size)}
            </span>
          </span>
          <button
            type="button"
            aria-label="حذف فایل انتخاب‌شده"
            disabled={busy}
            onClick={onClearFile}
            className="grid size-8 place-items-center rounded-lg text-[#99a49d] transition hover:bg-[#f3f5f3] hover:text-[#516159] disabled:opacity-40"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {status && (
        <p
          role="status"
          className={`mt-3 rounded-lg px-3 py-2 text-xs leading-6 ${status.includes("ناموفق") || status.includes("لطفاً") || status.includes("باید") || status.includes("قطع") ? "bg-[#fff4ed] text-[#a4562d]" : "bg-[#eff7f1] text-[#397756]"}`}
        >
          {status}
        </p>
      )}
      <button
        type="button"
        onClick={onStartOcr}
        disabled={!file || busy}
        className="mt-4 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#e9f3ec] px-4 text-sm font-extrabold text-[#176c48] transition hover:bg-[#dceee2] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2b9361] disabled:cursor-not-allowed disabled:opacity-45"
      >
        {busy ? (
          <>
            <LoaderCircle size={17} className="animate-spin" /> در حال استخراج
            متن…
          </>
        ) : (
          <>
            <ScanText size={17} /> شروع استخراج متن <ChevronLeft size={15} />
          </>
        )}
      </button>
    </section>
  );
}
