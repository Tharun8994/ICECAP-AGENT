import re
from typing import Dict, Any, List, Optional
from app.rag.workspaces import workspace_rag
from app.llm.fallback import resilient_dispatcher
from app.llm.council import model_council
from app.personas.definitions import get_persona

GREETING_PATTERNS = [
    r"^(hi|hello|hey|greetings|good\s*(morning|afternoon|evening|day)|howdy|sup)[\s!.,?]*$",
    r"^(who\s*are\s*you|what\s*can\s*you\s*do|help|introduce\s*yourself)[\s!.,?]*$",
    r"^(thanks|thank\s*you|ok|okay|cool|great|awesome)[\s!.,?]*$"
]

def is_conversational_query(text: str) -> bool:
    cleaned = text.strip().lower()
    for pat in GREETING_PATTERNS:
        if re.match(pat, cleaned):
            return True
    return False

def get_conversational_reply(query: str, persona: Dict[str, Any]) -> str:
    cleaned = query.strip().lower()
    p_name = persona.get("name", "Workplace Support Assistant")
    
    if any(w in cleaned for w in ["thanks", "thank", "cool", "great", "awesome", "ok", "okay"]):
        return f"You're very welcome! Let me know if you need anything else regarding your workplace documents, code, or workflows."
        
    if any(w in cleaned for w in ["who are you", "what can you do", "introduce", "help"]):
        return (
            f"I am your **{p_name}**, powered by the local edge AI engine.\n\n"
            f"**Here is how I can assist you:**\n"
            f"* **Document Q&A:** Search and synthesize indexed SOPs, contracts, and codebases in your workspace.\n"
            f"* **Smart Viewport Vision:** Click the camera icon to analyze screenshots or triage on-screen errors.\n"
            f"* **Safe Terminal Actions:** Run diagnostic shell commands with strict security verification.\n"
            f"* **Zero Cloud Data Egress:** All your data remains private and stored 100% on your local machine.\n\n"
            f"What would you like to work on today?"
        )

    # Standard Greeting
    greeting_map = {
        "engineering": f"Hello! I am acting as your **{p_name}**. Ready to assist with code reviews, architecture design, API specs, or debugging. What are you building today?",
        "it_ops": f"Hello! I am acting as your **{p_name}**. Ready to assist with system logs, network triage, infrastructure configs, or incident playbooks. How can I help?",
        "finance": f"Hello! I am acting as your **{p_name}**. Ready to assist with financial reports, audit checklists, expense policies, or budget analysis. What do you need?",
        "hr": f"Hello! I am acting as your **{p_name}**. Ready to assist with company policies, employee handbooks, onboarding guides, or compliance rules. How can I help?",
        "support": f"Hello! I am acting as your **{p_name}**. Ready to help draft customer responses or look up resolution SOPs. How can I assist?",
    }
    
    return greeting_map.get(
        persona.get("id", "general"),
        f"Hello! I am your **{p_name}**. I am ready to help you analyze workplace documents, answer questions, or assist with your workflows. How can I help you today?"
    )

class RAGEngine:
    def __init__(self):
        self.workspace_rag = workspace_rag
        self.dispatcher = resilient_dispatcher
        self.council = model_council

    def process_query(
        self,
        query: str,
        conversation_history: Optional[List[Dict[str, str]]] = None,
        persona_id: str = "general",
        workspace_id: Optional[int] = None,
        use_council: bool = False
    ) -> Dict[str, Any]:
        """Enterprise RAG pipeline with Role Personas, Conversational Routing, Workspace Isolation & Guardrails."""
        
        # 1. Retrieve persona profile & custom system prompt
        persona = get_persona(persona_id)
        system_prompt = persona["system_prompt"]

        # 2. Conversational Intent Check (greetings, chitchat, thank you)
        if is_conversational_query(query):
            reply = get_conversational_reply(query, persona)
            return {
                "answer": reply,
                "source": f"Conversational Interaction ({persona.get('name', 'Assistant')})",
                "sources": [],
                "engine_used": "Local Edge (Conversational Router)",
                "fallback_triggered": False,
                "guardrails": {"was_sanitized": False, "redactions_count": 0}
            }

        # 3. Retrieve top matching chunks (Workspace filtered or Unified Global)
        matched_chunks = self.workspace_rag.query_knowledge(query, workspace_id=workspace_id, n_results=4)

        # 4. Format structured citations and verified context block
        sources = []
        context_blocks = []

        for idx, chunk in enumerate(matched_chunks):
            meta = chunk.get("metadata", {})
            file_name = meta.get("file_name", "Local Document")
            chunk_idx = meta.get("chunk_index", 0)
            similarity = chunk.get("similarity", 1.0)

            sources.append({
                "type": "Verified Chunk",
                "title": file_name,
                "detail": f"Section {chunk_idx + 1} - Similarity: {int(similarity * 100)}%",
                "content": chunk.get("content", "")[:200]
            })

            context_blocks.append(f"--- Document: {file_name} (Section {chunk_idx + 1}) ---\n{chunk.get('content', '')}")

        context_text = "\n\n".join(context_blocks)

        # 5. Handle empty knowledge base
        if not matched_chunks:
            answer = (
                f"Hello! I am acting as your **{persona['name']}**.\n\n"
                "I searched your indexed knowledge base, but no relevant documents have been uploaded for this workspace yet.\n\n"
                "**To get started:**\n"
                "1. Click **Knowledge Stores (Folder icon)** to upload your project documentation, SOPs, or code files.\n"
                "2. Ask any domain question to receive accurate, cited answers!"
            )
            return {
                "answer": answer,
                "source": "Knowledge Store (Empty)",
                "sources": [],
                "engine_used": "Local Edge",
                "fallback_triggered": False,
                "guardrails": {"was_sanitized": False, "redactions_count": 0}
            }

        # 6. Dual Model Council execution if requested
        if use_council or self.council.council_enabled:
            council_res = self.council.run_council(
                prompt=query,
                context=context_text,
                history=conversation_history,
                system_prompt=system_prompt
            )
            top_file = matched_chunks[0]['metadata'].get('file_name', 'Document')
            return {
                "answer": council_res["answer"],
                "source": f"{len(matched_chunks)} sources cited ({top_file}) - {council_res['engine_used']}",
                "sources": sources,
                "engine_used": council_res["engine_used"],
                "fallback_triggered": False,
                "guardrails": {"was_sanitized": False, "redactions_count": 0}
            }

        # 7. Standard Resilient Dispatcher (PII Sanitization + Multi-Key Failover)
        generation_res = self.dispatcher.generate_with_fallback(
            prompt=query,
            context=context_text,
            history=conversation_history,
            system_prompt=system_prompt
        )

        top_file = matched_chunks[0]['metadata'].get('file_name', 'Document')
        primary_source = f"{len(matched_chunks)} sources cited ({top_file}) - {generation_res['engine_used']}"

        return {
            "answer": generation_res["answer"],
            "source": primary_source,
            "sources": sources,
            "engine_used": generation_res["engine_used"],
            "fallback_triggered": generation_res["fallback_triggered"],
            "guardrails": generation_res["guardrails"]
        }

rag_engine = RAGEngine()