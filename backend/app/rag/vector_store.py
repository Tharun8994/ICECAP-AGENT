import os
import json
import math
from pathlib import Path
from typing import List, Dict, Any
from app.config import DATA_DIR, TOP_K_RESULTS

class LocalVectorStore:
    def __init__(self):
        self.store_file = DATA_DIR / "vector_index.json"
        self.chroma_available = False
        self.chroma_client = None
        self.chroma_collection = None
        self._chroma_initialized = False
        self.fallback_index = self._load_fallback_index()

    def _ensure_chroma(self):
        """Lazy initialization of ChromaDB on first use to ensure sub-second startup."""
        if self._chroma_initialized:
            return
        self._chroma_initialized = True
        try:
            import chromadb
            from chromadb.config import Settings
            from app.config import CHROMA_DB_PATH
            self.chroma_client = chromadb.PersistentClient(
                path=CHROMA_DB_PATH,
                settings=Settings(anonymized_telemetry=False)
            )
            self.chroma_collection = self.chroma_client.get_or_create_collection(
                name="workplace_knowledge_base"
            )
            self.chroma_available = True
        except Exception:
            self.chroma_available = False

    def _load_fallback_index(self) -> List[Dict[str, Any]]:
        if self.store_file.exists():
            try:
                with open(self.store_file, "r", encoding="utf-8") as f:
                    return json.load(f)
            except:
                return []
        return []

    def _save_fallback_index(self):
        with open(self.store_file, "w", encoding="utf-8") as f:
            json.dump(self.fallback_index, f, indent=2, ensure_ascii=False)

    def _tokenize(self, text: str) -> List[str]:
        return [w.lower().strip(".,!?;:()[]\"'") for w in text.split() if len(w) > 2]

    def _compute_relevance(self, query_tokens: List[str], text: str) -> float:
        if not query_tokens or not text:
            return 0.0
        doc_tokens = self._tokenize(text)
        if not doc_tokens:
            return 0.0
        
        matches = sum(1 for q in query_tokens if q in doc_tokens)
        return matches / (math.sqrt(len(query_tokens)) * math.sqrt(len(doc_tokens)) + 1e-5)

    def add_chunks(self, chunks: List[Dict[str, Any]]) -> int:
        if not chunks:
            return 0

        self._ensure_chroma()

        # 1. Store in ChromaDB if available
        if self.chroma_available and self.chroma_collection:
            try:
                ids = [c["chunk_id"] for c in chunks]
                documents = [c["text"] for c in chunks]
                metadatas = [c["metadata"] for c in chunks]
                self.chroma_collection.upsert(ids=ids, documents=documents, metadatas=metadatas)
            except:
                pass

        # 2. Store in high-speed local fallback index
        for c in chunks:
            self.fallback_index = [item for item in self.fallback_index if item["chunk_id"] != c["chunk_id"]]
            self.fallback_index.append(c)

        self._save_fallback_index()
        return len(chunks)

    def query(self, query_text: str, n_results: int = TOP_K_RESULTS) -> List[Dict[str, Any]]:
        self._ensure_chroma()

        if self.chroma_available and self.chroma_collection:
            try:
                if self.chroma_collection.count() > 0:
                    res = self.chroma_collection.query(query_texts=[query_text], n_results=min(n_results, self.chroma_collection.count()))
                    if res and "documents" in res and res["documents"] and res["documents"][0]:
                        matched = []
                        docs = res["documents"][0]
                        metas = res["metadatas"][0]
                        dists = res.get("distances", [[0.0] * len(docs)])[0]
                        for d, m, dist in zip(docs, metas, dists):
                            matched.append({
                                "content": d,
                                "metadata": m,
                                "similarity": round(max(0.0, 1.0 - (dist if dist else 0.0)), 3)
                            })
                        return matched
            except:
                pass

        # Resilient local fallback semantic scoring
        query_tokens = self._tokenize(query_text)
        scored_chunks = []

        for item in self.fallback_index:
            score = self._compute_relevance(query_tokens, item["text"])
            if score > 0.05 or any(t in item["text"].lower() for t in query_tokens):
                scored_chunks.append({
                    "content": item["text"],
                    "metadata": item.get("metadata", {}),
                    "similarity": round(min(1.0, score * 1.5 + 0.3), 3)
                })

        scored_chunks.sort(key=lambda x: x["similarity"], reverse=True)
        return scored_chunks[:n_results]

    def get_document_count(self) -> int:
        return len(self.fallback_index)

    def delete_by_file_name(self, file_name: str):
        self._ensure_chroma()
        if self.chroma_available and self.chroma_collection:
            try:
                self.chroma_collection.delete(where={"file_name": file_name})
            except:
                pass
        self.fallback_index = [item for item in self.fallback_index if item.get("metadata", {}).get("file_name") != file_name]
        self._save_fallback_index()

vector_store = LocalVectorStore()