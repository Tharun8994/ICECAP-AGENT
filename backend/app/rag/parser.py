import os
from pathlib import Path
from typing import List, Dict, Any

class DocumentChunker:
    def __init__(self, chunk_size: int = 500, chunk_overlap: int = 80):
        self.chunk_size = chunk_size
        self.chunk_overlap = chunk_overlap

    def split_text(self, text: str) -> List[str]:
        """Split text into overlapping character chunks cleanly."""
        if not text or not text.strip():
            return []
        
        paragraphs = text.split("\n\n")
        chunks = []
        current_chunk = ""

        for para in paragraphs:
            para = para.strip()
            if not para:
                continue

            if len(current_chunk) + len(para) + 2 <= self.chunk_size:
                current_chunk += ("\n\n" if current_chunk else "") + para
            else:
                if current_chunk:
                    chunks.append(current_chunk)
                # If paragraph itself is longer than chunk size, split by lines/sentences
                if len(para) > self.chunk_size:
                    for i in range(0, len(para), self.chunk_size - self.chunk_overlap):
                        sub_chunk = para[i:i + self.chunk_size].strip()
                        if sub_chunk:
                            chunks.append(sub_chunk)
                    current_chunk = ""
                else:
                    current_chunk = para

        if current_chunk:
            chunks.append(current_chunk)

        return chunks

def extract_text_from_file(file_path: str) -> str:
    """Extract raw text from PDF, DOCX, TXT, MD, CSV, JSON, code files."""
    path = Path(file_path)
    ext = path.suffix.lower()

    if not path.exists():
        raise FileNotFoundError(f"File not found: {file_path}")

    # Plain text and code formats
    if ext in [".txt", ".md", ".json", ".csv", ".py", ".js", ".jsx", ".ts", ".tsx", ".html", ".css", ".sql", ".yaml", ".yml", ".xml", ".log"]:
        with open(path, "r", encoding="utf-8", errors="ignore") as f:
            return f.read()

    # PDF format
    elif ext == ".pdf":
        try:
            from pypdf import PdfReader
            reader = PdfReader(str(path))
            text_pages = []
            for i, page in enumerate(reader.pages):
                page_text = page.extract_text()
                if page_text:
                    text_pages.append(f"[Page {i + 1}]\n{page_text}")
            return "\n\n".join(text_pages)
        except Exception as e:
            return f"Error extracting PDF text: {str(e)}"

    # DOCX format
    elif ext == ".docx":
        try:
            import docx
            doc = docx.Document(str(path))
            return "\n\n".join([p.text for p in doc.paragraphs if p.text.strip()])
        except Exception as e:
            return f"Error extracting DOCX text: {str(e)}"

    else:
        # Fallback raw read
        with open(path, "r", encoding="utf-8", errors="ignore") as f:
            return f.read()

def parse_and_chunk_document(file_path: str, file_name: str) -> List[Dict[str, Any]]:
    """Extract, chunk, and attach metadata to all document segments."""
    text = extract_text_from_file(file_path)
    chunker = DocumentChunker(chunk_size=500, chunk_overlap=80)
    raw_chunks = chunker.split_text(text)

    chunks = []
    for idx, content in enumerate(raw_chunks):
        chunks.append({
            "chunk_id": f"{file_name}_chunk_{idx}",
            "text": content,
            "metadata": {
                "file_name": file_name,
                "file_path": file_path,
                "chunk_index": idx,
                "total_chunks": len(raw_chunks)
            }
        })
    return chunks