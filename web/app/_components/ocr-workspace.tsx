"use client";

import { Zap } from "lucide-react";
import { useOcrJob } from "../hooks/use-ocr-job";
import { DownloadPanel } from "./download-panel";
import { OcrProgress } from "./ocr-progress";
import { ProcessSteps } from "./process-steps";
import { UploadPanel } from "./upload-panel";

export function OcrWorkspace() {
  const job = useOcrJob();

  return (
    <section id="workspace" className="mt-9 scroll-mt-24">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="text-[11px] font-bold tracking-[.16em] text-[#96a39b]">
            شروع کار
          </div>
          <h2 className="mt-1 text-xl font-extrabold tracking-tight sm:text-2xl">
            کتاب تازه
          </h2>
          <p className="mt-1 text-xs text-[#829087]">
            فایل را انتخاب کن تا استخراج متن را شروع کنیم.
          </p>
        </div>
        <span className="flex items-center gap-1.5 rounded-full bg-[#e8f1e9] px-3 py-1.5 text-[10px] font-semibold text-[#728279]">
          <Zap size={13} className="text-[#369b68]" /> موتور سریع Ketab OCR
        </span>
      </div>

      <ProcessSteps
        fileSelected={Boolean(job.file)}
        busy={job.busy}
        complete={Boolean(job.downloads)}
      />
      <div className="overflow-hidden rounded-[22px] border border-[#c9ddcc] bg-[#f5faf5] shadow-[0_14px_38px_-28px_#284b35]">
        <div className="grid lg:grid-cols-[1.04fr_.96fr]">
          <UploadPanel
            file={job.file}
            busy={job.busy}
            status={job.status}
            onSelectFile={job.chooseFile}
            onClearFile={job.clearFile}
            onStartOcr={job.startOcr}
          />
          <DownloadPanel downloads={job.downloads} />
        </div>
        {(job.busy || job.pageCount > 0) && (
          <OcrProgress busy={job.busy} pageCount={job.pageCount} />
        )}
      </div>
    </section>
  );
}
