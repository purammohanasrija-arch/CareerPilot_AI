import fitz

def extract_pdf_text(pdf_bytes: bytes) -> str:
    """Extract text from a PDF held in memory; no uploaded file is saved."""
    with fitz.open(stream=pdf_bytes, filetype="pdf") as document:
        return "\n".join(page.get_text("text") for page in document).strip()
