"use client";

import {
  BookOpen,
  Check,
  ChevronLeft,
  CloudUpload,
  Download,
  FileDown,
  FileText,
  FileType2,
  FileUp,
  History,
  LayoutDashboard,
  LoaderCircle,
  ScanText,
  Settings2,
  ShieldCheck,
  Sparkles,
  X,
  Zap,
} from "lucide-react";
import { useRef, useState, type ChangeEvent, type DragEvent } from "react";

const MAX_FILE_SIZE = 50 * 1024 * 1024;

type OcrMessage = {
  page?: number;
  text?: string;
  done?: boolean;
  downloads?: { txt: string; docx: string; pdf: string };
  error?: string;
};

function formatSize(bytes: number) {
  return bytes >= 1024 * 1024
    ? `${(bytes / 1024 / 1024).toFixed(1)} مگابایت`
    : `${Math.max(1, Math.round(bytes / 1024))} کیلوبایت`;
}

export default function Home() {
  const picker = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const [pageCount, setPageCount] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [downloads, setDownloads] = useState<OcrMessage["downloads"]>();

  function chooseFile(nextFile?: File) {
    if (!nextFile || busy) return;
    if (!/\.(pdf|png|jpe?g)$/i.test(nextFile.name)) {
      setStatus("لطفاً فایل PDF، JPG یا PNG انتخاب کنید.");
      return;
    }
    if (!nextFile.size || nextFile.size > MAX_FILE_SIZE) {
      setStatus("حجم فایل باید کمتر از ۵۰ مگابایت باشد.");
      return;
    }
    setFile(nextFile);
    setPageCount(0);
    setStatus("");
    setDownloads(undefined);
  }

  function onFileChange(event: ChangeEvent<HTMLInputElement>) {
    chooseFile(event.currentTarget.files?.[0]);
    event.currentTarget.value = "";
  }

  function onDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setDragging(false);
    chooseFile(event.dataTransfer.files[0]);
  }

  async function startOcr() {
    if (!file || busy) return;
    setBusy(true);
    setPageCount(0);
    setStatus("داریم صفحه‌ها را بررسی می‌کنیم…");
    let processedPages = 0;
    let currentPage = 0;

    try {
      const response = await fetch("/api/ocr", {
        method: "POST",
        body: file,
        headers: { "x-original-filename": encodeURIComponent(file.name) },
      });
      if (!response.ok) {
        const body = (await response.json()) as { error?: string };
        throw new Error(body.error ?? "ارسال فایل انجام نشد.");
      }
      if (!response.body) throw new Error("پاسخی از موتور OCR دریافت نشد.");

      const reader = response.body
        .pipeThrough(new TextDecoderStream())
        .getReader();
      let buffer = "";
      let foundText = false;

      while (true) {
        const { done, value } = await reader.read();
        if (done) throw new Error("ارتباط با موتور OCR زودتر از موعد قطع شد.");
        buffer += value;
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";

        for (const line of lines) {
          if (!line.trim()) continue;
          const message = JSON.parse(line) as OcrMessage;
          if (message.error) throw new Error(message.error);
          if (message.done) {
            setPageCount(currentPage);
            if (message.downloads) setDownloads(message.downloads);
            setStatus(
              foundText
                ? "تبدیل تمام شد؛ فایل خروجی دلخواه را دانلود کنید."
                : "متنی در این فایل پیدا نشد.",
            );
            return;
          }
          currentPage = message.page ?? currentPage;
          const pageText = message.text ?? "";
          processedPages += 1;
          foundText ||= Boolean(pageText.trim());
          if (processedPages % 4 === 0) {
            setPageCount(currentPage);
            setStatus(`${currentPage.toLocaleString("fa-IR")} صفحه پردازش شد…`);
          }
        }
      }
    } catch (error) {
      setStatus(
        error instanceof Error ? error.message : "پردازش فایل ناموفق بود.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#edf4ee] text-[#18352f]">
      <aside className="fixed inset-y-0 right-0 z-20 hidden w-[250px] flex-col border-l border-[#dce8de] bg-[#f3f8f4] px-5 py-6 lg:flex">
        <a
          href="#top"
          className="flex items-center gap-3 px-2"
          aria-label="OCR Studio، صفحهٔ اصلی"
        >
          <span className="grid size-11 place-items-center rounded-2xl bg-[#e7f4ed] text-[#187452]">
            <BookOpen size={23} strokeWidth={2.2} />
          </span>
          <span>
            <strong className="block text-[19px] font-extrabold tracking-tight">
              OCR Studio
            </strong>
          </span>
        </a>

        <div className="mt-12 px-3 text-[10px] font-bold tracking-[.2em] text-[#9aa69f]">
          فضای کاری
        </div>
        <nav className="mt-3 space-y-1.5" aria-label="ناوبری اصلی">
          <a
            href="#workspace"
            className="flex items-center gap-3 rounded-xl bg-[#dceee1] px-3.5 py-3 text-sm font-bold text-[#126b48]"
          >
            <LayoutDashboard size={18} /> میز کار{" "}
            <ChevronLeft className="mr-auto" size={15} />
          </a>
          <a
            href="#process"
            className="flex items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-medium text-[#718078] transition hover:bg-[#f4f7f4] hover:text-[#233d34]"
          >
            <History size={18} /> روش کار
          </a>
          <a
            href="#downloads"
            className="flex items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-medium text-[#718078] transition hover:bg-[#f4f7f4] hover:text-[#233d34]"
          >
            <Download size={18} /> فایل‌های خروجی
          </a>
        </nav>

        <div className="mt-auto rounded-2xl border border-[#e9eee9] bg-[#fbfcfa] p-4">
          <div className="mb-3 flex size-9 items-center justify-center rounded-xl bg-white text-[#18815a] shadow-sm">
            <ShieldCheck size={18} />
          </div>
          <p className="text-xs font-bold">پردازش کتاب‌ها</p>
          <p className="mt-1.5 text-[11px] leading-6 text-[#829087]">
            موتور OCR برای متن فارسی چاپی و صفحه‌آرایی کتاب‌ها آماده است.
          </p>
        </div>
        <div className="mt-5 flex items-center gap-2 px-2 text-[11px] text-[#98a49d]">
          <span className="size-2 rounded-full bg-[#39ac77]" /> موتور OCR آمادهٔ
          کار
        </div>
      </aside>

      <div className="lg:pr-[250px]">
        <header className="sticky top-0 z-10 border-b border-[#dce8de]/90 bg-[#f3f8f4]/95 backdrop-blur-xl">
          <div className="mx-auto flex h-[68px] max-w-[1440px] items-center justify-between px-5 sm:px-8 xl:px-12">
            <div className="flex items-center gap-3 lg:hidden">
              <span className="grid size-9 place-items-center rounded-xl bg-[#e7f4ed] text-[#187452]">
                <BookOpen size={19} />
              </span>
              <span className="font-extrabold">OCR Studio</span>
            </div>
            <div className="hidden items-center gap-2 text-xs text-[#93a099] lg:flex">
              <span>فضای کاری</span>
              <ChevronLeft size={14} />
              <span className="font-semibold text-[#42554b]">میز کار</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="hidden items-center gap-2 rounded-full border border-[#e8eee9] bg-white px-3.5 py-2 text-[11px] font-semibold text-[#567064] sm:flex">
                <span className="size-1.5 rounded-full bg-[#38ad79]" /> نسخهٔ
                آزمایشی
              </span>
              <span className="grid size-9 place-items-center rounded-full bg-[#edf3ee] text-[#527460]">
                <Settings2 size={17} />
              </span>
            </div>
          </div>
        </header>

        <main
          id="top"
          className="mx-auto max-w-[1180px] px-5 pb-20 pt-8 sm:px-8 sm:pt-11 xl:px-12"
        >
          <section className="relative overflow-hidden rounded-[26px] bg-[#153c31] px-6 py-8 text-white shadow-[0_18px_42px_-30px_#133a2b] sm:px-10 sm:py-10">
            <div className="absolute -left-16 -top-24 size-64 rounded-full border border-white/[.06]" />
            <div className="absolute -left-4 -top-12 size-40 rounded-full border border-white/[.07]" />
            <div className="absolute bottom-0 left-[28%] size-28 translate-y-1/2 rounded-full bg-[#90c89a]/10 blur-2xl" />
            <div className="relative max-w-[710px]">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[.07] px-3 py-1.5 text-[11px] font-medium text-[#d3e7d8]">
                <Sparkles size={13} className="text-[#b9df8b]" /> استودیوی
                هوشمند کتاب‌های فارسی
              </span>
              <h1 className="mt-5 text-[27px] font-extrabold leading-[1.55] tracking-tight sm:text-[36px]">
                صفحه‌های کتاب را به متن{" "}
                <span className="text-[#bde38d]">زنده</span> تبدیل کن.
              </h1>
              <p className="mt-2 max-w-xl text-[13px] leading-7 text-[#d0ded4] sm:text-sm">
                فایل اسکن‌شده را وارد کن؛ متن فارسی را استخراج کن، بازبینی کن و
                برای ادامهٔ کار ذخیره کن.
              </p>
              <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-[11px] text-[#d1dfd5]">
                <span className="flex items-center gap-1.5">
                  <Check size={14} className="text-[#bde38d]" /> حفظ ترتیب
                  صفحه‌ها
                </span>
                <span className="flex items-center gap-1.5">
                  <Check size={14} className="text-[#bde38d]" /> خروجی قابل
                  ویرایش
                </span>
                <span className="flex items-center gap-1.5">
                  <Check size={14} className="text-[#bde38d]" /> مناسب متن چاپی
                  فارسی
                </span>
              </div>
            </div>
            <div className="absolute bottom-0 left-7 hidden h-40 w-40 items-center justify-center rounded-t-full border border-white/10 bg-white/[.035] sm:flex xl:left-14">
              <BookOpen
                size={62}
                strokeWidth={1}
                className="text-[#bde38d]/80"
              />
              <span className="absolute right-7 top-8 size-2 rounded-full bg-[#bde38d]" />
            </div>
          </section>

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
              <span className="flex items-center gap-1.5 rounded-full bg-[#f0f5f1] px-3 py-1.5 text-[10px] font-semibold text-[#728279]">
                <Zap size={13} className="text-[#369b68]" /> موتور سریع Ketab
                OCR
              </span>
            </div>

            <section
              id="process"
              aria-labelledby="process-title"
              className="mb-5 rounded-[22px] border border-[#d6e5d9] bg-[#e5f1e7] p-5 sm:p-6"
            >
              <div className="mb-4 flex items-center gap-3">
                <span className="grid size-9 place-items-center rounded-xl bg-[#d1e7d6] text-[#247d52]">
                  <Sparkles size={17} />
                </span>
                <div>
                  <h3 id="process-title" className="text-sm font-bold">
                    مراحل انجام کار
                  </h3>
                  <p className="mt-0.5 text-[10px] text-[#72877a]">
                    از فایل اسکن‌شده تا خروجی آمادهٔ دانلود
                  </p>
                </div>
              </div>
              <ol className="grid gap-4 sm:grid-cols-3 sm:gap-3">
                {[
                  {
                    icon: FileUp,
                    title: "انتخاب فایل",
                    description: "فایل PDF یا تصویر صفحه‌ها را وارد کن.",
                    complete: Boolean(file),
                  },
                  {
                    icon: ScanText,
                    title: "استخراج متن",
                    description: "صفحه‌ها با OCR فارسی پردازش می‌شوند.",
                    complete: Boolean(downloads),
                    active: busy,
                  },
                  {
                    icon: Download,
                    title: "دریافت خروجی",
                    description: "فایل TXT، Word یا PDF را دانلود کن.",
                    complete: Boolean(downloads),
                  },
                ].map(({ icon: Icon, title, description, complete, active }, index) => (
                  <li key={title} className="flex items-start gap-3">
                    <span
                      className={`relative grid size-9 shrink-0 place-items-center rounded-xl ${complete ? "bg-[#cde7d3] text-[#176c48]" : active && index === 1 ? "bg-[#d8e8cc] text-[#66833c]" : "bg-white/80 text-[#91a197]"}`}
                    >
                      {complete ? (
                        <Check size={17} />
                      ) : active && index === 1 ? (
                        <LoaderCircle size={17} className="animate-spin" />
                      ) : (
                        <Icon size={16} />
                      )}
                    </span>
                    <span className="pt-0.5">
                      <span className="block text-xs font-bold text-[#30493b]">
                        {title}
                      </span>
                      <span className="mt-1 block text-[10px] leading-5 text-[#72877a]">
                        {description}
                      </span>
                    </span>
                  </li>
                ))}
              </ol>
            </section>

            <div className="overflow-hidden rounded-[22px] border border-[#d8e6da] bg-[#f8fbf8] shadow-[0_14px_38px_-28px_#284b35]">
              <div className="grid lg:grid-cols-[1.04fr_.96fr]">
                <div className="p-5 sm:p-7">
                  <div className="mb-5 flex items-center gap-3">
                    <span className="grid size-9 place-items-center rounded-xl bg-[#edf6f0] text-[#208058]">
                      <FileUp size={17} />
                    </span>
                    <div>
                      <h3 className="text-sm font-bold">فایل ورودی</h3>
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
                    onDrop={onDrop}
                    className={`group relative flex min-h-[230px] flex-col items-center justify-center rounded-2xl border border-dashed px-5 py-7 text-center transition duration-200 ${dragging ? "border-[#3b9568] bg-[#e1f1e5]" : "border-[#bad1bf] bg-[#f1f7f2] hover:border-[#62a77b] hover:bg-[#eaf4ec]"}`}
                  >
                    <span
                      className={`mb-3 grid size-14 place-items-center rounded-[18px] transition ${dragging ? "bg-[#c8e6d0] text-[#126b48]" : "bg-[#e0eee3] text-[#247d52] shadow-[0_5px_16px_-10px_#1a5635]"}`}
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
                      onChange={onFileChange}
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
                      PDF، JPG یا PNG{" "}
                      <span className="mx-1 text-[#ccd4cd]">·</span> حداکثر ۵۰
                      مگابایت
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
                        onClick={() => {
                          setFile(null);
                          setStatus("");
                          setDownloads(undefined);
                          setPageCount(0);
                        }}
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
                    onClick={startOcr}
                    disabled={!file || busy}
                    className="mt-4 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#e9f3ec] px-4 text-sm font-extrabold text-[#176c48] transition hover:bg-[#dceee2] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2b9361] disabled:cursor-not-allowed disabled:opacity-45"
                  >
                    {busy ? (
                      <>
                        <LoaderCircle size={17} className="animate-spin" /> در
                        حال استخراج متن…
                      </>
                    ) : (
                      <>
                        <ScanText size={17} /> شروع استخراج متن{" "}
                        <ChevronLeft size={15} />
                      </>
                    )}
                  </button>
                </div>

                <aside
                  id="downloads"
                  aria-labelledby="downloads-title"
                  className="scroll-mt-24 border-t border-[#dfeae1] bg-[#f2f8f3] p-5 sm:p-7 lg:border-r lg:border-t-0"
                >
                  <div className="mb-5 flex items-center gap-3">
                    <span className="grid size-9 place-items-center rounded-xl bg-[#dceee1] text-[#247d52]">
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
                    {[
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
                    ].map(({ label, format, detail, icon: Icon, href }) => {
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
              </div>

              {(busy || pageCount > 0) && (
                <div className="border-t border-[#edf0ed] bg-white px-5 py-3.5 sm:px-7">
                  <div className="flex items-center justify-between gap-3 text-[11px]">
                    <span className="flex items-center gap-2 font-semibold text-[#486451]">
                      {busy && (
                        <LoaderCircle
                          size={14}
                          className="animate-spin text-[#258052]"
                        />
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
              )}
            </div>
          </section>

          <footer className="mt-8 flex flex-wrap items-center justify-between gap-2 border-t border-[#e7ebe7] pt-5 text-[10px] text-[#98a39b]">
            <span>
              <span dir="ltr">OCR Studio</span>{" "}
              <span className="text-[#a1aaa3]">· تبدیل هوشمند کتاب</span>
            </span>
            <span className="flex items-center gap-1.5">
              <ShieldCheck size={13} /> ساخته‌شده برای متن فارسی چاپی
            </span>
          </footer>
        </main>
      </div>
    </div>
  );
}
