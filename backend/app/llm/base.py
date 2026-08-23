from abc import ABC, abstractmethod
from typing import List, Dict, Any, Optional

class BaseLLMProvider(ABC):
    @abstractmethod
    def generate(
        self,
        prompt: str,
        context: str = "",
        history: Optional[List[Dict[str, str]]] = None,
        system_prompt: str = ""
    ) -> str:
        """Generates contextualized completion from LLM."""
        pass

    @abstractmethod
    def is_available(self) -> bool:
        """Checks if provider is ready and loaded."""
        pass

    @abstractmethod
    def get_provider_info(self) -> Dict[str, Any]:
        """Returns provider metadata, model name, and backend type."""
        pass