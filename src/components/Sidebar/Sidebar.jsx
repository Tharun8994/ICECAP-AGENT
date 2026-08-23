import React from 'react';
import { SparklesIcon, PlusIcon, MessageSquareIcon, FolderIcon, SettingsIcon, BrainIcon } from '../Icons';

export default function Sidebar({ conversations, activeId, onSelect, onNewChat, onOpenKnowledge, onOpenSettings, onOpenNeuralCore }) {
  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <div className="app-logo">
          <div className="app-logo-icon">
            <SparklesIcon size={16} />
          </div>
          <div>
            <div className="app-logo-text">AESC COPILOT</div>
            <div className="app-logo-subtitle">WORKSPACE ENGINE</div>
          </div>
        </div>
        <button className="new-chat-btn" onClick={onNewChat}>
          <PlusIcon size={14} /> New Session
        </button>
      </div>

      <div className="conversation-list">
        <div className="conversation-section-title">Active Threads</div>
        {conversations.length === 0 ? (
          <div style={{ padding: '24px 12px', fontSize: '12px', color: 'var(--text-muted)', textAlign: 'center' }}>
            No active threads.<br />Click "+ New Session" to start.
          </div>
        ) : (
          conversations.map((conv) => (
            <div
              key={conv.id}
              className={'conversation-item ' + (activeId === conv.id ? 'active' : '')}
              onClick={() => onSelect(conv.id)}
            >
              <span className="conversation-item-icon">
                <MessageSquareIcon size={14} />
              </span>
              <span className="conversation-item-text">{conv.title}</span>
            </div>
          ))
        )}
      </div>

      <div className="sidebar-footer">
        <div className="sidebar-footer-item" onClick={onOpenNeuralCore} style={{ color: '#38bdf8', fontWeight: 600 }}>
          <BrainIcon size={14} /> Neural Core Studio
        </div>
        <div className="sidebar-footer-item" onClick={onOpenKnowledge}>
          <FolderIcon size={14} /> Knowledge Stores
        </div>
        <div className="sidebar-footer-item" onClick={onOpenSettings}>
          <SettingsIcon size={14} /> System Settings
        </div>
      </div>
    </aside>
  );
}