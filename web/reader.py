import json
import shutil
import sys
from pathlib import Path

import pikepdf
from PIL import Image
from ketab_ocr.book.convert import convert, load_models
from ketab_ocr.book.output.searchable_pdf import write_searchable_pdf
from ketab_ocr.book.page import Source


def report(index, page):
    text = "\n".join(line.text for line in page.in_order())
    print(json.dumps({"page": index + 1, "text": text}), flush=True)


source = Path(sys.argv[1])
output = source.parent / "result"
result = convert(source, output, models=load_models(threads=4), progress=report)

text = "\n\n".join("\n".join(line.text for line in page.in_order()) for page in result.pages)
(output / "book.txt").write_text("\ufeff" + text, encoding="utf-8")

searchable_pdf = result.searchable_pdf
if source.suffix.lower() != ".pdf":
    source_pdf = output / "source.pdf"
    with Image.open(source) as image:
        image.convert("RGB").save(source_pdf, "PDF", resolution=72)
    for index, page in enumerate(result.pages):
        page.source = Source(str(source_pdf), index, 1.0, False, True)
        image_path = output / "pages" / f"{page.name}.jpg"
        with Image.open(source) as image:
            image.convert("RGB").save(image_path, "JPEG", quality=88)
    searchable_pdf = output / "searchable.pdf"
    write_searchable_pdf(result.pages, output / "pages", searchable_pdf)

book_pdf = output / "book.pdf"
if source.suffix.lower() == ".pdf" and searchable_pdf is not None:
    # The OCR library emits text layers only for pages that needed OCR. Put those
    # pages back into the original PDF so mixed scanned/native books stay complete.
    needs_layer = [page for page in result.pages if page.source is not None and not page.source.has_text]
    with pikepdf.Pdf.open(source) as original, pikepdf.Pdf.open(searchable_pdf) as layers:
        combined = pikepdf.Pdf.new()
        layer_index = 0
        for page_index, original_page in enumerate(original.pages):
            if layer_index < len(needs_layer) and needs_layer[layer_index].source.index == page_index:
                combined.pages.append(layers.pages[layer_index])
                layer_index += 1
            else:
                combined.pages.append(original_page)
        combined.save(book_pdf)
elif searchable_pdf is not None:
    shutil.copyfile(searchable_pdf, book_pdf)
elif source.suffix.lower() == ".pdf":
    shutil.copyfile(source, book_pdf)
else:
    shutil.copyfile(output / "source.pdf", book_pdf)

if result.docx is None or not result.docx.is_file():
    raise RuntimeError("Ketab OCR did not create the Word document")
print(json.dumps({"artifactReady": True, "pageCount": len(result.pages)}), flush=True)

