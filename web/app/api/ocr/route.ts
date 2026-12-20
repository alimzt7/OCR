import { spawn, type ChildProcessWithoutNullStreams } from "node:child_process";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { createInterface } from "node:readline";

export const runtime = "nodejs";

const limit = 50 * 1024 * 1024;
const fail = (error: string, status: number) => Response.json({ error }, { status });
const appState = globalThis as typeof globalThis & { ocrBusy?: boolean };

export async function POST(request: Request) {
  const size = Number(request.headers.get("content-length"));
  if (!size || size > limit) return fail("حجم فایل باید بین صفر و ۵۰ مگابایت باشد.", 413);

  const bytes = Buffer.from(await request.arrayBuffer());
  const ext = bytes.subarray(0, 5).toString() === "%PDF-" ? "pdf"
    : bytes.subarray(0, 8).toString("hex") === "89504e470d0a1a0a" ? "png"
    : bytes.subarray(0, 3).toString("hex") === "ffd8ff" ? "jpg" : null;
  if (!ext) return fail("فایل PDF، PNG یا JPEG معتبر انتخاب کنید.", 400);
  if (appState.ocrBusy) return fail("کتاب دیگری در حال پردازش است.", 409);
  appState.ocrBusy = true;

  let child: ChildProcessWithoutNullStreams | undefined;
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      let folder: string | undefined;
      const stop = () => child?.kill();
      const send = (data: Record<string, unknown>) => controller.enqueue(new TextEncoder().encode(`${JSON.stringify(data)}\n`));

      try {
        folder = await mkdtemp(path.join(tmpdir(), "ketab-"));
        const input = path.join(folder, `scan.${ext}`);
        await writeFile(input, bytes);
        const python = process.env.OCR_PYTHON || path.resolve("..", "venv", "Scripts", "python.exe");
        child = spawn(/*turbopackIgnore: true*/ python, ["-B", path.resolve("reader.py"), input], {
          windowsHide: true,
          timeout: 3_600_000,
          env: { ...process.env, HF_HUB_OFFLINE: process.env.HF_HUB_OFFLINE ?? "1" },
        });

        request.signal.addEventListener("abort", stop);
        child.stderr.on("data", (data: Buffer) => console.error(data.toString()));
        const closed = new Promise<number>((resolve) => {
          child?.on("error", (error: Error) => { console.error(error); resolve(-1); });
          child?.on("close", (code) => resolve(code ?? -1));
        });

        let pages = 0;
        for await (const line of createInterface({ input: child.stdout })) {
          const page = JSON.parse(line) as { page: number; text: string };
          send(page);
          pages += 1;
        }
        if (await closed !== 0 || !pages) throw new Error("OCR failed");
        send({ done: true });
      } catch (error) {
        stop();
        console.error(error);
        if (controller.desiredSize !== null) send({ error: "پردازش کامل نشد. سلامت فایل و نصب مدل‌ها را بررسی کنید." });
      } finally {
        request.signal.removeEventListener("abort", stop);
        appState.ocrBusy = false;
        if (controller.desiredSize !== null) controller.close();
        if (folder) await rm(folder, { recursive: true, force: true, maxRetries: 3 }).catch(console.error);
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
