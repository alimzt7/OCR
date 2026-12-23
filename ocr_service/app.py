import asyncio
import hmac
import json
import os
import shutil
import sys
import time
import uuid
from pathlib import Path
from tempfile import gettempdir, mkdtemp

from fastapi import FastAPI, Request
from fastapi.responses import FileResponse, JSONResponse, StreamingResponse

SERVICE_DIR = Path(__file__).resolve().parent
ROOT = SERVICE_DIR.parent
READER = ROOT / "web" / "reader.py"
if not READER.is_file():  # In Docker, reader.py is copied beside app.py.
    READER = SERVICE_DIR / "reader.py"
MAX_BYTES = 50 * 1024 * 1024
KEEP_SECONDS = 60 * 60
JOBS: dict[str, tuple[Path, float]] = {}
LOCK = asyncio.Lock()
app = FastAPI(docs_url=None, redoc_url=None)


def authorized(request: Request) -> bool:
    expected = os.environ.get("OCR_SERVICE_TOKEN", "")
    supplied = request.headers.get("x-ocr-service-token", "")
    return bool(expected) and hmac.compare_digest(expected, supplied)


@app.post("/ocr")
async def ocr(request: Request):
    if not authorized(request):
        return JSONResponse({"error": "Unauthorized"}, status_code=401)
    if LOCK.locked():
        return JSONResponse({"error": "An OCR job is already running."}, status_code=409)

    body = await request.body()
    if not body or len(body) > MAX_BYTES:
        return JSONResponse({"error": "File must be between 1 byte and 50 MB."}, status_code=413)
    if body.startswith(b"%PDF-"):
        ext = "pdf"
    elif body.startswith(b"\x89PNG\r\n\x1a\n"):
        ext = "png"
    elif body.startswith(b"\xff\xd8\xff"):
        ext = "jpg"
    else:
        return JSONResponse({"error": "Expected a PDF, PNG, or JPEG file."}, status_code=400)

    await LOCK.acquire()
    job_id = str(uuid.uuid4())
    folder = Path(mkdtemp(prefix="ketab-ocr-", dir=gettempdir()))
    requested = Path(request.headers.get("x-original-filename", f"scan.{ext}")).name
    stem = "".join(c if c.isalnum() or c in "._-" else "_" for c in Path(requested).stem)[:100] or "book"
    source = folder / f"{stem}.{ext}"
    source.write_bytes(body)

    async def events():
        process = None
        try:
            process = await asyncio.create_subprocess_exec(
                sys.executable, "-B", str(READER), str(source),
                stdout=asyncio.subprocess.PIPE, stderr=asyncio.subprocess.PIPE,
                env={**os.environ, "HF_HUB_OFFLINE": os.environ.get("HF_HUB_OFFLINE", "0")},
            )
            stderr_task = asyncio.create_task(process.stderr.read())
            pages = 0
            ready = False
            assert process.stdout is not None
            async for raw in process.stdout:
                try:
                    message = json.loads(raw)
                except json.JSONDecodeError:
                    continue
                if message.get("artifactReady"):
                    ready = True
                elif "page" in message:
                    pages += 1
                    yield json.dumps(message, ensure_ascii=False) + "\n"
            code = await process.wait()
            stderr = (await stderr_task).decode(errors="replace")
            output = folder / "result"
            if code != 0 or not ready or pages == 0 or any(not (output / name).is_file() for name in ("book.txt", "book.docx", "book.pdf")):
                print(f"OCR job failed ({code}): {stderr[-4000:]}", file=sys.stderr, flush=True)
                yield json.dumps({"error": "پردازش کامل نشد. سلامت فایل و نصب مدل‌ها را بررسی کنید."}, ensure_ascii=False) + "\n"
                return
            JOBS[job_id] = (folder, time.time() + KEEP_SECONDS)
            yield json.dumps({"done": True, "jobId": job_id}, ensure_ascii=False) + "\n"
        except asyncio.CancelledError:
            if process and process.returncode is None:
                process.kill()
                await process.wait()
            raise
        finally:
            LOCK.release()
            if job_id not in JOBS:
                shutil.rmtree(folder, ignore_errors=True)

    return StreamingResponse(events(), media_type="application/x-ndjson")


@app.get("/ocr/{job_id}/{format}")
async def download(job_id: str, format: str, request: Request):
    if not authorized(request):
        return JSONResponse({"error": "Unauthorized"}, status_code=401)
    if format not in {"txt", "docx", "pdf"}:
        return JSONResponse({"error": "Unknown format."}, status_code=404)
    job = JOBS.get(job_id)
    if not job:
        return JSONResponse({"error": "خروجی پیدا نشد یا منقضی شده است."}, status_code=404)
    folder, expires = job
    if expires <= time.time():
        JOBS.pop(job_id, None)
        shutil.rmtree(folder, ignore_errors=True)
        return JSONResponse({"error": "زمان نگهداری خروجی تمام شده است."}, status_code=410)
    filename = {"txt": "book.txt", "docx": "book.docx", "pdf": "book.pdf"}[format]
    return FileResponse(folder / "result" / filename, filename=filename)
