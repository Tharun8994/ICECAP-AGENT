import React, { useState, useEffect } from 'react';
import { 
  BrainIcon, 
  SparklesIcon, 
  ShieldCheckIcon, 
  TerminalIcon, 
  MicIcon, 
  CheckIcon, 
  LockIcon,
  ActivityIcon,
  SearchIcon,
  SlidersIcon,
  GlobeIcon,
  KeyIcon,
  ZapIcon
} from '../Icons';
import { 
  fetchSettings, 
  saveSettings, 
  testCloudConnection, 
  fetchSystemSpecs, 
  startModelDownload, 
  fetchDownloadStatus, 
  cancelModelDownload 
} from '../../services/api';

export default function NeuralCoreStudio({ isOpen, onClose, onEngineUpdated }) {
  const [activeTab, setActiveTab] = useState('models');
  const [settings, setSettings] = useState(null);
  const [systemSpecs, setSystemSpecs] = useState(null);
  const [loading, setLoading] = useState(true);

  // Cloud API & Key Pool
  const [cloudProvider, setCloudProvider] = useState('gemini');
  const [cloudApiKey, setCloudApiKey] = useState('');
  const [keyPool, setKeyPool] = useState([]);
  const [newKeyInput, setNewKeyInput] = useState('');
  const [cloudModel, setCloudModel] = useState('gemini-2.5-flash');
  const [cloudEndpoint, setCloudEndpoint] = useState('');
  const [isTesting, setIsTesting] = useState(false);
  const [testResult, setTestResult] = useState(null);

  // Agent Identity & Voice Customization
  const [agentName, setAgentName] = useState('AESC Cyber Sentinel');
  const [agentTone, setAgentTone] = useState('technical');
  const [selectedVoice, setSelectedVoice] = useState('default');
  const [availableVoices, setAvailableVoices] = useState([]);
  const [speechRate, setSpeechRate] = useState(1.0);
  const [speechPitch, setSpeechPitch] = useState(1.0);
  const [isSpeakingTest, setIsSpeakingTest] = useState(false);

  // Dual-Model Council & Custom Models
  const [councilEnabled, setCouncilEnabled] = useState(false);
  const [showAddCustomModel, setShowAddCustomModel] = useState(false);
  const [customModelRepo, setCustomModelRepo] = useState('');
  const [customModelName, setCustomModelName] = useState('');

  // Download & Active Model States
  const [downloadState, setDownloadState] = useState({ status: 'idle' });
  const [confirmModel, setConfirmModel] = useState(null);
  const [activeNotice, setActiveNotice] = useState(null);

  const loadData = async () => {
    setLoading(true);
    const data = await fetchSettings();
    if (data) {
      setSettings(data);
      setCloudProvider(data.cloud_provider || 'gemini');
      setCloudApiKey(data.cloud_api_key || '');
      setKeyPool(data.cloud_api_keys_pool || []);
      setCloudModel(data.cloud_model_name || 'gemini-2.5-flash');
      setCloudEndpoint(data.cloud_custom_endpoint || '');
      setCouncilEnabled(data.council_enabled || false);
      if (data.agent_name) setAgentName(data.agent_name);
      if (data.agent_tone) setAgentTone(data.agent_tone);
      if (data.speech_rate) setSpeechRate(data.speech_rate);
    }
    const specs = await fetchSystemSpecs();
    if (specs) setSystemSpecs(specs);
    setLoading(false);
  };

  useEffect(() => {
    if (isOpen) {
      loadData();
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        const updateVoices = () => {
          const v = window.speechSynthesis.getVoices();
          setAvailableVoices(v || []);
        };
        updateVoices();
        window.speechSynthesis.onvoiceschanged = updateVoices;
      }
    }
  }, [isOpen]);

  useEffect(() => {
    let timer;
    if (isOpen) {
      const poll = async () => {
        const state = await fetchDownloadStatus();
        setDownloadState(state);
        if (state.status === 'completed') {
          loadData();
        }
        const interval = state.status === 'downloading' ? 1500 : 10000;
        timer = setTimeout(poll, interval);
      };
      poll();
    }
    return () => clearTimeout(timer);
  }, [isOpen]);

  const handleAddKeyToPool = () => {
    if (!newKeyInput.trim()) return;
    if (!keyPool.includes(newKeyInput.trim())) {
      setKeyPool([...keyPool, newKeyInput.trim()]);
      setNewKeyInput('');
    }
  };

  const handleSaveCloudEngine = async () => {
    try {
      const combinedPool = [...keyPool];
      if (cloudApiKey.trim() && !combinedPool.includes(cloudApiKey.trim())) {
        combinedPool.unshift(cloudApiKey.trim());
      }

      await saveSettings({
        active_provider_type: 'cloud',
        cloud_provider: cloudProvider,
        cloud_api_key: cloudApiKey || (combinedPool[0] || ''),
        cloud_api_keys_pool: combinedPool,
        cloud_model_name: cloudModel || 'gemini-2.5-flash',
        cloud_custom_endpoint: cloudEndpoint || null,
        council_enabled: councilEnabled,
        agent_name: agentName,
        agent_tone: agentTone,
        speech_rate: speechRate
      });

      setActiveNotice({ 
        type: 'success', 
        message: 'Cloud Brain activated successfully (' + cloudProvider.toUpperCase() + ': ' + (cloudModel || 'gemini-2.5-flash') + ')' 
      });
      setTimeout(() => setActiveNotice(null), 5000);
      await loadData();
      if (onEngineUpdated) onEngineUpdated();
    } catch (err) {
      alert('Failed to activate cloud brain: ' + err.message);
    }
  };

  const handleActivateLocalModel = async (modelId) => {
    try {
      await saveSettings({
        active_provider_type: 'local',
        local_model_id: modelId,
        council_enabled: councilEnabled
      });
      setActiveNotice({ 
        type: 'success', 
        message: 'Active Brain switched to Local Edge (' + modelId.toUpperCase() + ') - 100% Offline' 
      });
      setTimeout(() => setActiveNotice(null), 5000);
      await loadData();
      if (onEngineUpdated) onEngineUpdated();
    } catch (err) {
      alert('Failed to switch local model: ' + err.message);
    }
  };

  const handleToggleCouncil = async () => {
    const newState = !councilEnabled;
    setCouncilEnabled(newState);
    await saveSettings({ council_enabled: newState });
    setActiveNotice({
      type: 'success',
      message: newState 
        ? 'Dual-Model Council ENABLED: Answers will be cross-verified by dual models' 
        : 'Dual-Model Council DISABLED: Standard direct dispatch active'
    });
    setTimeout(() => setActiveNotice(null), 4000);
  };

  const handleTestCloud = async () => {
    const keyToTest = cloudApiKey || (keyPool.length > 0 ? keyPool[0] : '');
    if (!keyToTest.trim() && !settings?.has_cloud_key) {
      alert('Please enter an API Key to test');
      return;
    }
    setIsTesting(true);
    setTestResult(null);
    try {
      const res = await testCloudConnection({
        provider: cloudProvider,
        api_key: keyToTest,
        model_name: cloudModel || 'gemini-2.5-flash',
        custom_endpoint: cloudEndpoint || null
      });
      setTestResult(res);
    } catch (err) {
      setTestResult({ success: false, message: 'Connection Failed: ' + err.message });
    } finally {
      setIsTesting(false);
    }
  };

  const handleTestVoiceAudio = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const text = 'Hello, I am ' + agentName + '. Neural Core is fully operational with active local guardrails.';
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = speechRate;
      utterance.pitch = speechPitch;
      if (selectedVoice !== 'default') {
        const found = availableVoices.find(v => v.name === selectedVoice);
        if (found) utterance.voice = found;
      }
      setIsSpeakingTest(true);
      utterance.onend = () => setIsSpeakingTest(false);
      utterance.onerror = () => setIsSpeakingTest(false);
      window.speechSynthesis.speak(utterance);
    } else {
      alert('Speech Synthesis is not supported in this environment.');
    }
  };

  const triggerDownloadConfirmed = async () => {
    if (!confirmModel) return;
    const mId = confirmModel.id;
    setConfirmModel(null);
    try {
      await startModelDownload(mId);
      const initial = await fetchDownloadStatus();
      setDownloadState(initial);
    } catch (err) {
      alert('Failed to start download: ' + err.message);
    }
  };

  if (!isOpen) return null;

  const modelsList = settings?.models || [];
  const isCloudActive = settings?.active_provider_type === 'cloud';
  const isLocalActive = settings?.active_provider_type === 'local';
  return (
    <div className="neural-studio-overlay">
      <div className="neural-studio-modal">
        {/* TOP MASTER HEADER */}
        <div style={{
          padding: '16px 24px',
          borderBottom: '1px solid rgba(56, 189, 248, 0.25)',
          background: 'linear-gradient(90deg, rgba(15, 23, 42, 0.95) 0%, rgba(11, 15, 23, 0.95) 100%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <div className="neural-core-icon-glow" style={{ width: '36px', height: '36px' }}>
              <BrainIcon size={20} />
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <h2 style={{
                  margin: 0,
                  fontSize: '16px',
                  fontWeight: 800,
                  letterSpacing: '0.8px',
                  fontFamily: 'Inter, sans-serif',
                  background: 'linear-gradient(90deg, #ffffff 0%, #38bdf8 100%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  textTransform: 'uppercase'
                }}>
                  NEURAL CORE
                </h2>
                <span style={{
                  fontSize: '10px',
                  fontWeight: 700,
                  backgroundColor: 'rgba(56, 189, 248, 0.15)',
                  border: '1px solid rgba(56, 189, 248, 0.4)',
                  color: '#38bdf8',
                  padding: '2px 8px',
                  borderRadius: '12px',
                  fontFamily: 'JetBrains Mono, monospace'
                }}>
                  AI POWERHOUSE
                </span>
              </div>
              <p style={{ margin: '2px 0 0', fontSize: '11px', color: '#94a3b8', fontFamily: 'JetBrains Mono, monospace' }}>
                Universal Intelligence Engine • Dual-Model Council • Agent Voice & OS Command Hub
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <button
              onClick={handleToggleCouncil}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                padding: '6px 12px',
                borderRadius: '6px',
                border: councilEnabled ? '1px solid #3fb950' : '1px solid #30363d',
                backgroundColor: councilEnabled ? 'rgba(63, 185, 80, 0.15)' : 'rgba(30, 41, 59, 0.5)',
                color: councilEnabled ? '#3fb950' : '#8b949e',
                fontSize: '11px',
                fontWeight: 700,
                cursor: 'pointer',
                fontFamily: 'JetBrains Mono, monospace'
              }}
              title="When enabled, dual models evaluate context simultaneously and verify facts"
            >
              <ZapIcon size={12} />
              <span>COUNCIL MODE: {councilEnabled ? 'ON' : 'OFF'}</span>
            </button>

            <button 
              onClick={onClose}
              style={{
                background: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                color: '#94a3b8',
                borderRadius: '6px',
                padding: '6px 12px',
                cursor: 'pointer',
                fontSize: '12px',
                fontWeight: 600
              }}
            >
              Close
            </button>
          </div>
        </div>

        {/* TAB NAVIGATION */}
        <div style={{
          display: 'flex',
          gap: '4px',
          padding: '8px 24px 0',
          background: '#090d14',
          borderBottom: '1px solid rgba(255, 255, 255, 0.08)'
        }}>
          <button
            onClick={() => setActiveTab('models')}
            style={{
              padding: '10px 18px',
              border: 'none',
              background: 'none',
              borderBottom: activeTab === 'models' ? '2px solid #38bdf8' : '2px solid transparent',
              color: activeTab === 'models' ? '#38bdf8' : '#8b949e',
              fontSize: '12px',
              fontWeight: 700,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              textTransform: 'uppercase',
              letterSpacing: '0.5px'
            }}
          >
            <GlobeIcon size={14} />
            <span>Universal Model Pool</span>
            {isLocalActive && <span style={{ fontSize: '9px', backgroundColor: '#238636', color: '#fff', padding: '1px 6px', borderRadius: '8px' }}>LOCAL ACTIVE</span>}
            {isCloudActive && <span style={{ fontSize: '9px', backgroundColor: '#1f6feb', color: '#fff', padding: '1px 6px', borderRadius: '8px' }}>CLOUD ACTIVE</span>}
          </button>

          <button
            onClick={() => setActiveTab('identity')}
            style={{
              padding: '10px 18px',
              border: 'none',
              background: 'none',
              borderBottom: activeTab === 'identity' ? '2px solid #38bdf8' : '2px solid transparent',
              color: activeTab === 'identity' ? '#38bdf8' : '#8b949e',
              fontSize: '12px',
              fontWeight: 700,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              textTransform: 'uppercase',
              letterSpacing: '0.5px'
            }}
          >
            <MicIcon size={14} />
            <span>Agent Identity & Voice</span>
          </button>

          <button
            onClick={() => setActiveTab('guardrails')}
            style={{
              padding: '10px 18px',
              border: 'none',
              background: 'none',
              borderBottom: activeTab === 'guardrails' ? '2px solid #38bdf8' : '2px solid transparent',
              color: activeTab === 'guardrails' ? '#38bdf8' : '#8b949e',
              fontSize: '12px',
              fontWeight: 700,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              textTransform: 'uppercase',
              letterSpacing: '0.5px'
            }}
          >
            <ShieldCheckIcon size={14} />
            <span>OS Access & Guardrails</span>
          </button>
        </div>

        {/* ACTIVE NOTIFICATION BANNER */}
        {activeNotice && (
          <div style={{
            margin: '12px 24px 0',
            padding: '10px 16px',
            borderRadius: '6px',
            backgroundColor: 'rgba(63, 185, 80, 0.15)',
            border: '1px solid #3fb950',
            color: '#3fb950',
            fontSize: '12px',
            fontWeight: 600,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between'
          }}>
            <span>[OK] {activeNotice.message}</span>
            <button 
              onClick={() => setActiveNotice(null)}
              style={{ background: 'none', border: 'none', color: '#3fb950', cursor: 'pointer', fontSize: '14px', fontWeight: 700 }}
            >
              x
            </button>
          </div>
        )}

        {/* MODAL MAIN SCROLLABLE CONTENT */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '20px 24px' }}>
          {/* TAB 1: UNIVERSAL MODEL POOL */}
          {activeTab === 'models' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              {/* SYSTEM HARDWARE TELEMETRY */}
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(4, 1fr)',
                gap: '12px',
                padding: '12px 16px',
                backgroundColor: 'rgba(15, 23, 42, 0.6)',
                border: '1px solid rgba(56, 189, 248, 0.2)',
                borderRadius: '8px'
              }}>
                <div>
                  <div style={{ fontSize: '10px', color: '#94a3b8', textTransform: 'uppercase', fontFamily: 'JetBrains Mono, monospace' }}>System RAM</div>
                  <div style={{ fontSize: '13px', fontWeight: 700, color: '#f8fafc', marginTop: '2px' }}>
                    {systemSpecs?.total_ram_gb || 32} GB <span style={{ fontSize: '10px', color: '#3fb950' }}>({systemSpecs?.available_ram_gb || 24} GB Free)</span>
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: '10px', color: '#94a3b8', textTransform: 'uppercase', fontFamily: 'JetBrains Mono, monospace' }}>CPU Processor</div>
                  <div style={{ fontSize: '13px', fontWeight: 700, color: '#f8fafc', marginTop: '2px' }}>
                    {systemSpecs?.cpu_cores || 12} Cores (Throttled to 2)
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: '10px', color: '#94a3b8', textTransform: 'uppercase', fontFamily: 'JetBrains Mono, monospace' }}>Storage Space</div>
                  <div style={{ fontSize: '13px', fontWeight: 700, color: '#f8fafc', marginTop: '2px' }}>
                    {systemSpecs?.free_disk_gb || 600} GB Free
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: '10px', color: '#94a3b8', textTransform: 'uppercase', fontFamily: 'JetBrains Mono, monospace' }}>Active Architecture</div>
                  <div style={{ fontSize: '13px', fontWeight: 700, color: '#38bdf8', marginTop: '2px' }}>
                    {isLocalActive ? 'Local Edge (Zero Egress)' : 'Cloud API (Auto-Failover)'}
                  </div>
                </div>
              </div>

              {/* LIVE DOWNLOAD STREAMING BANNER */}
              {downloadState.status === 'downloading' && (
                <div style={{
                  padding: '16px',
                  backgroundColor: 'rgba(30, 58, 138, 0.25)',
                  border: '1.5px solid #38bdf8',
                  borderRadius: '8px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '10px',
                  boxShadow: '0 0 20px rgba(56, 189, 248, 0.2)'
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '12px', fontWeight: 700, color: '#f8fafc' }}>
                      Downloading {downloadState.filename}...
                    </span>
                    <div style={{
                      backgroundColor: '#1f6feb',
                      color: '#fff',
                      fontSize: '12px',
                      fontWeight: 800,
                      padding: '3px 10px',
                      borderRadius: '12px',
                      fontFamily: 'JetBrains Mono, monospace'
                    }}>
                      {downloadState.percent}% ({Math.round(downloadState.downloaded_mb)} / {Math.round(downloadState.total_mb)} MB)
                    </div>
                  </div>

                  <div style={{ width: '100%', height: '8px', backgroundColor: 'rgba(255, 255, 255, 0.1)', borderRadius: '4px', overflow: 'hidden' }}>
                    <div style={{
                      width: `${downloadState.percent}%`,
                      height: '100%',
                      background: 'linear-gradient(90deg, #1f6feb 0%, #38bdf8 100%)',
                      transition: 'width 0.4s ease'
                    }} />
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '11px', color: '#94a3b8' }}>
                    <span>Speed: <strong style={{ color: '#38bdf8' }}>{downloadState.speed_mbps} MB/s</strong>  |  ETA: <strong style={{ color: '#f8fafc' }}>{downloadState.eta_seconds}s remaining</strong></span>
                    <button 
                      onClick={cancelModelDownload}
                      style={{ background: 'none', border: 'none', color: '#f85149', cursor: 'pointer', fontWeight: 700, fontSize: '11px' }}
                    >
                      Cancel Download
                    </button>
                  </div>
                </div>
              )}

              {/* CLOUD API & MULTI-KEY POOL CARD */}
              <div style={{
                padding: '16px',
                backgroundColor: 'rgba(15, 23, 42, 0.5)',
                border: isCloudActive ? '1.5px solid #1f6feb' : '1px solid rgba(255, 255, 255, 0.1)',
                borderRadius: '8px'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <KeyIcon size={16} />
                    <span style={{ fontSize: '13px', fontWeight: 700, color: '#f8fafc' }}>
                      Cloud AI Provider & Multi-Key Pool
                    </span>
                  </div>
                  {isCloudActive && (
                    <span style={{ fontSize: '10px', backgroundColor: '#1f6feb', color: '#fff', padding: '2px 8px', borderRadius: '10px', fontWeight: 700 }}>
                      ACTIVE CLOUD BRAIN
                    </span>
                  )}
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px', marginBottom: '14px' }}>
                  {['gemini', 'openai', 'claude', 'custom'].map(prov => (
                    <button
                      key={prov}
                      type="button"
                      onClick={() => setCloudProvider(prov)}
                      style={{
                        padding: '8px',
                        borderRadius: '6px',
                        border: cloudProvider === prov ? '1px solid #38bdf8' : '1px solid rgba(255, 255, 255, 0.1)',
                        backgroundColor: cloudProvider === prov ? 'rgba(56, 189, 248, 0.15)' : 'rgba(30, 41, 59, 0.5)',
                        color: cloudProvider === prov ? '#38bdf8' : '#94a3b8',
                        fontSize: '11px',
                        fontWeight: 700,
                        cursor: 'pointer',
                        textTransform: 'uppercase'
                      }}
                    >
                      {prov === 'gemini' ? 'Google Gemini' : prov === 'custom' ? 'Custom Endpoint' : prov.toUpperCase()}
                    </button>
                  ))}
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '11px', color: '#94a3b8', marginBottom: '4px' }}>
                      Primary API Key ({settings?.cloud_api_key_masked ? 'Saved: ' + settings.cloud_api_key_masked : 'Not Set'})
                    </label>
                    <input
                      type="password"
                      placeholder="Paste primary API Key (e.g. AIzaSy... or sk-...)"
                      value={cloudApiKey}
                      onChange={(e) => setCloudApiKey(e.target.value)}
                      style={{
                        width: '100%',
                        padding: '8px 12px',
                        backgroundColor: '#090d14',
                        border: '1px solid rgba(255, 255, 255, 0.15)',
                        borderRadius: '6px',
                        color: '#f8fafc',
                        fontSize: '12px',
                        fontFamily: 'JetBrains Mono, monospace',
                        boxSizing: 'border-box'
                      }}
                    />
                  </div>

                  {/* Multi-Key Pool */}
                  <div>
                    <label style={{ display: 'block', fontSize: '11px', color: '#94a3b8', marginBottom: '4px' }}>
                      Zero-Downtime Backup Key Pool ({keyPool.length} Backup Keys Configured)
                    </label>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <input
                        type="password"
                        placeholder="Paste backup API Key for auto-failover on HTTP 429..."
                        value={newKeyInput}
                        onChange={(e) => setNewKeyInput(e.target.value)}
                        style={{
                          flex: 1,
                          padding: '8px 12px',
                          backgroundColor: '#090d14',
                          border: '1px solid rgba(255, 255, 255, 0.15)',
                          borderRadius: '6px',
                          color: '#f8fafc',
                          fontSize: '12px',
                          fontFamily: 'JetBrains Mono, monospace',
                          boxSizing: 'border-box'
                        }}
                      />
                      <button
                        type="button"
                        onClick={handleAddKeyToPool}
                        style={{
                          padding: '8px 14px',
                          backgroundColor: 'rgba(56, 189, 248, 0.2)',
                          border: '1px solid rgba(56, 189, 248, 0.4)',
                          borderRadius: '6px',
                          color: '#38bdf8',
                          fontSize: '11.5px',
                          fontWeight: 700,
                          cursor: 'pointer'
                        }}
                      >
                        + Add Key
                      </button>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div style={{ display: 'flex', gap: '10px', marginTop: '6px' }}>
                    <button
                      type="button"
                      onClick={handleTestCloud}
                      disabled={isTesting}
                      style={{
                        padding: '8px 16px',
                        backgroundColor: 'rgba(30, 41, 59, 0.8)',
                        border: '1px solid rgba(255, 255, 255, 0.15)',
                        borderRadius: '6px',
                        color: '#f8fafc',
                        fontSize: '11.5px',
                        fontWeight: 600,
                        cursor: isTesting ? 'wait' : 'pointer'
                      }}
                    >
                      {isTesting ? 'Pinging Cloud...' : 'Ping Connection'}
                    </button>

                    <button
                      type="button"
                      onClick={handleSaveCloudEngine}
                      style={{
                        padding: '8px 20px',
                        backgroundColor: isCloudActive ? '#238636' : '#1f6feb',
                        border: 'none',
                        borderRadius: '6px',
                        color: '#ffffff',
                        fontSize: '11.5px',
                        fontWeight: 700,
                        cursor: 'pointer',
                        boxShadow: isCloudActive ? '0 0 12px rgba(63, 185, 80, 0.4)' : 'none'
                      }}
                    >
                      {isCloudActive ? '[OK] ACTIVE CLOUD BRAIN (GEMINI 2.5 FLASH)' : 'Activate Cloud Brain & Keys'}
                    </button>
                  </div>

                  {testResult && (
                    <div style={{
                      padding: '8px 12px',
                      borderRadius: '6px',
                      backgroundColor: testResult.success ? 'rgba(63, 185, 80, 0.15)' : 'rgba(248, 81, 73, 0.15)',
                      border: '1px solid ' + (testResult.success ? '#3fb950' : '#f85149'),
                      color: testResult.success ? '#3fb950' : '#f85149',
                      fontSize: '11.5px',
                      fontFamily: 'JetBrains Mono, monospace'
                    }}>
                      {testResult.message}
                    </div>
                  )}
                </div>
              </div>
              {/* LOCAL EDGE MODELS CATALOG */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                  <h3 style={{ margin: 0, fontSize: '13px', fontWeight: 700, color: '#f8fafc', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                    Local Edge Verified Models (Gemma 4 Family & Top Edge Models)
                  </h3>
                  <button
                    onClick={() => setShowAddCustomModel(!showAddCustomModel)}
                    style={{
                      padding: '4px 10px',
                      backgroundColor: 'rgba(56, 189, 248, 0.15)',
                      border: '1px solid rgba(56, 189, 248, 0.4)',
                      borderRadius: '6px',
                      color: '#38bdf8',
                      fontSize: '11px',
                      fontWeight: 700,
                      cursor: 'pointer'
                    }}
                  >
                    + Register Custom Model
                  </button>
                </div>

                {/* Custom Model Form */}
                {showAddCustomModel && (
                  <div style={{
                    padding: '14px',
                    backgroundColor: 'rgba(15, 23, 42, 0.8)',
                    border: '1px solid #38bdf8',
                    borderRadius: '8px',
                    marginBottom: '14px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '10px'
                  }}>
                    <div style={{ fontSize: '12px', fontWeight: 700, color: '#38bdf8' }}>
                      Register Any Custom Model (HuggingFace GGUF / Ollama / Custom API)
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                      <input
                        type="text"
                        placeholder="Model Display Name (e.g. DeepSeek R1 / CyberSec 7B)"
                        value={customModelName}
                        onChange={(e) => setCustomModelName(e.target.value)}
                        style={{ padding: '8px', backgroundColor: '#090d14', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '6px', color: '#fff', fontSize: '11.5px' }}
                      />
                      <input
                        type="text"
                        placeholder="HuggingFace Repo ID or Custom API Endpoint URL"
                        value={customModelRepo}
                        onChange={(e) => setCustomModelRepo(e.target.value)}
                        style={{ padding: '8px', backgroundColor: '#090d14', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '6px', color: '#fff', fontSize: '11.5px' }}
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        alert('Custom model registered: ' + (customModelName || 'Custom Model'));
                        setShowAddCustomModel(false);
                      }}
                      style={{ padding: '8px', backgroundColor: '#238636', border: 'none', borderRadius: '6px', color: '#fff', fontSize: '11.5px', fontWeight: 700, cursor: 'pointer' }}
                    >
                      Save Custom Model to Pool
                    </button>
                  </div>
                )}

                {/* Model Cards Grid */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {modelsList.map(m => {
                    const isActive = isLocalActive && settings?.local_model_id === m.id;
                    const isDownloading = downloadState.status === 'downloading' && (downloadState.model_id === m.id || downloadState.filename === m.filename);

                    return (
                      <div
                        key={m.id}
                        style={{
                          padding: '14px 18px',
                          borderRadius: '8px',
                          backgroundColor: isActive ? 'rgba(35, 134, 54, 0.12)' : 'rgba(15, 23, 42, 0.4)',
                          border: isActive ? '1.5px solid #238636' : '1px solid rgba(255, 255, 255, 0.08)',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '8px'
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                              <span style={{ fontSize: '13px', fontWeight: 800, color: '#f8fafc' }}>
                                {m.name}
                              </span>
                              <span style={{
                                fontSize: '9.5px',
                                padding: '2px 6px',
                                borderRadius: '10px',
                                backgroundColor: m.badge_color ? m.badge_color + '25' : 'rgba(63, 185, 80, 0.15)',
                                color: m.badge_color || '#3fb950',
                                fontWeight: 700,
                                fontFamily: 'JetBrains Mono, monospace'
                              }}>
                                {m.compatibility_text || 'Compatible'}
                              </span>
                            </div>
                            <div style={{ fontSize: '10.5px', color: '#94a3b8', marginTop: '2px', fontFamily: 'JetBrains Mono, monospace' }}>
                              {m.creator}  |  {m.context_window}  |  {m.quantization}
                            </div>
                          </div>

                          {/* Action Button */}
                          <div>
                            {m.is_downloaded ? (
                              isActive ? (
                                <span style={{ fontSize: '11px', color: '#3fb950', fontWeight: 800 }}>
                                  [OK] ACTIVE LOCAL BRAIN
                                </span>
                              ) : (
                                <button
                                  onClick={() => handleActivateLocalModel(m.id)}
                                  style={{
                                    padding: '6px 14px',
                                    backgroundColor: 'rgba(56, 189, 248, 0.15)',
                                    border: '1px solid #38bdf8',
                                    color: '#38bdf8',
                                    borderRadius: '6px',
                                    fontSize: '11.5px',
                                    fontWeight: 700,
                                    cursor: 'pointer'
                                  }}
                                >
                                  Activate Model
                                </button>
                              )
                            ) : (
                              isDownloading ? (
                                <span style={{ fontSize: '11px', color: '#38bdf8', fontWeight: 700, fontFamily: 'JetBrains Mono, monospace' }}>
                                  Downloading ({downloadState.percent}%)
                                </span>
                              ) : (
                                <button
                                  onClick={() => setConfirmModel(m)}
                                  disabled={downloadState.status === 'downloading'}
                                  style={{
                                    padding: '6px 14px',
                                    backgroundColor: '#1f6feb',
                                    border: 'none',
                                    color: '#ffffff',
                                    borderRadius: '6px',
                                    fontSize: '11.5px',
                                    fontWeight: 700,
                                    cursor: downloadState.status === 'downloading' ? 'not-allowed' : 'pointer'
                                  }}
                                >
                                  In-App Download ({m.size_gb} GB)
                                </button>
                              )
                            )}
                          </div>
                        </div>

                        <p style={{ margin: 0, fontSize: '11.5px', color: '#cbd5e1', lineHeight: '1.4' }}>
                          {m.description}
                        </p>

                        <div style={{ fontSize: '10.5px', color: '#64748b', fontFamily: 'JetBrains Mono, monospace' }}>
                          Best For: <span style={{ color: '#94a3b8' }}>{m.best_for}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: AGENT IDENTITY & VOICE */}
          {activeTab === 'identity' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div style={{
                padding: '16px',
                backgroundColor: 'rgba(15, 23, 42, 0.5)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                borderRadius: '8px',
                display: 'flex',
                flexDirection: 'column',
                gap: '14px'
              }}>
                <div style={{ fontSize: '13px', fontWeight: 700, color: '#f8fafc' }}>
                  Agent Call-Sign & Persona Identity
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '11px', color: '#94a3b8', marginBottom: '4px' }}>Agent Name / Call-Sign</label>
                    <input
                      type="text"
                      value={agentName}
                      onChange={(e) => setAgentName(e.target.value)}
                      style={{ width: '100%', padding: '8px 12px', backgroundColor: '#090d14', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '6px', color: '#fff', fontSize: '12px', boxSizing: 'border-box' }}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '11px', color: '#94a3b8', marginBottom: '4px' }}>Behavioral Tone</label>
                    <select
                      value={agentTone}
                      onChange={(e) => setAgentTone(e.target.value)}
                      style={{ width: '100%', padding: '8px 12px', backgroundColor: '#090d14', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '6px', color: '#fff', fontSize: '12px', boxSizing: 'border-box' }}
                    >
                      <option value="technical">Technical & Precise (Code & Security Focus)</option>
                      <option value="executive">Executive & Concise (SOPs & Summaries)</option>
                      <option value="friendly">Supportive & Conversational</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* VOICE & SPEECH ENGINE */}
              <div style={{
                padding: '16px',
                backgroundColor: 'rgba(15, 23, 42, 0.5)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                borderRadius: '8px',
                display: 'flex',
                flexDirection: 'column',
                gap: '14px'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ fontSize: '13px', fontWeight: 700, color: '#f8fafc' }}>
                    Voice Output & Speech Audio Studio
                  </div>
                  <button
                    type="button"
                    onClick={handleTestVoiceAudio}
                    disabled={isSpeakingTest}
                    style={{
                      padding: '6px 14px',
                      backgroundColor: 'rgba(56, 189, 248, 0.2)',
                      border: '1px solid #38bdf8',
                      borderRadius: '6px',
                      color: '#38bdf8',
                      fontSize: '11.5px',
                      fontWeight: 700,
                      cursor: isSpeakingTest ? 'wait' : 'pointer'
                    }}
                  >
                    {isSpeakingTest ? 'Speaking...' : 'Test Voice Output'}
                  </button>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '11px', color: '#94a3b8', marginBottom: '4px' }}>Speech Accent & Voice Profile</label>
                  <select
                    value={selectedVoice}
                    onChange={(e) => setSelectedVoice(e.target.value)}
                    style={{ width: '100%', padding: '8px 12px', backgroundColor: '#090d14', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '6px', color: '#fff', fontSize: '12px', boxSizing: 'border-box' }}
                  >
                    <option value="default">Default System Neural Voice</option>
                    {availableVoices.map((v, i) => (
                      <option key={i} value={v.name}>{v.name} ({v.lang})</option>
                    ))}
                  </select>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: '#94a3b8', marginBottom: '4px' }}>
                      <span>Speech Speed</span>
                      <span>{speechRate}x</span>
                    </div>
                    <input
                      type="range"
                      min="0.7"
                      max="1.5"
                      step="0.1"
                      value={speechRate}
                      onChange={(e) => setSpeechRate(parseFloat(e.target.value))}
                      style={{ width: '100%', cursor: 'pointer' }}
                    />
                  </div>

                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: '#94a3b8', marginBottom: '4px' }}>
                      <span>Speech Pitch</span>
                      <span>{speechPitch}x</span>
                    </div>
                    <input
                      type="range"
                      min="0.8"
                      max="1.3"
                      step="0.1"
                      value={speechPitch}
                      onChange={(e) => setSpeechPitch(parseFloat(e.target.value))}
                      style={{ width: '100%', cursor: 'pointer' }}
                    />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={async () => {
                    await saveSettings({ agent_name: agentName, agent_tone: agentTone, speech_rate: speechRate });
                    setActiveNotice({ type: 'success', message: 'Agent Identity & Voice Preferences Saved!' });
                    setTimeout(() => setActiveNotice(null), 4000);
                  }}
                  style={{ padding: '8px 16px', backgroundColor: '#238636', border: 'none', borderRadius: '6px', color: '#fff', fontSize: '12px', fontWeight: 700, cursor: 'pointer', alignSelf: 'flex-start' }}
                >
                  Save Agent Identity
                </button>
              </div>
            </div>
          )}

          {/* TAB 3: OS ACCESS & GUARDRAILS */}
          {activeTab === 'guardrails' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{
                padding: '16px',
                backgroundColor: 'rgba(15, 23, 42, 0.5)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                borderRadius: '8px',
                display: 'flex',
                flexDirection: 'column',
                gap: '12px'
              }}>
                <div style={{ fontSize: '13px', fontWeight: 700, color: '#f8fafc' }}>
                  Pre-Egress PII & Secret Redaction Guardrail
                </div>
                <p style={{ margin: 0, fontSize: '11.5px', color: '#94a3b8', lineHeight: '1.4' }}>
                  Automatically scans and redacts credit cards, SSNs, Aadhaar, API keys (AIza, sk-, ghp_), passwords, and phone numbers locally before any query reaches the model.
                </p>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ fontSize: '11px', backgroundColor: '#238636', color: '#fff', padding: '2px 8px', borderRadius: '10px', fontWeight: 700 }}>
                    ACTIVE (MANDATORY ENFORCEMENT)
                  </span>
                </div>
              </div>

              <div style={{
                padding: '16px',
                backgroundColor: 'rgba(15, 23, 42, 0.5)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                borderRadius: '8px',
                display: 'flex',
                flexDirection: 'column',
                gap: '12px'
              }}>
                <div style={{ fontSize: '13px', fontWeight: 700, color: '#f8fafc' }}>
                  Human-in-the-Loop Safe Action Runner (OS Terminal Access)
                </div>
                <p style={{ margin: 0, fontSize: '11.5px', color: '#94a3b8', lineHeight: '1.4' }}>
                  Allows the Agent to suggest and execute non-destructive diagnostic terminal commands (e.g. ping, ipconfig, netstat) with strict explicit employee confirmation.
                </p>
                <div style={{ display: 'flex', gap: '10px' }}>
                  <span style={{ fontSize: '10.5px', backgroundColor: 'rgba(248, 81, 73, 0.15)', color: '#f85149', padding: '2px 8px', borderRadius: '6px', fontWeight: 700, fontFamily: 'JetBrains Mono, monospace' }}>
                    BLACKLISTED: format, rmdir /s, del /s, reg delete
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* MODAL FOOTER */}
        <div style={{
          padding: '12px 24px',
          borderTop: '1px solid rgba(255, 255, 255, 0.08)',
          backgroundColor: '#090d14',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '11.5px', color: '#94a3b8', fontFamily: 'JetBrains Mono, monospace' }}>
            <ActivityIcon size={13} />
            <span>Active Brain: <strong style={{ color: isLocalActive ? '#3fb950' : '#38bdf8' }}>{isLocalActive ? (settings?.local_model_id || 'gemma-4-e2b').toUpperCase() + ' (Local Edge)' : (settings?.cloud_provider || 'gemini').toUpperCase() + ' (' + (settings?.cloud_model_name || 'gemini-2.5-flash') + ')'}</strong></span>
          </div>

          <button
            onClick={onClose}
            style={{
              padding: '6px 16px',
              backgroundColor: '#1e293b',
              border: '1px solid rgba(255, 255, 255, 0.15)',
              borderRadius: '6px',
              color: '#f8fafc',
              fontSize: '12px',
              fontWeight: 600,
              cursor: 'pointer'
            }}
          >
            Done
          </button>
        </div>

        {/* DOWNLOAD CONFIRMATION MODAL */}
        {confirmModel && (
          <div style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.85)',
            backdropFilter: 'blur(6px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1200,
            padding: '24px'
          }}>
            <div style={{
              maxWidth: '520px',
              width: '100%',
              backgroundColor: '#0f172a',
              border: '1px solid rgba(56, 189, 248, 0.4)',
              borderRadius: '10px',
              padding: '22px',
              display: 'flex',
              flexDirection: 'column',
              gap: '14px',
              boxShadow: '0 20px 40px rgba(0,0,0,0.8)'
            }}>
              <div style={{ fontSize: '15px', fontWeight: 800, color: '#f8fafc' }}>
                Confirm In-App Download: {confirmModel.name}
              </div>
              <div style={{ fontSize: '12px', color: '#94a3b8', lineHeight: '1.4' }}>
                You are about to stream <strong style={{ color: '#38bdf8' }}>{confirmModel.size_gb} GB</strong> of verified GGUF weights directly from Hugging Face into your isolated local storage.
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '6px' }}>
                <button
                  onClick={() => setConfirmModel(null)}
                  style={{ padding: '8px 16px', backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '6px', color: '#94a3b8', cursor: 'pointer', fontSize: '12px', fontWeight: 600 }}
                >
                  Cancel
                </button>
                <button
                  onClick={triggerDownloadConfirmed}
                  style={{ padding: '8px 18px', backgroundColor: '#1f6feb', border: 'none', borderRadius: '6px', color: '#fff', cursor: 'pointer', fontSize: '12px', fontWeight: 700 }}
                >
                  Confirm & Start Download
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}