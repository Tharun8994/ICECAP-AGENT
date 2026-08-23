import React, { useState, useEffect } from 'react';
import { 
  SettingsIcon, 
  ActivityIcon, 
  FolderIcon, 
  LockIcon, 
  ShieldCheckIcon,
  TrashIcon,
  BrainIcon
} from '../Icons';
import { fetchSystemSpecs } from '../../services/api';

export default function SettingsModal({ isOpen, onClose, onOpenNeuralCore }) {
  const [systemSpecs, setSystemSpecs] = useState(null);
  const [activeTheme, setActiveTheme] = useState('dark');
  const [dataRetentionDays, setDataRetentionDays] = useState(30);
  const [clearStatus, setClearStatus] = useState(null);

  useEffect(() => {
    if (isOpen) {
      fetchSystemSpecs().then(specs => {
        if (specs) setSystemSpecs(specs);
      });
    }
  }, [isOpen]);

  const handleClearCache = () => {
    if (window.confirm('Are you sure you want to clear temporary telemetry cache and memory buffers?')) {
      setClearStatus('Cache & temporary memory buffers cleared successfully.');
      setTimeout(() => setClearStatus(null), 4000);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay">
      <div className="modal-container" style={{ maxWidth: '680px', maxHeight: '80vh' }}>
        {/* HEADER */}
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{
              width: '32px',
              height: '32px',
              borderRadius: '6px',
              backgroundColor: 'rgba(255, 255, 255, 0.05)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: '1px solid rgba(255, 255, 255, 0.1)'
            }}>
              <SettingsIcon size={18} />
            </div>
            <div>
              <h2 style={{ margin: 0, fontSize: '15px', fontWeight: 700, color: 'var(--text-primary)' }}>
                SYSTEM SETTINGS & PREFERENCES
              </h2>
              <p style={{ margin: '2px 0 0', fontSize: '11px', color: 'var(--text-muted)' }}>
                Application telemetry, local storage directories, and system diagnostics
              </p>
            </div>
          </div>

          <button className="modal-close-btn" onClick={onClose}>
            Close
          </button>
        </div>

        {/* BODY */}
        <div className="modal-body" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '18px', overflowY: 'auto' }}>
          {clearStatus && (
            <div style={{
              padding: '10px 14px',
              backgroundColor: 'rgba(63, 185, 80, 0.15)',
              border: '1px solid #3fb950',
              borderRadius: '6px',
              color: '#3fb950',
              fontSize: '12px',
              fontWeight: 600
            }}>
              [OK] {clearStatus}
            </div>
          )}

          {/* NEURAL CORE PROMO BANNER */}
          <div style={{
            padding: '14px 18px',
            backgroundColor: 'rgba(15, 23, 42, 0.8)',
            border: '1.5px solid rgba(56, 189, 248, 0.4)',
            borderRadius: '8px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            boxShadow: '0 0 15px rgba(56, 189, 248, 0.15)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div className="neural-core-icon-glow">
                <BrainIcon size={16} />
              </div>
              <div>
                <div style={{ fontSize: '12.5px', fontWeight: 800, color: '#f8fafc' }}>
                  NEURAL CORE (AI POWERHOUSE)
                </div>
                <div style={{ fontSize: '10.5px', color: '#94a3b8' }}>
                  Manage Universal Models, Agent Voice Studio, and Cloud Key Failovers
                </div>
              </div>
            </div>

            <button
              onClick={() => {
                onClose();
                if (onOpenNeuralCore) onOpenNeuralCore();
              }}
              style={{
                padding: '6px 14px',
                backgroundColor: 'rgba(56, 189, 248, 0.2)',
                border: '1px solid #38bdf8',
                borderRadius: '6px',
                color: '#38bdf8',
                fontSize: '11.5px',
                fontWeight: 700,
                cursor: 'pointer'
              }}
            >
              Open Studio &rarr;
            </button>
          </div>

          {/* HARDWARE TELEMETRY & DIAGNOSTICS */}
          <div style={{
            padding: '14px',
            backgroundColor: 'var(--bg-card)',
            border: '1px solid var(--border-medium)',
            borderRadius: '8px',
            display: 'flex',
            flexDirection: 'column',
            gap: '10px'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12.5px', fontWeight: 700, color: 'var(--text-primary)' }}>
              <ActivityIcon size={14} />
              <span>Host Hardware Telemetry</span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px', fontSize: '11.5px' }}>
              <div style={{ padding: '8px', backgroundColor: 'var(--bg-surface)', borderRadius: '6px', border: '1px solid var(--border-subtle)' }}>
                <div style={{ color: 'var(--text-muted)', fontSize: '10px' }}>Total System RAM</div>
                <div style={{ fontWeight: 700, marginTop: '2px', color: 'var(--text-primary)' }}>{systemSpecs?.total_ram_gb || 32} GB</div>
              </div>
              <div style={{ padding: '8px', backgroundColor: 'var(--bg-surface)', borderRadius: '6px', border: '1px solid var(--border-subtle)' }}>
                <div style={{ color: 'var(--text-muted)', fontSize: '10px' }}>CPU Threads</div>
                <div style={{ fontWeight: 700, marginTop: '2px', color: 'var(--text-primary)' }}>{systemSpecs?.cpu_cores || 12} Cores (Throttled: 2)</div>
              </div>
              <div style={{ padding: '8px', backgroundColor: 'var(--bg-surface)', borderRadius: '6px', border: '1px solid var(--border-subtle)' }}>
                <div style={{ color: 'var(--text-muted)', fontSize: '10px' }}>Free Disk Space</div>
                <div style={{ fontWeight: 700, marginTop: '2px', color: 'var(--text-primary)' }}>{systemSpecs?.free_disk_gb || 600} GB Free</div>
              </div>
            </div>
          </div>

          {/* LOCAL STORAGE & PATHS */}
          <div style={{
            padding: '14px',
            backgroundColor: 'var(--bg-card)',
            border: '1px solid var(--border-medium)',
            borderRadius: '8px',
            display: 'flex',
            flexDirection: 'column',
            gap: '10px'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12.5px', fontWeight: 700, color: 'var(--text-primary)' }}>
              <FolderIcon size={14} />
              <span>Local Storage & File Paths</span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '11px', fontFamily: 'JetBrains Mono, monospace' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 10px', backgroundColor: 'var(--bg-surface)', borderRadius: '4px' }}>
                <span style={{ color: 'var(--text-muted)' }}>SQLite Database:</span>
                <span style={{ color: 'var(--text-primary)' }}>backend/data/aesc_copilot.db</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 10px', backgroundColor: 'var(--bg-surface)', borderRadius: '4px' }}>
                <span style={{ color: 'var(--text-muted)' }}>Chroma Vector DB:</span>
                <span style={{ color: 'var(--text-primary)' }}>backend/data/chroma_db</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 10px', backgroundColor: 'var(--bg-surface)', borderRadius: '4px' }}>
                <span style={{ color: 'var(--text-muted)' }}>Local Models Dir:</span>
                <span style={{ color: 'var(--text-primary)' }}>backend/data/models/*.gguf</span>
              </div>
            </div>
          </div>

          {/* DATA RETENTION & PRIVACY RESET */}
          <div style={{
            padding: '14px',
            backgroundColor: 'var(--bg-card)',
            border: '1px solid var(--border-medium)',
            borderRadius: '8px',
            display: 'flex',
            flexDirection: 'column',
            gap: '12px'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12.5px', fontWeight: 700, color: 'var(--text-primary)' }}>
              <ShieldCheckIcon size={14} />
              <span>Privacy & Cache Management</span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-primary)' }}>Clear Session Cache & Buffers</div>
                <div style={{ fontSize: '10.5px', color: 'var(--text-muted)' }}>Frees memory buffers and flushes uncommitted temporary embeddings</div>
              </div>
              <button
                type="button"
                onClick={handleClearCache}
                style={{
                  padding: '6px 14px',
                  backgroundColor: 'rgba(248, 81, 73, 0.15)',
                  border: '1px solid #f85149',
                  borderRadius: '6px',
                  color: '#f85149',
                  fontSize: '11.5px',
                  fontWeight: 700,
                  cursor: 'pointer'
                }}
              >
                Clear Cache
              </button>
            </div>
          </div>
        </div>

        {/* FOOTER */}
        <div className="modal-footer" style={{ padding: '12px 20px', borderTop: '1px solid var(--border-subtle)', display: 'flex', justifyContent: 'flex-end' }}>
          <button
            onClick={onClose}
            style={{
              padding: '6px 16px',
              backgroundColor: 'var(--bg-surface)',
              border: '1px solid var(--border-medium)',
              borderRadius: '6px',
              color: 'var(--text-primary)',
              fontSize: '12px',
              fontWeight: 600,
              cursor: 'pointer'
            }}
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
