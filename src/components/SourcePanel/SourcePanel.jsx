import React from 'react';
import { LayersIcon, FileTextIcon, PaperclipIcon, BrainIcon } from '../Icons';

export default function SourcePanel({ sources = [], onOpenNeuralCore, activeBrainName }) {
  return (
    <aside className="source-panel">
      {/* TOP MASTER NEURAL CORE LAUNCHER */}
      <div className="source-panel-neural-header">
        <button 
          className="neural-core-btn source-panel-neural-btn" 
          title="Open Neural Core & AI Powerhouse Studio" 
          onClick={onOpenNeuralCore}
        >
          <div className="neural-core-icon-glow">
            <BrainIcon size={18} />
          </div>
          <div className="neural-core-text-container">
            <span className="neural-core-title">NEURAL CORE</span>
            <span className="neural-core-subtitle">AI POWERHOUSE</span>
          </div>
        </button>
      </div>

      {/* CONTEXT & CITATIONS HEADER */}
      <div className="source-panel-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <LayersIcon size={14} />
          <span className="source-panel-title">Context & Citations</span>
        </div>
        {sources.length > 0 && (
          <span style={{
            fontSize: '10px',
            padding: '1px 6px',
            borderRadius: '10px',
            backgroundColor: 'rgba(56, 189, 248, 0.2)',
            color: '#38bdf8',
            fontFamily: 'JetBrains Mono, monospace',
            fontWeight: 700
          }}>
            {sources.length}
          </span>
        )}
      </div>

      {/* CONTENT LIST */}
      <div className="source-panel-content">
        {sources.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '36px 14px' }}>
            <div style={{ color: 'var(--text-muted)', marginBottom: '8px' }}>
              <FileTextIcon size={24} />
            </div>
            <p style={{ fontSize: '11.5px', color: 'var(--text-muted)', lineHeight: 1.5, margin: 0 }}>
              Referenced document chunks, timestamps, and confidence scores will appear here.
            </p>
          </div>
        ) : (
          sources.map((source, idx) => (
            <div key={idx} className="source-card">
              <div className="source-card-header">
                <PaperclipIcon size={12} />
                <span className="source-card-type">{source.type}</span>
              </div>
              <div className="source-card-title">{source.title}</div>
              <div className="source-card-detail">{source.detail}</div>
            </div>
          ))
        )}
      </div>
    </aside>
  );
}