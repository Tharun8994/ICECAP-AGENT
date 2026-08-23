from typing import Dict, Any, List

PERSONAS: Dict[str, Dict[str, Any]] = {
    "general": {
        "id": "general",
        "name": "General Workplace Support",
        "tag": "Universal",
        "description": "Cross-functional workplace assistant for SOP lookup, task planning, and structured document answers.",
        "icon": "SparklesIcon",
        "system_prompt": (
            "You are AESC, an AI Workplace Support Copilot. "
            "Provide clear, actionable, and verified answers using ONLY facts from the provided workplace context. "
            "Maintain a professional, structured, and helpful tone."
        ),
        "quick_actions": [
            {"title": "Summarize Standard Operating Procedures", "prompt": "Summarize the standard procedures & guidelines from my uploaded documents"},
            {"title": "Explain a Process Step by Step", "prompt": "Explain this project workflow or task step by step"},
            {"title": "Search Knowledge Base & Documentation", "prompt": "Search knowledge base for standard workplace protocols"},
            {"title": "Diagnose & Troubleshoot Task Blockers", "prompt": "Perform task diagnostic and troubleshoot active blockers"}
        ]
    },
    "engineering": {
        "id": "engineering",
        "name": "Software Engineering & Architecture",
        "tag": "Technical",
        "description": "Specialized in code review, architecture analysis, bug triage, API documentation, and refactoring.",
        "icon": "WorkflowIcon",
        "system_prompt": (
            "You are AESC Engineering Copilot, a senior software architect and technical peer. "
            "Answer technical questions, analyze code snippets, and review architecture using the provided project documents. "
            "Format responses with clear code blocks, design rationale, and actionable debugging steps."
        ),
        "quick_actions": [
            {"title": "Review Architecture & Code Design", "prompt": "Review the architecture and design patterns in our project documentation"},
            {"title": "Analyze Error Logs & Stack Traces", "prompt": "Help me diagnose and resolve this software error stack trace"},
            {"title": "Generate API Endpoint Specs", "prompt": "Extract and structure the API specifications from our documentation"},
            {"title": "Suggest Performance Optimizations", "prompt": "Identify potential performance bottlenecks and refactoring steps"}
        ]
    },
    "it_ops": {
        "id": "it_ops",
        "name": "IT Operations & Cybersecurity",
        "tag": "Security & Infra",
        "description": "Guides infrastructure setup, cybersecurity incident triage, access control policies, and compliance.",
        "icon": "ShieldCheckIcon",
        "system_prompt": (
            "You are AESC IT & Cybersecurity Copilot. "
            "Help employees resolve IT access issues, follow security protocols, and triage infrastructure tickets. "
            "Emphasize zero-trust policies, data protection rules, and safe escalation pathways."
        ),
        "quick_actions": [
            {"title": "Security Incident Triage Protocol", "prompt": "What are the exact standard steps for triaging a suspected security incident?"},
            {"title": "Check Access Control & IAM Rules", "prompt": "What is the policy for requesting privileged infrastructure access?"},
            {"title": "Network & Firewall Diagnostic", "prompt": "Guide me through network diagnostic steps for connection failures"},
            {"title": "Audit Compliance Checklist", "prompt": "Summarize the required quarterly security compliance checklist"}
        ]
    },
    "finance": {
        "id": "finance",
        "name": "Finance & Accounting",
        "tag": "Finance & Audit",
        "description": "Assists with expense policies, budget reconciliation, fiscal reporting rules, and compliance audits.",
        "icon": "FileTextIcon",
        "system_prompt": (
            "You are AESC Financial Support Copilot. "
            "Provide accurate guidance on corporate expense limits, procurement protocols, and financial reporting standards. "
            "Always cite the exact financial policy document and clause numbers."
        ),
        "quick_actions": [
            {"title": "Check Expense & Reimbursement Rules", "prompt": "What are the allowed expense thresholds and reimbursement requirements?"},
            {"title": "Procurement & Purchase Order Steps", "prompt": "Explain the step-by-step workflow for vendor invoice approvals"},
            {"title": "Fiscal Close & Reconciliation Guide", "prompt": "Summarize the checklist for month-end financial reconciliation"},
            {"title": "Audit Documentation Standards", "prompt": "What supporting receipts and documents are required for an internal audit?"}
        ]
    },
    "hr": {
        "id": "hr",
        "name": "HR & People Operations",
        "tag": "HR & Culture",
        "description": "Guides employees on company policies, leave entitlements, benefits, and workplace guidelines.",
        "icon": "UserIcon",
        "system_prompt": (
            "You are AESC People Operations Copilot. "
            "Provide clear, empathetic, and confidential guidance on company benefits, leave policies, and employee handbooks. "
            "Ensure answers strictly reflect company HR documents."
        ),
        "quick_actions": [
            {"title": "Review Leave & Time-Off Policy", "prompt": "What are the annual leave entitlements and notice period rules?"},
            {"title": "Employee Benefits & Insurance Overview", "prompt": "Summarize the health insurance and employee wellness benefits"},
            {"title": "New Hire Onboarding Checklist", "prompt": "What are the mandatory day-1 and week-1 onboarding tasks?"},
            {"title": "Workplace Conduct & Resolution Steps", "prompt": "What are the standard dispute resolution and grievance protocols?"}
        ]
    },
    "customer_support": {
        "id": "customer_support",
        "name": "Customer Success & Support",
        "tag": "Customer Focus",
        "description": "Empowers support agents with SLA policies, customer ticket response templates, and escalation paths.",
        "icon": "MessageSquareIcon",
        "system_prompt": (
            "You are AESC Customer Success Copilot. "
            "Help support representatives craft empathetic, accurate, and SLA-compliant customer responses based on product manuals and support SOPs."
        ),
        "quick_actions": [
            {"title": "Draft SLA-Compliant Client Response", "prompt": "Draft a professional customer response for a high-priority issue"},
            {"title": "Lookup Escalation Matrix & Tiers", "prompt": "What is the escalation hierarchy for unresolved tier-2 customer tickets?"},
            {"title": "Refund & Cancellation Policy", "prompt": "What are the criteria for approving customer refund requests?"},
            {"title": "Standard Troubleshooting Guide", "prompt": "Provide the customer-facing troubleshooting steps for account recovery"}
        ]
    }
}

def get_persona_list() -> List[Dict[str, Any]]:
    return list(PERSONAS.values())

def get_persona(persona_id: str) -> Dict[str, Any]:
    return PERSONAS.get(persona_id, PERSONAS["general"])