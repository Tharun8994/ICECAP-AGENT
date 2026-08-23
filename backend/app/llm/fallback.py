import logging
from typing import List, Dict, Any, Optional
from app.llm.base import BaseLLMProvider
from app.llm.cloud_adapter import CloudLLMProvider
from app.llm.local_gemma import LocalGemmaProvider
from app.guardrails.sanitizer import pii_sanitizer

logger = logging.getLogger("AESC_Fallback")

class ResilientLLMDispatcher:
    def __init__(self):
        self.active_provider_type = "local"
        self.cloud_provider_name = "gemini"
        self.api_keys_pool: List[str] = []
        self.cloud_model_name = "gemini-2.5-flash"
        self.cloud_custom_endpoint: Optional[str] = None
        self.local_provider = LocalGemmaProvider(model_id="gemma-4-e2b")

    def configure(
        self,
        active_provider_type: str = "local",
        cloud_provider: str = "gemini",
        api_keys: Optional[List[str]] = None,
        cloud_model_name: str = "gemini-2.5-flash",
        custom_endpoint: Optional[str] = None,
        local_model_id: str = "gemma-4-e2b"
    ):
        self.active_provider_type = active_provider_type
        self.cloud_provider_name = cloud_provider
        self.api_keys_pool = [k.strip() for k in (api_keys or []) if k.strip()]
        self.cloud_model_name = cloud_model_name if (cloud_model_name and "1.5" not in cloud_model_name) else "gemini-2.5-flash"
        self.cloud_custom_endpoint = custom_endpoint
        self.local_provider = LocalGemmaProvider(model_id=local_model_id)

    def generate_with_fallback(
        self,
        prompt: str,
        context: str = "",
        history: Optional[List[Dict[str, str]]] = None,
        system_prompt: str = ""
    ) -> Dict[str, Any]:
        """Generates completion with automatic local PII redaction and multi-key fallback."""
        
        # 1. Apply Local PII & Secret Sanitizer (Guardrail)
        sanitized_res = pii_sanitizer.sanitize(prompt)
        safe_prompt = sanitized_res["sanitized_text"]

        sanitized_ctx = pii_sanitizer.sanitize(context)
        safe_context = sanitized_ctx["sanitized_text"]

        redaction_info = {
            "was_sanitized": sanitized_res["was_modified"] or sanitized_ctx["was_modified"],
            "redactions_count": sanitized_res["redactions_count"] + sanitized_ctx["redactions_count"],
            "types": list(set(sanitized_res["redacted_types"] + sanitized_ctx["redacted_types"]))
        }

        # 2. If user configured Local mode, run Local Gemma 4
        if self.active_provider_type == "local" or not self.api_keys_pool:
            ans = self.local_provider.generate(
                prompt=safe_prompt,
                context=safe_context,
                history=history,
                system_prompt=system_prompt
            )
            return {
                "answer": ans,
                "engine_used": f"Local Edge ({self.local_provider.model_id})",
                "fallback_triggered": False,
                "guardrails": redaction_info
            }

        # 3. Try Cloud API Keys Pool in sequence
        errors = []
        for idx, key in enumerate(self.api_keys_pool):
            try:
                cloud_adapter = CloudLLMProvider(
                    provider=self.cloud_provider_name,
                    api_key=key,
                    model_name=self.cloud_model_name,
                    custom_endpoint=self.cloud_custom_endpoint
                )
                ans = cloud_adapter.generate(
                    prompt=safe_prompt,
                    context=safe_context,
                    history=history,
                    system_prompt=system_prompt
                )
                return {
                    "answer": ans,
                    "engine_used": f"{self.cloud_provider_name.upper()} (Gemini 2.5 Flash)",
                    "fallback_triggered": idx > 0,
                    "guardrails": redaction_info
                }
            except Exception as e:
                err_str = str(e)
                logger.warning(f"Key #{idx + 1} failed with error: {err_str}. Trying next key...")
                errors.append(f"Key #{idx + 1}: {err_str}")

        # 4. Ultimate Fallback: Cascade to Local Gemma 4 Edge
        logger.info("All Cloud API keys failed. Gracefully falling back to Local Gemma 4 Edge...")
        local_ans = self.local_provider.generate(
            prompt=safe_prompt,
            context=safe_context,
            history=history,
            system_prompt=system_prompt
        )

        return {
            "answer": local_ans,
            "engine_used": f"Local Edge Fallback ({self.local_provider.model_id})",
            "fallback_triggered": True,
            "fallback_reason": "; ".join(errors),
            "guardrails": redaction_info
        }

resilient_dispatcher = ResilientLLMDispatcher()