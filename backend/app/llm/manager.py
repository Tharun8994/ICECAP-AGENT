from typing import Dict, Any, List, Optional
from app.llm.base import BaseLLMProvider
from app.llm.local_gemma import LocalGemmaProvider
from app.llm.cloud_adapter import CloudLLMProvider

SYSTEM_PROMPT = """You are AESC, an AI Workplace Support Copilot.
Your job is to provide clear, actionable, and verified answers to employee questions.
Always answer using ONLY the facts present in the provided document context.
If the context does not contain the answer, state clearly that the answer is not in the indexed knowledge base.
Keep your explanations professional, structured, and easy to follow."""

class LLMManager:
    def __init__(self):
        self.active_provider_type: str = "local" # 'local' or 'cloud'
        self.local_provider = LocalGemmaProvider(model_id="gemma-4-e2b")
        self.cloud_provider = CloudLLMProvider(provider="gemini", api_key="", model_name="gemini-1.5-flash")

    def configure_from_settings(self, settings_dict: Dict[str, Any]):
        """Configures providers from persisted SQLite AppSettings."""
        self.active_provider_type = settings_dict.get("active_provider_type", "local")
        
        # Local config
        local_model = settings_dict.get("local_model_id", "gemma-4-e2b")
        self.local_provider = LocalGemmaProvider(model_id=local_model)

        # Cloud config
        cloud_p = settings_dict.get("cloud_provider", "gemini")
        api_k = settings_dict.get("cloud_api_key", "")
        c_model = settings_dict.get("cloud_model_name", "gemini-1.5-flash")
        c_endpoint = settings_dict.get("cloud_custom_endpoint", None)
        self.cloud_provider = CloudLLMProvider(
            provider=cloud_p,
            api_key=api_k,
            model_name=c_model,
            custom_endpoint=c_endpoint
        )

    def get_active_provider(self) -> BaseLLMProvider:
        if self.active_provider_type == "cloud" and self.cloud_provider.is_available():
            return self.cloud_provider
        return self.local_provider

    def get_status(self) -> Dict[str, Any]:
        active = self.get_active_provider()
        return {
            "active_mode": self.active_provider_type,
            "active_info": active.get_provider_info(),
            "local_info": self.local_provider.get_provider_info(),
            "cloud_info": self.cloud_provider.get_provider_info()
        }

    def generate_response(
        self,
        prompt: str,
        context: str = "",
        history: Optional[List[Dict[str, str]]] = None
    ) -> str:
        provider = self.get_active_provider()
        return provider.generate(
            prompt=prompt,
            context=context,
            history=history,
            system_prompt=SYSTEM_PROMPT
        )

llm_manager = LLMManager()