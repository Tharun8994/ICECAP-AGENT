import React, { useState, useRef, useEffect } from 'react';
import { 
  SparklesIcon, 
  UserIcon, 
  MicIcon, 
  CameraIcon, 
  SendIcon, 
  FolderIcon, 
  BrainIcon, 
  SettingsIcon, 
  FileTextIcon, 
  WorkflowIcon, 
  SearchIcon, 
  ShieldCheckIcon,
  PaperclipIcon
} from '../Icons';
import { captureScreen } from '../../services/api';

export default function ChatWindow({ 
  messages, 
  onSendMessage, 
  isTyping, 
  onOpenKnowledge, 
  onOpenSettings,
  onOpenNeuralCore,
  backendStatus,
  activeBrainName,
  personas = [],
  activePersonaId = 'general',
  onSelectPersona
}) {
  const [input, setInput] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [screenCapture, setScreenCapture] = useState(null);
  const [isCapturing, setIsCapturing] = useState(false);
  const messagesEndRef = useRef(null);
  const textareaRef = useRef(null);

  const activePersona = personas.find(p => p.id === activePersonaId) || {
    name: 'General Workplace Support',
    tag: 'Universal',
    description: 'Cross-functional workplace assistant for SOP lookup, task planning, and structured document answers.',
    quick_actions: [
      { title: "Summarize Standard Operating Procedures", prompt: "Summarize the standard procedures & guidelines from my uploaded documents" },
      { title: "Explain a Process Step by Step", prompt: "Explain this project workflow or task step by step" },
      { title: "Search Knowledge Base & Documentation", prompt: "Search knowledge base for standard workplace protocols" },
      { title: "Diagnose & Troubleshoot Task Blockers", prompt: "Perform task diagnostic and troubleshoot active blockers" }
    ]
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const handleSend = () => {
    if ((!input.trim() && !screenCapture) || isTyping) return;
    
    let finalQuery = input.trim();
    if (screenCapture) {
      finalQuery = `[Attached Viewport Screenshot] ${finalQuery ? finalQuery : "Please inspect the attached screen capture and diagnose what is visible on screen."}`;
    }

    onSendMessage(finalQuery);
    setInput('');
    setScreenCapture(null);
    if (textareaRef.current) textareaRef.current.style.height = '28px';
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleInput = (e) => {
    setInput(e.target.value);
    e.target.style.height = '28px';
    e.target.style.height = Math.min(e.target.scrollHeight, 120) + 'px';
  };

  // Handle Screen Capture
  const handleCaptureScreen = async () => {
    setIsCapturing(true);
    try {
      const res = await captureScreen();
      if (res.success) {
        setScreenCapture(res);
      } else {
        alert('Screen capture notice: ' + (res.error || 'Unable to capture window'));
      }
    } catch (err) {
      alert('Capture error: ' + err.message);
    } finally {
      setIsCapturing(false);
    }
  };

  // Handle Voice Input via Web Speech API
  const handleToggleVoice = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert('Speech recognition is active in standard audio browsers or with local whisper.');
      return;
    }

    if (isRecording) {
      setIsRecording(false);
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = 'en-US';

      recognition.onstart = () => setIsRecording(true);
      recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        setInput(prev => (prev ? prev + ' ' : '') + transcript);
      };
      recognition.onerror = () => setIsRecording(false);
      recognition.onend = () => setIsRecording(false);

      recognition.start();
    } catch (e) {
      setIsRecording(false);
    }
  };

  return (
    <main className="main-chat">
      {/* Header Bar */}
      <div className="chat-header">
        <div className="chat-header-info">
          {/* Persona Switcher Pill */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <select
              value={activePersonaId}
              onChange={(e) => onSelectPersona(e.target.value)}
              style={{
                backgroundColor: 'var(--bg-card)',
                border: '1px solid var(--border-medium)',
                borderRadius: 'var(--radius-xs)',
                color: 'var(--text-primary)',
                fontSize: '12px',
                fontWeight: 600,
                padding: '4px 8px',
                outline: 'none',
                cursor: 'pointer'
              }}
            >
              {personas.map(p => (
                <option key={p.id} value={p.id}>
                  🎭 {p.name} ({p.tag})
                </option>
              ))}
            </select>
          </div>

          <div className="chat-header-status" style={{ whiteSpace: 'nowrap', flexShrink: 0 }}>
            <span className="status-dot" style={{ backgroundColor: backendStatus === 'online' ? '#3fb950' : '#d29922' }}></span>
            <span>{backendStatus === 'online' ? (activeBrainName ? activeBrainName.replace('â€¢', '•').replace('?', '•') : 'ONLINE') : 'CONNECTING...'}</span>
          </div>
        </div>

        <div className="chat-header-actions">
          {/* Compact Guardrails Badge */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
            fontSize: '10px',
            fontFamily: 'JetBrains Mono, monospace',
            color: 'var(--status-ready)',
            backgroundColor: 'rgba(63, 185, 80, 0.1)',
            padding: '3px 7px',
            borderRadius: 'var(--radius-xs)',
            border: '1px solid rgba(63, 185, 80, 0.25)',
            whiteSpace: 'nowrap',
            flexShrink: 0
          }} title="Pre-Egress PII & Secret Redaction Guardrail Active">
            <ShieldCheckIcon size={11} />
            <span>GUARDRAILS ON</span>
          </div>

          <button className="header-action-btn" title="Workplace Knowledge Stores" onClick={onOpenKnowledge}>
            <FolderIcon size={14} />
          </button>

          <button className="header-action-btn" title="System Settings & Preferences" onClick={onOpenSettings}>
            <SettingsIcon size={14} />
          </button>
        </div>
      </div>

      {/* Messages Timeline */}
      <div className="messages-area">
        {messages.length === 0 ? (
          <div className="welcome-screen">
            <div className="welcome-icon-box">
              <SparklesIcon size={24} />
            </div>
            <h1 className="welcome-title">{activePersona.name}</h1>
            <p className="welcome-subtitle">
              {activePersona.description}
            </p>
            <div className="quick-actions">
              {activePersona.quick_actions?.map((qa, i) => (
                <div key={i} className="quick-action-card" onClick={() => onSendMessage(qa.prompt)}>
                  <div className="quick-action-icon">
                    <WorkflowIcon size={16} />
                  </div>
                  <div className="quick-action-text">{qa.title}</div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <>
            {messages.map((msg, idx) => (
              <div key={idx} className={'message ' + msg.role}>
                <div className="message-avatar">
                  {msg.role === 'assistant' ? <SparklesIcon size={14} /> : <UserIcon size={14} />}
                </div>
                <div className="message-content">
                  <div style={{ whiteSpace: 'pre-wrap' }}>{msg.content}</div>
                  {msg.source && (
                    <div className="message-source">
                      <PaperclipIcon size={12} />
                      <span>{msg.source}</span>
                    </div>
                  )}
                </div>
              </div>
            ))}
            {isTyping && (
              <div className="message assistant">
                <div className="message-avatar">
                  <SparklesIcon size={14} />
                </div>
                <div className="typing-indicator">
                  <div className="typing-dot"></div>
                  <div className="typing-dot"></div>
                  <div className="typing-dot"></div>
                </div>
              </div>
            )}
          </>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Prompt Dock */}
      <div className="input-area">
        {/* Screen Capture Attachment Preview */}
        {screenCapture && (
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            padding: '8px 12px',
            backgroundColor: 'var(--bg-card)',
            border: '1px solid var(--border-medium)',
            borderRadius: 'var(--radius-xs)',
            marginBottom: '8px'
          }}>
            <img src={screenCapture.base64} alt="Screen capture" style={{ width: '48px', height: '32px', objectFit: 'cover', borderRadius: '2px', border: '1px solid var(--border-subtle)' }} />
            <div style={{ flex: 1, fontSize: '11.5px', color: 'var(--text-primary)' }}>
              Screen Viewport Attached ({screenCapture.width}x{screenCapture.height})
            </div>
            <button
              onClick={() => setScreenCapture(null)}
              style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: '14px' }}
            >
              ✕
            </button>
          </div>
        )}

        <div className="input-container">
          <div className="input-actions">
            <button 
              className="input-action-btn" 
              title={isCapturing ? "Capturing screen..." : "Capture Active Viewport Screenshot"} 
              onClick={handleCaptureScreen}
              disabled={isCapturing}
            >
              <CameraIcon size={15} />
            </button>
            <button 
              className="input-action-btn" 
              title={isRecording ? "Listening... Click to stop" : "Voice Input Stream"} 
              onClick={handleToggleVoice}
              style={{ color: isRecording ? '#f85149' : 'inherit' }}
            >
              <MicIcon size={15} />
            </button>
          </div>
          <textarea
            ref={textareaRef}
            className="message-input"
            placeholder={`Ask ${activePersona.name} anything about your documents, tasks, or workflows...`}
            value={input}
            onChange={handleInput}
            onKeyDown={handleKeyDown}
            rows={1}
          />
          <button
            className="send-btn"
            onClick={handleSend}
            disabled={(!input.trim() && !screenCapture) || isTyping}
            title="Send query"
          >
            <SendIcon size={14} />
          </button>
        </div>
        <div className="input-hint">
          AESC COGNITIVE ENGINE • {activePersona.name.toUpperCase()} • MULTI-KEY RESILIENT FALLBACK • 100% SECURE
        </div>
      </div>
    </main>
  );
}