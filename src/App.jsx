import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar/Sidebar';
import ChatWindow from './components/Chat/ChatWindow';
import SourcePanel from './components/SourcePanel/SourcePanel';
import KnowledgeModal from './components/KnowledgeBase/KnowledgeModal';
import SettingsModal from './components/Settings/SettingsModal';
import NeuralCoreStudio from './components/NeuralCore/NeuralCoreStudio';
import { 
  checkBackendHealth, 
  fetchConversations, 
  fetchConversationMessages, 
  sendChatQuery,
  fetchSettings,
  fetchPersonas,
  selectActivePersona
} from './services/api';
import './index.css';

function App() {
  const [conversations, setConversations] = useState([]);
  const [activeConvId, setActiveConvId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [isTyping, setIsTyping] = useState(false);
  const [sources, setSources] = useState([]);
  const [isKnowledgeOpen, setIsKnowledgeOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isNeuralCoreOpen, setIsNeuralCoreOpen] = useState(false);
  const [backendStatus, setBackendStatus] = useState('checking');
  const [activeBrainName, setActiveBrainName] = useState('GEMMA 4 EDGE • ONLINE');
  
  // Phase 4 Personas
  const [personas, setPersonas] = useState([]);
  const [activePersonaId, setActivePersonaId] = useState('general');

  // 1. Initial health check and data loading
  const loadInitialData = async () => {
    const health = await checkBackendHealth();
    if (health && health.status === 'healthy') {
      setBackendStatus('online');
      const convs = await fetchConversations();
      setConversations(convs || []);
      if (convs && convs.length > 0 && !activeConvId) {
        setActiveConvId(convs[0].id);
        const msgs = await fetchConversationMessages(convs[0].id);
        setMessages(msgs || []);
      }

      const settingsData = await fetchSettings();
      if (settingsData) {
        if (settingsData.active_provider_type === 'cloud') {
          setActiveBrainName(`${(settingsData.cloud_provider || 'CLOUD').toUpperCase()} (${settingsData.cloud_model_name || 'FLASH'}) â€¢ ONLINE`);
        } else {
          setActiveBrainName(`${(settingsData.local_model_id || 'GEMMA 4').toUpperCase()} â€¢ ONLINE`);
        }
        if (settingsData.active_persona_id) {
          setActivePersonaId(settingsData.active_persona_id);
        }
      }

      const personasData = await fetchPersonas();
      if (personasData && personasData.personas) {
        setPersonas(personasData.personas);
        if (personasData.active_persona_id) {
          setActivePersonaId(personasData.active_persona_id);
        }
      }
    } else {
      setBackendStatus('offline');
    }
  };

  useEffect(() => {
    loadInitialData();
    const interval = setInterval(async () => {
      const health = await checkBackendHealth();
      setBackendStatus(health && health.status === 'healthy' ? 'online' : 'offline');
    }, 10000);
    return () => clearInterval(interval);
  }, []);

  // 2. Select conversation
  const handleSelectConversation = async (id) => {
    setActiveConvId(id);
    setSources([]);
    const msgs = await fetchConversationMessages(id);
    setMessages(msgs || []);
  };

  // 3. Start new session
  const handleNewChat = () => {
    setActiveConvId(null);
    setMessages([]);
    setSources([]);
  };

  // 4. Select Persona
  const handleSelectPersona = async (personaId) => {
    setActivePersonaId(personaId);
    await selectActivePersona(personaId);
  };

  // 5. Send Message via Enterprise RAG API
  const handleSendMessage = async (content) => {
    const userMsg = { role: 'user', content };
    setMessages(prev => [...prev, userMsg]);
    setIsTyping(true);

    try {
      const res = await sendChatQuery(content, activeConvId, activePersonaId);
      
      const assistantMsg = {
        role: 'assistant',
        content: res.content,
        source: res.source,
        sources: res.sources || []
      };

      setMessages(prev => [...prev, assistantMsg]);
      setSources(res.sources || []);

      if (!activeConvId && res.conversation_id) {
        setActiveConvId(res.conversation_id);
        const updatedConvs = await fetchConversations();
        setConversations(updatedConvs || []);
      }
    } catch (err) {
      const errorMsg = {
        role: 'assistant',
        content: `Error connecting to local AI engine: ${err.message}\n\nPlease ensure the Python sidecar is active at http://127.0.0.1:8000.`,
        source: 'Local Connection Diagnostic'
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="app-container">
      <Sidebar
        conversations={conversations}
        activeId={activeConvId}
        onSelect={handleSelectConversation}
        onNewChat={handleNewChat}
        onOpenKnowledge={() => setIsKnowledgeOpen(true)}
        onOpenSettings={() => setIsSettingsOpen(true)}
      />
      <ChatWindow
        messages={messages}
        onSendMessage={handleSendMessage}
        isTyping={isTyping}
        onOpenKnowledge={() => setIsKnowledgeOpen(true)}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onOpenNeuralCore={() => setIsNeuralCoreOpen(true)}
        backendStatus={backendStatus}
        activeBrainName={activeBrainName}
        personas={personas}
        activePersonaId={activePersonaId}
        onSelectPersona={handleSelectPersona}
      />
      <SourcePanel sources={sources} onOpenNeuralCore={() => setIsNeuralCoreOpen(true)} activeBrainName={activeBrainName} />

      <KnowledgeModal
        isOpen={isKnowledgeOpen}
        onClose={() => setIsKnowledgeOpen(false)}
        onDocumentIndexed={loadInitialData}
      />

      <NeuralCoreStudio
        isOpen={isNeuralCoreOpen}
        onClose={() => setIsNeuralCoreOpen(false)}
        onEngineUpdated={loadInitialData}
      />

      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        onOpenNeuralCore={() => setIsNeuralCoreOpen(true)}
      />
    </div>
  );
}

export default App;