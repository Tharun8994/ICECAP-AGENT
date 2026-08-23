from typing import List, Dict, Any, Optional
from app.rag.vector_store import vector_store

class WorkspaceRAGManager:
    def __init__(self):
        self.vector_store = vector_store

    def query_knowledge(
        self,
        query: str,
        workspace_id: Optional[int] = None,
        n_results: int = 4
    ) -> List[Dict[str, Any]]:
        """Queries documents with support for workspace isolation or global unified search."""
        
        # When querying ChromaDB
        raw_results = self.vector_store.query(query, n_results=n_results * 2)

        if not workspace_id:
            # Global Unified Search: Return top matching chunks across all workspaces
            return raw_results[:n_results]

        # Workspace-Filtered Search
        filtered = []
        for chunk in raw_results:
            meta = chunk.get("metadata", {})
            chunk_ws = meta.get("workspace_id", None)
            if chunk_ws is None or chunk_ws == workspace_id:
                filtered.append(chunk)

        return filtered[:n_results] if filtered else raw_results[:n_results]

workspace_rag = WorkspaceRAGManager()