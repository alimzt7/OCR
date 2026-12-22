"use client";

import {
  BookOpen,
  Check,
  ChevronLeft,
  CloudUpload,
  Copy,
  Download,
  FileText,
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
  const [text, setText] = useState("");
  const [pageCount, setPageCount] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [copied, setCopied] = useState(false);
  const [downloads, setDownloads] = useState<OcrMessage["downloads"]>();
  const [edited, setEdited] = useState(false);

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
    setText("");
    setPageCount(0);
    setStatus("");
    setDownloads(undefined);
    setEdited(false);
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
    setText("");
    setPageCount(0);
    setStatus("داریم صفحه‌ها را بررسی می‌کنیم…");
    let textBuffer = "";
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
            if (textBuffer) setText((previous) => previous + textBuffer);
            if (message.downloads) setDownloads(message.downloads);
            setStatus(
              foundText
                ? "تبدیل تمام شد؛ متن را بازبینی و ذخیره کنید."
                : "متنی در این فایل پیدا نشد.",
            );
            return;
          }
          currentPage = message.page ?? currentPage;
          const pageText = message.text ?? "";
          processedPages += 1;
          foundText ||= Boolean(pageText.trim());
          textBuffer += `${processedPages > 1 ? "\n\n" : ""}${pageText}`;
          if (processedPages % 4 === 0) {
            setPageCount(currentPage);
            setText((previous) => previous + textBuffer);
            textBuffer = "";
            setStatus(`${currentPage.toLocaleString("fa-IR")} صفحه پردازش شد…`);
          }
        }
      }
    } catch (error) {
      if (textBuffer) setText((previous) => previous + textBuffer);
      setStatus(
        error instanceof Error ? error.message : "پردازش فایل ناموفق بود.",
      );
    } finally {
      setBusy(false);
    }
  }

  function downloadText() {
    if (!file || !text) return;
    const url = URL.createObjectURL(
      new Blob(["\uFEFF", text], { type: "text/plain;charset=utf-8" }),
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = `${file.name.replace(/\.[^.]+$/, "")}.txt`;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  async function copyText() {
    if (!text) return;
    await navigator.clipboard.writeText(text);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  }

  return (
    <div className="min-h-screen bg-[#f7f8f6] text-[#18352f]">
      <aside className="fixed inset-y-0 right-0 z-20 hidden w-[250px] flex-col border-l border-[#e7ebe7] bg-white px-5 py-6 lg:flex">
        <a
          href="#top"
          className="flex items-center gap-3 px-2"
          aria-label="کتاب‌خوان، صفحهٔ اصلی"
        >
          <span className="grid size-11 place-items-center rounded-2xl bg-[#e7f4ed] text-[#187452]">
            <BookOpen size={23} strokeWidth={2.2} />
          </span>
          <span>
            <strong className="block text-[19px] font-extrabold tracking-tight">
              کتاب‌خوان
            </strong>
            <small className="mt-0.5 block text-[10px] font-semibold tracking-[.16em] text-[#98a69e]">
              KETAB STUDIO
            </small>
          </span>
        </a>

        <div className="mt-12 px-3 text-[10px] font-bold tracking-[.2em] text-[#9aa69f]">
          فضای کاری
        </div>
        <nav className="mt-3 space-y-1.5" aria-label="ناوبری اصلی">
          <a
            href="#workspace"
            className="flex items-center gap-3 rounded-xl bg-[#eaf5ee] px-3.5 py-3 text-sm font-bold text-[#16734f]"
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
            href="#result"
            className="flex items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-medium text-[#718078] transition hover:bg-[#f4f7f4] hover:text-[#233d34]"
          >
            <FileText size={18} /> متن خروجی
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
        <header className="sticky top-0 z-10 border-b border-[#e8ece8]/90 bg-white/90 backdrop-blur-xl">
          <div className="mx-auto flex h-[68px] max-w-[1440px] items-center justify-between px-5 sm:px-8 xl:px-12">
            <div className="flex items-center gap-3 lg:hidden">
              <span className="grid size-9 place-items-center rounded-xl bg-[#e7f4ed] text-[#187452]">
                <BookOpen size={19} />
              </span>
              <span className="font-extrabold">کتاب‌خوان</span>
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

            <div className="overflow-hidden rounded-[22px] border border-[#e5ebe6] bg-white shadow-[0_14px_38px_-32px_#284b35]">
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
                    className={`group relative flex min-h-[230px] flex-col items-center justify-center rounded-2xl border border-dashed px-5 py-7 text-center transition duration-200 ${dragging ? "border-[#4aa67a] bg-[#f0f8f2]" : "border-[#cbd9ce] bg-[#fafcf9] hover:border-[#72b58d] hover:bg-[#f6faf6]"}`}
                  >
                    <span
                      className={`mb-3 grid size-14 place-items-center rounded-[18px] transition ${dragging ? "bg-[#dcefe2] text-[#19804f]" : "bg-white text-[#30916a] shadow-[0_5px_16px_-10px_#1a5635]"}`}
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
                          setText("");
                          setStatus("");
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

                <div
                  id="process"
                  className="scroll-mt-24 border-t border-[#edf0ed] bg-[#fcfdfb] p-5 sm:p-7 lg:border-r lg:border-t-0"
                >
                  <div className="mb-5 flex items-center gap-3">
                    <span className="grid size-9 place-items-center rounded-xl bg-[#f1f1e9] text-[#8a8250]">
                      <Sparkles size={17} />
                    </span>
                    <div>
                      <h3 className="text-sm font-bold">مراحل تبدیل</h3>
                      <p className="mt-0.5 text-[10px] text-[#8c9991]">
                        از اسکن تا متن قابل استفاده
                      </p>
                    </div>
                  </div>
                  <ol className="space-y-5">
                    {[
                      {
                        icon: FileUp,
                        title: "انتخاب فایل کتاب",
                        description: "یک فایل PDF یا تصویر صفحه‌ها وارد کن.",
                        complete: Boolean(file),
                      },
                      {
                        icon: ScanText,
                        title: "خواندن صفحه‌ها",
                        description:
                          "موتور، متن چاپی و ترتیب خواندن را استخراج می‌کند.",
                        complete: pageCount > 0,
                        active: busy,
                      },
                      {
                        icon: FileText,
                        title: "بازبینی و ذخیره",
                        description: "متن را مرور کن و فایل TXT بگیر.",
                        complete: Boolean(text) && !busy,
                      },
                    ].map(
                      (
                        { icon: Icon, title, description, complete, active },
                        index,
                      ) => (
                        <li key={title} className="flex gap-3.5">
                          <span
                            className={`relative grid size-9 shrink-0 place-items-center rounded-xl ${complete ? "bg-[#e8f4ec] text-[#247d52]" : active ? "bg-[#f1f5e9] text-[#779448]" : "bg-white text-[#9ba69e] ring-1 ring-[#edf0ed]"}`}
                          >
                            {complete ? (
                              <Check size={17} />
                            ) : active ? (
                              <LoaderCircle
                                size={17}
                                className="animate-spin"
                              />
                            ) : (
                              <Icon size={16} />
                            )}
                            {index < 2 && (
                              <span className="absolute -bottom-5 right-1/2 h-3 w-px translate-x-1/2 bg-[#e3e9e3]" />
                            )}
                          </span>
                          <span className="pt-0.5">
                            <span className="block text-xs font-bold text-[#35493d]">
                              {title}
                            </span>
                            <span className="mt-1 block text-[10px] leading-5 text-[#929d95]">
                              {description}
                            </span>
                          </span>
                        </li>
                      ),
                    )}
                  </ol>
                  <div className="mt-6 flex items-start gap-2.5 rounded-xl border border-[#e8eee8] bg-white p-3.5">
                    <ShieldCheck
                      size={16}
                      className="mt-0.5 shrink-0 text-[#4d9569]"
                    />
                    <p className="text-[10px] leading-5 text-[#7d8b81]">
                      فایل‌های اسکن‌شده برای پردازش به سرویس OCR همین برنامه
                      فرستاده می‌شوند.
                    </p>
                  </div>
                </div>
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

          <section id="result" className="mt-9 scroll-mt-24">
            <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
              <div>
                <div className="text-[11px] font-bold tracking-[.16em] text-[#96a39b]">
                  خروجی
                </div>
                <h2 className="mt-1 text-xl font-extrabold tracking-tight">
                  متن استخراج‌شده
                </h2>
              </div>
              {text && (
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={copyText}
                    className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-[#e2e9e3] bg-white px-3 text-[11px] font-semibold text-[#546b5b] transition hover:bg-[#f5f8f5]"
                  >
                    {copied ? <Check size={14} /> : <Copy size={14} />}
                    {copied ? "کپی شد" : "کپی متن"}
                  </button>
                  <button
                    type="button"
                    onClick={downloadText}
                    className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-[#1b7651] px-3 text-[11px] font-bold text-white transition hover:bg-[#155e41]"
                  >
                    <Download size={14} /> دانلود TXT
                  </button>
                  {downloads && (
                    <>
                      <a href={downloads.pdf} className="inline-flex min-h-9 items-center rounded-lg border border-[#e2e9e3] bg-white px-3 text-[11px] font-semibold text-[#546b5b] transition hover:bg-[#f5f8f5]">PDF</a>
                      <a href={downloads.docx} className="inline-flex min-h-9 items-center rounded-lg border border-[#e2e9e3] bg-white px-3 text-[11px] font-semibold text-[#546b5b] transition hover:bg-[#f5f8f5]">Word</a>
                    </>
                  )}
                </div>
              )}
            </div>
            <div className="overflow-hidden rounded-[20px] border border-[#e5ebe6] bg-white shadow-[0_12px_34px_-32px_#284b35]">
              {text ? (
                <>
                  <div className="flex items-center justify-between border-b border-[#edf0ed] px-4 py-3 sm:px-5">
                    <span className="flex items-center gap-2 text-[11px] font-semibold text-[#627268]">
                      <FileText size={15} className="text-[#39885e]" />
                      {file?.name.replace(/\.[^.]+$/, "")}.txt
                    </span>
                    <span className="text-[10px] text-[#99a39c]">
                      {text.length.toLocaleString("fa-IR")} نویسه
                    </span>
                  </div>
                  <textarea
                    aria-label="متن استخراج‌شده، قابل ویرایش"
                    dir="rtl"
                    value={text}
                    onChange={(event) => { setText(event.currentTarget.value); setEdited(true); }}
                    className="min-h-[300px] w-full resize-y border-0 bg-white px-5 py-5 text-right text-sm leading-9 text-[#33473b] outline-none placeholder:text-[#a3aea6] focus:ring-2 focus:ring-inset focus:ring-[#b7d9c1] sm:px-7"
                    placeholder="متن استخراج‌شده بعد از پردازش اینجا نمایش داده می‌شود…"
                  />
                  {edited && downloads && <p className="border-t border-[#edf0ed] px-5 py-2 text-[10px] text-[#89948c]">PDF و Word نسخهٔ اولیهٔ OCR هستند؛ دانلود TXT متن ویرایش‌شده را می‌گیرد.</p>}
                </>
              ) : (
                <div className="flex min-h-[190px] flex-col items-center justify-center px-5 text-center">
                  <span className="grid size-12 place-items-center rounded-2xl bg-[#f2f6f2] text-[#9cad9f]">
                    <FileText size={22} strokeWidth={1.6} />
                  </span>
                  <p className="mt-3 text-xs font-semibold text-[#76867a]">
                    هنوز متنی برای نمایش نیست
                  </p>
                  <p className="mt-1 text-[10px] text-[#a1aaa3]">
                    بعد از استخراج، متن کتاب اینجا ظاهر می‌شود.
                  </p>
                </div>
              )}
            </div>
          </section>

          <footer className="mt-8 flex flex-wrap items-center justify-between gap-2 border-t border-[#e7ebe7] pt-5 text-[10px] text-[#98a39b]">
            <span>
              کتاب‌خوان <span dir="ltr">· Ketab Studio</span>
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
