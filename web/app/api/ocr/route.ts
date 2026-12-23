import { randomUUID } from "node:crypto";
import { spawn, type ChildProcessWithoutNullStreams } from "node:child_process";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { createInterface } from "node:readline";

export const runtime = "nodejs";

const limit = 50 * 1024 * 1024;
const fail = (error: string, status: number) =>
  Response.json({ error }, { status });
const keepForMs = 60 * 60 * 1000;
type OcrJob = { directory: string; expiresAt: number };
const appState = globalThis as typeof globalThis & {
  ocrBusy?: boolean;
  ocrJobs?: Map<string, OcrJob>;
};
appState.ocrJobs ??= new Map<string, OcrJob>();

export async function POST(request: Request) {
  const bytes = Buffer.from(await request.arrayBuffer());
  if (!bytes.length || bytes.length > limit)
    return fail("حجم فایل باید بین صفر و ۵۰ مگابایت باشد.", 413);
  const ext =
    bytes.subarray(0, 5).toString() === "%PDF-"
      ? "pdf"
      : bytes.subarray(0, 8).toString("hex") === "89504e470d0a1a0a"
        ? "png"
        : bytes.subarray(0, 3).toString("hex") === "ffd8ff"
          ? "jpg"
          : null;
  if (!ext) return fail("فایل PDF، PNG یا JPEG معتبر انتخاب کنید.", 400);

  const serviceUrl = process.env.OCR_SERVICE_URL?.replace(/\/$/, "");
  if (serviceUrl) {
    const token = process.env.OCR_SERVICE_TOKEN;
    if (!token) return fail("تنظیمات سرویس OCR کامل نیست.", 503);
    let upstream: Response;
    try {
      upstream = await fetch(`${serviceUrl}/ocr`, {
        method: "POST",
        headers: {
          "Content-Type": "application/octet-stream",
          "Content-Length": String(bytes.length),
          "X-OCR-Service-Token": token,
          "X-Original-Filename":
            request.headers.get("x-original-filename") ?? `scan.${ext}`,
        },
        body: new Uint8Array(bytes),
        cache: "no-store",
        signal: request.signal,
      });
    } catch {
      return fail("سرویس OCR در دسترس نیست.", 502);
    }
    if (!upstream.ok || !upstream.body)
      return new Response(upstream.body, {
        status: upstream.status,
        headers: {
          "Content-Type":
            upstream.headers.get("content-type") ?? "application/json",
        },
      });

    const reader = upstream.body.getReader();
    const decoder = new TextDecoder();
    let pending = "";
    const stream = new ReadableStream<Uint8Array>({
      async pull(controller) {
        const { value, done } = await reader.read();
        if (done) {
          if (pending.trim())
            controller.enqueue(new TextEncoder().encode(`${pending}\n`));
          controller.close();
          return;
        }
        pending += decoder.decode(value, { stream: true });
        const lines = pending.split("\n");
        pending = lines.pop() ?? "";
        for (const line of lines) {
          if (!line.trim()) continue;
          try {
            const message = JSON.parse(line) as {
              done?: boolean;
              error?: string;
              [key: string]: unknown;
            };
            if (message.done) {
              message.downloads = {
                txt: `/api/ocr/${message.jobId}/txt`,
                docx: `/api/ocr/${message.jobId}/docx`,
                pdf: `/api/ocr/${message.jobId}/pdf`,
              };
            }
            controller.enqueue(
              new TextEncoder().encode(`${JSON.stringify(message)}\n`),
            );
          } catch {
            controller.enqueue(new TextEncoder().encode(`${line}\n`));
          }
        }
      },
      async cancel() {
        await reader.cancel();
      },
    });
    return new Response(stream, {
      headers: {
        "Content-Type": "application/x-ndjson; charset=utf-8",
        "Cache-Control": "no-store",
      },
    });
  }

  if (appState.ocrBusy) return fail("کتاب دیگری در حال پردازش است.", 409);
  appState.ocrBusy = true;

  const jobId = randomUUID();
  let child: ChildProcessWithoutNullStreams | undefined;
  let retained = false;
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      let folder: string | undefined;
      const stop = () => child?.kill();
      const send = (data: Record<string, unknown>) =>
        controller.enqueue(
          new TextEncoder().encode(`${JSON.stringify(data)}\n`),
        );

      try {
        folder = await mkdtemp(path.join(tmpdir(), "ketab-"));
        const requestedHeader = request.headers.get("x-original-filename");
        const requestedName = requestedHeader
          ? decodeURIComponent(requestedHeader)
          : `scan.${ext}`;
        const safeName = path
          .basename(requestedName)
          .replace(/[^\p{L}\p{N}._-]+/gu, "_");
        const input = path.join(/* turbopackIgnore: true */
          folder,
          `${path.parse(safeName).name || "book"}.${ext}`,
        );
        await writeFile(input, bytes);
        const python =
          process.env.OCR_PYTHON ||
          path.resolve("..", "venv", "Scripts", "python.exe");
        child = spawn(
          /*turbopackIgnore: true*/ python,
          ["-B", path.resolve("reader.py"), input],
          {
            windowsHide: true,
            timeout: 3_600_000,
            env: {
              ...process.env,
              HF_HUB_OFFLINE: process.env.HF_HUB_OFFLINE ?? "1",
            },
          },
        );

        request.signal.addEventListener("abort", stop);
        child.stderr.on("data", (data: Buffer) =>
          console.error(data.toString()),
        );
        const closed = new Promise<number>((resolve) => {
          child?.on("error", (error: Error) => {
            console.error(error);
            resolve(-1);
          });
          child?.on("close", (code) => resolve(code ?? -1));
        });

        let pages = 0;
        let artifactsReady = false;
        for await (const line of createInterface({ input: child.stdout })) {
          const message = JSON.parse(line) as {
            page?: number;
            text?: string;
            artifactReady?: boolean;
          };
          if (message.artifactReady) {
            artifactsReady = true;
          } else {
            send(message);
            pages += 1;
          }
        }
        if ((await closed) !== 0 || !pages || !artifactsReady || !folder)
          throw new Error("OCR or export failed");

        const jobDirectory = folder;
        const expiresAt = Date.now() + keepForMs;
        appState.ocrJobs?.set(jobId, { directory: jobDirectory, expiresAt });
        const cleanup = setTimeout(() => {
          appState.ocrJobs?.delete(jobId);
          void rm(jobDirectory, { recursive: true, force: true }).catch(
            console.error,
          );
        }, keepForMs);
        cleanup.unref();
        retained = true;
        send({
          done: true,
          downloads: {
            txt: `/api/ocr/${jobId}/txt`,
            docx: `/api/ocr/${jobId}/docx`,
            pdf: `/api/ocr/${jobId}/pdf`,
          },
        });
      } catch (error) {
        stop();
        console.error(error);
        if (controller.desiredSize !== null)
          send({
            error: "پردازش کامل نشد. سلامت فایل و نصب مدل‌ها را بررسی کنید.",
          });
      } finally {
        request.signal.removeEventListener("abort", stop);
        appState.ocrBusy = false;
        if (controller.desiredSize !== null) controller.close();
        if (folder && !retained)
          await rm(folder, {
            recursive: true,
            force: true,
            maxRetries: 3,
          }).catch(console.error);
      }
    },
    cancel() {
      child?.kill();
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "application/x-ndjson; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}
