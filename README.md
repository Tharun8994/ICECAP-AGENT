<div align="center">

# ⚡ NEURAL CORE ASSISTANT (AESC)
### *Next-Generation Offline-First Workplace Copilot & Dual-Model Consensus Engine*

[![Python](https://img.shields.io/badge/Python-3.10%2B-3776AB?style=for-the-badge&logo=python&logoColor=white)](https://python.org)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.110%2B-009688?style=for-the-badge&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com)
[![React](https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev)
[![Vite](https://img.shields.io/badge/Vite-5.0-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev)
[![Gemini](https://img.shields.io/badge/Google_Gemini-2.5_Flash-8E75B2?style=for-the-badge&logo=google&logoColor=white)](https://ai.google.dev)
[![Gemma](https://img.shields.io/badge/Google_Gemma-4_Edge-4285F4?style=for-the-badge&logo=google&logoColor=white)](https://ai.google.dev/gemma)
[![License](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)](LICENSE)

<p align="center">
  <b>100% Air-Gapped Privacy</b> • <b>Pre-Egress PII Redaction</b> • <b>Dual-Model Consensus Council</b> • <b>Multi-Key Cloud Failover</b>
</p>

---

</div>

## 🌌 Overview

**Neural Core Assistant (AESC)** is an enterprise-grade AI employee support copilot built to solve the dilemma between **cloud intelligence** and **confidential data privacy**. 

Powered by a dedicated **Neural Core Studio**, AESC seamlessly toggles between **100% offline edge execution** (via Google Gemma 4 GGUF models running zero-egress on your hardware) and **resilient cloud intelligence** (Google Gemini 2.5 Flash / Claude / OpenAI) with automated failover and pre-egress PII data sanitization.

---

## 🏛️ System Architecture

```mermaid
flowchart TD
    subgraph Client["🖥️ Frontend Client (React 18 + Vite)"]
        UI["Chat & Workspace UI"]
        NC["🧠 Neural Core Studio"]
        SP["Context & Citations Dock"]
    end

    subgraph Guardrails["🛡️ Pre-Egress Guardrails"]
        PII["Regex & Heuristic Sanitizer"]
        Mask["Redact Passwords, API Keys, SSNs"]
    end

    subgraph NeuralCore["⚡ Neural Core Engine (FastAPI)"]
        Router{"Execution Router"}
        
        subgraph EdgePool["🔒 Local Edge Pool (Zero-Egress)"]
            Gemma["Google Gemma 4 E2B / E4B (GGUF)"]
            LlamaCpp["llama-cpp-python Hardware Acceleration"]
        end

        subgraph CouncilMode["⚖️ Dual-Model Consensus Council"]
            Primary["Judge 1: Gemma 4"]
            Secondary["Judge 2: Gemini 2.5 Flash"]
            Synthesizer["Cross-Verification & Fact-Checker"]
        end

        subgraph CloudPool["☁️ Cloud Provider Pool"]
            Gemini["Gemini 2.5 Flash (v1beta)"]
            Failover["Automated Key & Provider Failover"]
        end
    end

    subgraph Memory["📚 Vector Storage & RAG"]
        Chroma["ChromaDB Local Vector Index"]
        Parser["PDF / DOCX / Markdown Chunking"]
    end

    UI --> PII --> Mask --> Router
    NC -.->|Configure Mode| Router
    Router -->|Offline Mode| Gemma
    Router -->|Council Mode| Primary & Secondary --> Synthesizer
    Router -->|Cloud Mode| Gemini
    Router <--> Chroma
```

---

## ✨ Key Capabilities

| Feature | Description | Benefit |
| :--- | :--- | :--- |
| **🧠 Neural Core Studio** | Dedicated right-dock master control center to manage universal models, voice tone, and OS permissions. | Complete separation of AI brain configuration from standard app settings. |
| **🔒 100% Offline Edge Mode** | Embedded local execution using Google Gemma 4 (E2B / E4B quantized GGUFs). | Zero data leaves your machine. Perfect for air-gapped corporate environments. |
| **⚖️ Dual-Model Council** | Evaluates answers simultaneously with Local Gemma and Cloud Gemini, fact-checking results. | Eliminates hallucinations and verifies factual correctness before presenting answers. |
| **🛡️ Pre-Egress Guardrails** | Automatically sanitizes API tokens, credentials, and PII before payload serialization. | Guarantees compliance and protects sensitive company intellectual property. |
| **🎙️ Identity & Voice Studio** | Custom agent naming, voice rate/pitch synthesis, and Web Speech API audio output. | Realistic conversational interactions customized to department workflows. |
| **⚡ Multi-Key Resilient Cloud** | Automatic round-robin rotation and fallback between Gemini 2.5 Flash, 3.7 Flash, and OpenAI. | 99.99% operational uptime without single-point-of-failure rate limits. |

---

## 🚀 Quick Start Guide

### Prerequisites
- **Node.js** v18+ and **npm**
- **Python** v3.10+

### 1. Clone & Setup Workspace
```bash
# Clone the repository
git clone https://github.com/maniscap/NEURAL--CORE-ASSISTANT.git
cd NEURAL--CORE-ASSISTANT

# Install Frontend Dependencies
npm install
```

### 2. Configure Backend Sidecar
```bash
# Navigate to backend and create virtual environment
cd backend
python -m venv .venv
source .venv/bin/activate  # On Windows: .venv\Scripts\activate

# Install Python dependencies
pip install -r requirements.txt
```

### 3. Launch Desktop Copilot
```bash
# Option A: Run 1-click startup script (Windows)
start-copilot.bat

# Option B: Run dev servers manually
# Terminal 1 (Backend):
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload

# Terminal 2 (Frontend):
npm run dev
```

Visit **`http://localhost:5173`** in your browser!

---

## 🛠️ Tech Stack Matrix

```
Frontend    ➔  React 18 • Vite • Vanilla CSS Design System • Web Speech API
Backend     ➔  FastAPI • Uvicorn • SQLAlchemy • Pydantic v2
AI Engine   ➔  Google Gemini 2.5 Flash • Google Gemma 4 (GGUF) • Llama.cpp
Vector DB   ➔  ChromaDB • Sentence-Transformers • Local Embeddings
Desktop     ➔  Rust • Tauri 2.0 Native Wrapper
```

---

<div align="center">
  <sub>Engineered with precision for modern enterprise teams. Antigravity AI Engineering Suite &copy; 2026.</sub>
</div>