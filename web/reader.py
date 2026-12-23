import json
import os
import subprocess
import sys
import unicodedata
from pathlib import Path
from tempfile import TemporaryDirectory

from docx import Document
from docx.enum.style import WD_STYLE_TYPE
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.shared import Inches, Pt
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from ketab_ocr.book.convert import convert, load_models


def set_bidi(paragraph, font="B Nazanin", alignment="start"):
    properties = paragraph._p.get_or_add_pPr()
    bidi = properties.find(qn("w:bidi"))
    if bidi is None:
        bidi = OxmlElement("w:bidi")
        properties.append(bidi)
    bidi.set(qn("w:val"), "1")

    # In a bidi paragraph, logical start is the right edge. This is more
    # reliable than a physical right alignment when Word lays out Persian.
    justification = properties.find(qn("w:jc"))
    if justification is None:
        justification = OxmlElement("w:jc")
        properties.append(justification)
    justification.set(qn("w:val"), alignment)

    for run in paragraph.runs:
        run_properties = run._r.get_or_add_rPr()
        fonts = run_properties.rFonts
        if fonts is None:
            fonts = OxmlElement("w:rFonts")
            run_properties.insert(0, fonts)
        for key in ("ascii", "hAnsi", "eastAsia", "cs"):
            fonts.set(qn(f"w:{key}"), font)
        if any(unicodedata.bidirectional(char) in {"R", "AL"} for char in run.text):
            rtl = run_properties.find(qn("w:rtl"))
            if rtl is None:
                rtl = OxmlElement("w:rtl")
                run_properties.append(rtl)
            rtl.set(qn("w:val"), "1")


def add_field(paragraph, instruction):
    run = paragraph.add_run()
    begin = OxmlElement("w:fldChar")
    begin.set(qn("w:fldCharType"), "begin")
    instr = OxmlElement("w:instrText")
    instr.set(qn("xml:space"), "preserve")
    instr.text = instruction
    separate = OxmlElement("w:fldChar")
    separate.set(qn("w:fldCharType"), "separate")
    text = OxmlElement("w:t")
    text.text = "1"
    end = OxmlElement("w:fldChar")
    end.set(qn("w:fldCharType"), "end")
    run._r.extend([begin, instr, separate, text, end])


def iter_paragraphs(container):
    yield from container.paragraphs
    for table in container.tables:
        for row in table.rows:
            for cell in row.cells:
                yield from iter_paragraphs(cell)


def format_docx(path: Path, title: str) -> None:
    document = Document(path)
    styles = document.styles
    normal = styles["Normal"]
    normal.font.name = "B Nazanin"
    normal._element.rPr.rFonts.set(qn("w:eastAsia"), "B Nazanin")
    normal._element.rPr.rFonts.set(qn("w:cs"), "B Nazanin")
    normal.font.size = normal.font.size or Pt(11)
    for name, size, bold in (("Heading 1", 16, True), ("Heading 2", 13, True), ("Title", 22, True)):
        if name not in styles:
            styles.add_style(name, WD_STYLE_TYPE.PARAGRAPH)
        style = styles[name]
        style.font.name = "B Nazanin"
        style._element.rPr.rFonts.set(qn("w:eastAsia"), "B Nazanin")
        style._element.rPr.rFonts.set(qn("w:cs"), "B Nazanin")
        style.font.size = Pt(size)
        style.font.bold = bold

    paragraphs = list(iter_paragraphs(document))
    for paragraph in paragraphs:
        paragraph.paragraph_format.line_spacing = 1.35
        paragraph.paragraph_format.space_after = Pt(6)
        for run in paragraph.runs:
            run.font.name = "B Nazanin"
            run._element.rPr.rFonts.set(qn("w:eastAsia"), "B Nazanin")
            run._element.rPr.rFonts.set(qn("w:cs"), "B Nazanin")
        if paragraph.style.name == "Heading 1":
            paragraph.paragraph_format.page_break_before = True

    if document.paragraphs:
        first = document.paragraphs[0]
        if first.text.strip() and first.style.name in {"Title", "Normal"}:
            if first.text.strip().lower() in {"scan", "book"}:
                first.text = title
            first.style = styles["Title"]
            first.alignment = WD_ALIGN_PARAGRAPH.CENTER

    for paragraph in paragraphs:
        set_bidi(
            paragraph,
            alignment="center" if paragraph.style.name == "Title" else "start",
        )

    for table in document.tables:
        properties = table._tbl.tblPr
        direction = properties.find(qn("w:bidiVisual"))
        if direction is None:
            direction = OxmlElement("w:bidiVisual")
            properties.append(direction)
        direction.set(qn("w:val"), "1")

    section = document.sections[0]
    section.top_margin = Inches(0.8)
    section.bottom_margin = Inches(0.75)
    section.left_margin = Inches(0.8)
    section.right_margin = Inches(0.8)
    header = section.header.paragraphs[0]
    header.text = title
    set_bidi(header)
    header.runs[0].font.name = "B Nazanin"
    header.runs[0]._element.rPr.rFonts.set(qn("w:eastAsia"), "B Nazanin")
    header.runs[0]._element.rPr.rFonts.set(qn("w:cs"), "B Nazanin")
    footer = section.footer.paragraphs[0]
    footer.alignment = WD_ALIGN_PARAGRAPH.CENTER
    footer.add_run("صفحه ")
    add_field(footer, "PAGE")
    set_bidi(footer, alignment="center")
    for run in footer.runs:
        run.font.name = "B Nazanin"
        run._element.rPr.rFonts.set(qn("w:eastAsia"), "B Nazanin")
        run._element.rPr.rFonts.set(qn("w:cs"), "B Nazanin")

    document.core_properties.title = title
    document.core_properties.subject = "متن استخراج‌شده با OCR فارسی"
    document.core_properties.comments = "ساخته‌شده توسط OCR Studio"
    update_fields = document.settings.element.find(qn("w:updateFields"))
    if update_fields is None:
        update_fields = OxmlElement("w:updateFields")
        document.settings.element.append(update_fields)
    update_fields.set(qn("w:val"), "true")
    document.save(path)


