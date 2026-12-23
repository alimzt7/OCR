"use client";

import { useState } from "react";

export type OcrDownloads = {
  txt: string;
  docx: string;
  pdf: string;
};

type OcrMessage = {
  page?: number;
  text?: string;
  done?: boolean;
  downloads?: OcrDownloads;
  error?: string;
};

const MAX_FILE_SIZE = 50 * 1024 * 1024;

export function useOcrJob() {
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const [pageCount, setPageCount] = useState(0);
  const [downloads, setDownloads] = useState<OcrDownloads>();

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

  function clearFile() {
    if (busy) return;
    setFile(null);
    setStatus("");
    setDownloads(undefined);
    setPageCount(0);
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
          processedPages += 1;
          foundText ||= Boolean(message.text?.trim());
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

  return {
    file,
    busy,
    status,
    pageCount,
    downloads,
    chooseFile,
    clearFile,
    startOcr,
  };
}
