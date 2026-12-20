import json
import sys
from pathlib import Path
from ketab_ocr.book.convert import convert, load_models


def report(index, page):
    text = "\n".join(line.text for line in page.in_order())
    print(json.dumps({"page": index + 1, "text": text}), flush=True)


source = Path(sys.argv[1])
convert(source, source.parent / "result", models=load_models(threads=4), progress=report)

