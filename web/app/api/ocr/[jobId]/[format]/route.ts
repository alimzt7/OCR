import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import path from "node:path";
import { Readable } from "node:stream";

export const runtime = "nodejs";

type OcrJob = { directory: string; expiresAt: number };
const appState = globalThis as typeof globalThis & {
  ocrJobs?: Map<string, OcrJob>;
};

const formats = {
  txt: { filename: "book.txt", contentType: "text/plain; charset=utf-8" },
  docx: {
    filename: "book.docx",
    contentType:
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  },
  pdf: { filename: "book.pdf", contentType: "application/pdf" },
} as const;

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ jobId: string; format: string }> },
) {
  const { jobId, format } = await params;
  const job = appState.ocrJobs?.get(jobId);
  if (!job)
    return Response.json(
      { error: "این خروجی پیدا نشد یا منقضی شده است." },
      { status: 404 },
    );
  if (job.expiresAt <= Date.now()) {
    appState.ocrJobs?.delete(jobId);
    return Response.json(
      { error: "زمان نگهداری خروجی تمام شده است." },
      { status: 410 },
    );
  }
  if (!Object.hasOwn(formats, format))
    return Response.json({ error: "قالب خروجی نامعتبر است." }, { status: 404 });

  const selected = formats[format as keyof typeof formats];
  const filePath = path.join(job.directory, "result", selected.filename);
  try {
    const info = await stat(filePath);
    const body = Readable.toWeb(
      createReadStream(filePath),
    ) as ReadableStream<Uint8Array>;
    return new Response(body, {
      headers: {
        "Content-Type": selected.contentType,
        "Content-Length": String(info.size),
        "Content-Disposition": `attachment; filename="${selected.filename}"`,
        "Cache-Control": "private, no-store",
      },
    });
  } catch {
    return Response.json(
      { error: "فایل خروجی روی سرور پیدا نشد." },
      { status: 404 },
    );
  }
}