def report(index, page):
    text = "\n".join(line.text for line in page.in_order())
    print(json.dumps({"page": index + 1, "text": text}), flush=True)


source = Path(sys.argv[1])
output = source.parent / "result"
result = convert(source, output, models=load_models(threads=4), progress=report)

text = "\n\n".join("\n".join(line.text for line in page.in_order()) for page in result.pages)
(output / "book.txt").write_text("\ufeff" + text, encoding="utf-8")

if result.docx is None or not result.docx.is_file():
    raise RuntimeError("Ketab OCR did not create the Word document")

title = source.stem.replace("_", " ").strip() or "کتاب استخراج‌شده"
format_docx(result.docx, title)

book_pdf = output / "book.pdf"
if os.name == "nt":
    # Use Word on Windows so the PDF follows the already-verified DOCX layout.
    script = r"""
param([string]$docxPath, [string]$pdfPath)
$ErrorActionPreference = 'Stop'
$word = $null
$doc = $null
try {
    $word = New-Object -ComObject Word.Application
    $word.Visible = $false
    $word.DisplayAlerts = 0
    $doc = $word.Documents.Open($docxPath, $false, $true, $false)
    $doc.Fields.Update()
    foreach ($section in $doc.Sections) {
        foreach ($header in $section.Headers) { $header.Range.Fields.Update() }
        foreach ($footer in $section.Footers) { $footer.Range.Fields.Update() }
    }
    $doc.ExportAsFixedFormat($pdfPath, 17)
} finally {
    if ($doc) { $doc.Close($false) }
    if ($word) {
        $word.Quit()
        [void][Runtime.InteropServices.Marshal]::FinalReleaseComObject($word)
    }
}
"""
    with TemporaryDirectory(prefix="ketab-word-") as temp_dir:
        script_path = Path(temp_dir) / "export-pdf.ps1"
        script_path.write_text(script, encoding="utf-8")
        powershell = os.environ.get("OCR_POWERSHELL", "powershell.exe")
        completed = subprocess.run(
            [powershell, "-NoProfile", "-NonInteractive", "-ExecutionPolicy", "Bypass", "-File", str(script_path), str(result.docx.resolve()), str(book_pdf.resolve())],
            capture_output=True, text=True, timeout=180, check=False,
        )
else:
    # The Linux OCR container uses LibreOffice headless for the same DOCX.
    book_pdf.unlink(missing_ok=True)
    completed = subprocess.run(
        [os.environ.get("OCR_SOFFICE", "soffice"), "--headless", "--convert-to", "pdf", "--outdir", str(output), str(result.docx.resolve())],
        capture_output=True, text=True, timeout=180, check=False,
    )
if completed.returncode != 0 or not book_pdf.is_file() or not book_pdf.stat().st_size:
    details = (completed.stderr or completed.stdout).strip()
    raise RuntimeError(f"PDF export failed: {details}")

print(json.dumps({"artifactReady": True, "pageCount": len(result.pages)}), flush=True)

