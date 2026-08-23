<div align="center">

<!-- HERO BANNER -->
<img src="https://capsule-render.vercel.app/api?type=waving&color=gradient&customColorList=1,6,12,20&height=220&section=header&text=⚡%20NEURAL%20CORE%20ASSISTANT&fontSize=38&fontColor=ffffff&animation=fadeIn&fontAlignY=38&desc=Next-Gen%20Offline-First%20Workplace%20Copilot%20%E2%80%A2%20Dual-Model%20Council%20%E2%80%A2%20Zero-Egress%20Privacy&descSize=14&descAlignY=62&descColor=a5f3fc" width="100%" alt="Neural Core Header" />

<br/>

<!-- BADGE SHIELDS ROW 1 -->
[![FastAPI](https://img.shields.io/badge/FastAPI-0.110%2B-009688?style=for-the-badge&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com)
[![React 18](https://img.shields.io/badge/React-18.2-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev)
[![Vite](https://img.shields.io/badge/Vite-5.0-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev)
[![Python](https://img.shields.io/badge/Python-3.10%2B-3776AB?style=for-the-badge&logo=python&logoColor=white)](https://python.org)
[![Tauri](https://img.shields.io/badge/Tauri-2.0_Native-24C8D8?style=for-the-badge&logo=tauri&logoColor=white)](https://tauri.app)

<!-- BADGE SHIELDS ROW 2 -->
[![Google Gemini](https://img.shields.io/badge/Google_Gemini-2.5_Flash-8E75B2?style=for-the-badge&logo=google&logoColor=white)](https://ai.google.dev)
[![Google Gemma](https://img.shields.io/badge/Google_Gemma-4_Edge_GGUF-4285F4?style=for-the-badge&logo=google&logoColor=white)](https://ai.google.dev/gemma)
[![ChromaDB](https://img.shields.io/badge/ChromaDB-Vector_Store-FF6F00?style=for-the-badge&logo=databricks&logoColor=white)](https://trychroma.com)
[![CI Build](https://img.shields.io/badge/Build-Passing-brightgreen?style=for-the-badge&logo=githubactions&logoColor=white)](https://github.com/maniscap/NEURAL--CORE-ASSISTANT/actions)
[![License](https://img.shields.io/badge/License-MIT-00E676?style=for-the-badge)](LICENSE)

<br/>

<p align="center">
  <a href="#-key-features"><b>Explore Features</b></a> •
  <a href="#-system-architecture"><b>Architecture</b></a> •
  <a href="#-quick-start"><b>Quick Start</b></a> •
  <a href="#-neural-core-studio-tabs"><b>Neural Studio</b></a> •
  <a href="#-security--guardrails"><b>Security</b></a>
</p>

---

</div>

## 🌌 Executive Summary

**Neural Core Assistant (AESC)** is an enterprise-grade AI Employee Support Copilot engineered to eliminate the compromise between **state-of-the-art cloud intelligence** and **air-gapped confidential privacy**.

Equipped with a standalone **Neural Core Studio**, AESC enables real-time switching between **100% zero-egress Edge execution** (powered by local Google Gemma 4 quantized GGUFs) and **resilient multi-key Cloud intelligence** (Google Gemini 2.5 Flash / Claude / OpenAI). Its built-in **Dual-Model Council** orchestrates simultaneous consensus evaluation and fact-checking to eradicate hallucinations.

---

## 🏛️ System Architecture

```mermaid
flowchart TD
    classDef client fill:#0f172a,stroke:#38bdf8,stroke-width:2px,color:#fff;
    classDef guard fill:#1e1b4b,stroke:#a855f7,stroke-width:2px,color:#fff;
    classDef core fill:#042f2e,stroke:#14b8a6,stroke-width:2px,color:#fff;
    classDef edge fill:#14532d,stroke:#22c55e,stroke-width:2px,color:#fff;
    classDef cloud fill:#312e81,stroke:#6366f1,stroke-width:2px,color:#fff;
    classDef vector fill:#451a03,stroke:#f59e0b,stroke-width:2px,color:#fff;

    subgraph Client["🖥️ Enterprise Client Workspace (React 18 + Vite)"]
        UI["💬 Chat & Command Interface"]:::client
        NC["🧠 Neural Core Studio (Right Dock)"]:::client
        Voice["🎙️ Identity & Voice Synthesizer"]:::client
    end

    subgraph Guardrails["🛡️ Pre-Egress Sanitization Barrier"]
        Sanitizer["🔒 Regex & NLP Sanitizer"]:::guard
        Masking["🎭 Auto-Redact Passwords, API Keys & PII"]:::guard
    end

    subgraph Router["⚡ Neural Core Engine (FastAPI)"]
        ExecRouter{"Dynamic Mode Router"}:::core
        
        subgraph EdgePool["🔒 Local Edge Engine (Zero-Egress)"]
            Gemma["Google Gemma 4 (E2B / E4B GGUF)"]:::edge
            Llama["llama-cpp-python AVX2/CUDA Acceleration"]:::edge
        end

        subgraph Council["⚖️ Dual-Model Consensus Council"]
            J1["Judge 1: Local Gemma 4"]:::edge
            J2["Judge 2: Gemini 2.5 Flash"]:::cloud
            Verifier["Cross-Verification & Fact Synthesis"]:::core
        end

        subgraph CloudPool["☁️ Resilient Cloud Multi-Key Pool"]
            GeminiFlash["Gemini 2.5 Flash / 3.7 Flash"]:::cloud
            Failover["Round-Robin Failover & Rate Guard"]:::cloud
        end
    end

    subgraph Storage["📚 Local Knowledge & Memory"]
        Chroma["ChromaDB Vector Store"]:::vector
        Parser["Document Ingestion & Chunking"]:::vector
    end

    UI --> Sanitizer --> Masking --> ExecRouter
    NC -.->|Mode Config| ExecRouter
    ExecRouter -->|Offline Mode| Gemma
    ExecRouter -->|Council Mode| J1 & J2 --> Verifier
    ExecRouter -->|Cloud Mode| GeminiFlash
    ExecRouter <--> Chroma
    Verifier --> Voice
    GeminiFlash --> Voice
    Gemma --> Voice
```

---

## 💎 Core Innovation & Capabilities

<table>
  <tr>
    <td width="50%" valign="top">
      <h3>🧠 Standalone Neural Core Studio</h3>
      <ul>
        <li><b>Universal Model Pool:</b> Hardware telemetry monitoring (RAM, VRAM, CPU throttling), multi-key cloud pools, and top 10 verified local GGUF models.</li>
        <li><b>Custom Registration:</b> Register and benchmark any open-source GGUF model dynamically.</li>
        <li><b>Dedicated Placement:</b> Relocated cleanly to the right dock for distraction-free workspace control.</li>
      </ul>
    </td>
    <td width="50%" valign="top">
      <h3>⚖️ Dual-Model Consensus Council</h3>
      <ul>
        <li><b>Simultaneous Inference:</b> Runs prompts through both Local Gemma 4 and Cloud Gemini concurrently.</li>
        <li><b>Automated Fact-Checking:</b> Cross-examines statements to eliminate AI hallucinations.</li>
        <li><b>Citation Tracking:</b> Generates unified, verified answers backed by source metadata.</li>
      </ul>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <h3>🔒 100% Offline Edge Execution</h3>
      <ul>
        <li><b>Zero Data Egress:</b> All inference calculations execute 100% locally on your CPU/GPU hardware.</li>
        <li><b>Gemma 4 Family:</b> High-speed quantized GGUF weights running without internet access.</li>
        <li><b>Air-Gapped Compliance:</b> Ideal for classified, healthcare, or proprietary enterprise datasets.</li>
      </ul>
    </td>
    <td width="50%" valign="top">
      <h3>🛡️ Pre-Egress Security Guardrails</h3>
      <ul>
        <li><b>Automated PII Masking:</b> Real-time redaction of SSNs, emails, phone numbers, and secrets.</li>
        <li><b>Credential Interception:</b> Prevents proprietary API tokens from ever reaching cloud endpoints.</li>
        <li><b>Safe Action Execution:</b> Sandboxed tool runner with user consent prompts.</li>
      </ul>
    </td>
  </tr>
</table>

---

## 🎛️ Neural Core Studio Tabs

```
┌──────────────────────────────┬──────────────────────────────┬──────────────────────────────┐
│  TAB 1: UNIVERSAL POOL       │  TAB 2: IDENTITY & VOICE     │  TAB 3: OS ACCESS & RULES    │
├──────────────────────────────┼──────────────────────────────┼──────────────────────────────┤
│ • CPU / RAM Host Telemetry   │ • Custom Agent Name & Tone   │ • Pre-Egress PII Redaction   │
│ • Multi-Key Cloud Pool       │ • Web Speech API Voices      │ • Token & Secret Masking     │
│ • Top 10 Local Edge GGUFs    │ • Pitch & Rate Sliders       │ • Sandboxed Command Runner   │
│ • Custom Model Registration  │ • Real-Time Voice Tester     │ • Audit Log & Privacy Status │
└──────────────────────────────┴──────────────────────────────┴──────────────────────────────┘
```

---

## 🚀 Quick Start & Installation

### Prerequisites
* **Node.js** `v18.0+` & **npm**
* **Python** `3.10+`

```bash
# 1. Clone the repository
git clone https://github.com/maniscap/NEURAL--CORE-ASSISTANT.git
cd NEURAL--CORE-ASSISTANT

# 2. Install frontend dependencies
npm install

# 3. Setup Python backend virtual environment
cd backend
python -m venv .venv
source .venv/bin/activate  # On Windows: .venv\Scripts\activate
pip install -r requirements.txt

# 4. Launch Desktop Copilot
# Windows 1-Click:
start-copilot.bat

# Or Manual Launch:
# Terminal 1 (FastAPI Backend):
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload

# Terminal 2 (Vite Frontend):
npm run dev
```

Visit **`http://localhost:5173`** in your browser to access the live copilot!

---

## 📂 Repository Structure

```
NEURAL--CORE-ASSISTANT/
├── .github/workflows/          # ⚙️ GitHub Actions CI/CD automated build workflows
│   └── ci.yml
├── backend/                    # 🐍 FastAPI Backend & Neural Core Engine
│   ├── app/
│   │   ├── agentic/            # 🤖 Autonomous agent runner & tool execution
│   │   ├── guardrails/         # 🛡️ Pre-egress PII & credential sanitizer
│   │   ├── llm/                # ⚡ Local Gemma, Cloud Gemini adapter, Council mode
│   │   ├── personas/           # 🎭 Persona definitions & prompt engineering
│   │   ├── rag/                # 📚 ChromaDB vector index & document parser
│   │   └── routers/            # 🌐 REST API endpoints (Chat, System, Settings)
│   └── requirements.txt
├── src/                        # ⚛️ React 18 + Vite Frontend Application
│   ├── components/
│   │   ├── Chat/               # 💬 Responsive Chat Window & message bubbles
│   │   ├── NeuralCore/         # 🧠 Master Neural Core Studio modal
│   │   ├── Settings/           # ⚙️ Diagnostics & system settings
│   │   ├── Sidebar/            # 🗂️ Active threads & navigation dock
│   │   └── SourcePanel/        # 📑 Glowing Neural Core button & Citations
│   └── App.jsx
├── src-tauri/                  # 🦀 Rust Tauri native desktop wrapper
├── start-copilot.bat           # 🚀 1-Click Windows execution script
└── vite.config.js
```

---

<div align="center">

<img src="https://capsule-render.vercel.app/api?type=waving&color=gradient&customColorList=1,6,12,20&height=100&section=footer" width="100%" alt="Footer Banner" />

<sub>Engineered with precision for modern enterprise teams. Antigravity AI Engineering Suite &copy; 2026.</sub>

</div>