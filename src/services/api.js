const API_BASE = 'http://127.0.0.1:8000';

export async function checkBackendHealth() {
  try {
    const res = await fetch(`${API_BASE}/health`, { method: 'GET' });
    if (!res.ok) throw new Error(`Health check failed: ${res.status}`);
    return await res.json();
  } catch (err) {
    return null;
  }
}

export async function fetchConversations() {
  try {
    const res = await fetch(`${API_BASE}/api/conversations`);
    if (!res.ok) throw new Error('Failed to load conversations');
    return await res.json();
  } catch (err) {
    return [];
  }
}

export async function fetchConversationMessages(convId) {
  try {
    const res = await fetch(`${API_BASE}/api/conversations/${convId}/messages`);
    if (!res.ok) throw new Error('Failed to load messages');
    return await res.json();
  } catch (err) {
    return [];
  }
}

export async function sendChatQuery(query, conversationId = null, personaId = 'general', workspaceId = null) {
  const res = await fetch(`${API_BASE}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      query,
      conversation_id: conversationId,
      persona_id: personaId,
      workspace_id: workspaceId
    })
  });

  if (!res.ok) {
    const errData = await res.json().catch(() => ({}));
    throw new Error(errData.detail || `Server error: ${res.status}`);
  }

  return await res.json();
}

export async function fetchPersonas() {
  try {
    const res = await fetch(`${API_BASE}/api/personas`);
    if (!res.ok) throw new Error('Failed to load personas');
    return await res.json();
  } catch (err) {
    return { active_persona_id: 'general', personas: [] };
  }
}

export async function selectActivePersona(personaId) {
  const res = await fetch(`${API_BASE}/api/personas/select`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ persona_id: personaId })
  });
  return await res.json();
}

export async function fetchWorkspaces() {
  try {
    const res = await fetch(`${API_BASE}/api/workspaces`);
    if (!res.ok) throw new Error('Failed to load workspaces');
    return await res.json();
  } catch (err) {
    return [];
  }
}

export async function createNewWorkspace(name, description = '') {
  const res = await fetch(`${API_BASE}/api/workspaces`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, description })
  });
  if (!res.ok) throw new Error('Failed to create workspace');
  return await res.json();
}

export async function uploadWorkplaceDocument(file, workspaceId = null) {
  const formData = new FormData();
  formData.append('file', file);
  if (workspaceId) formData.append('workspace_id', workspaceId);

  const res = await fetch(`${API_BASE}/api/documents/upload`, {
    method: 'POST',
    body: formData
  });

  if (!res.ok) {
    const errData = await res.json().catch(() => ({}));
    throw new Error(errData.detail || 'Document upload failed');
  }

  return await res.json();
}

export async function fetchIndexedDocuments() {
  try {
    const res = await fetch(`${API_BASE}/api/documents`);
    if (!res.ok) throw new Error('Failed to load documents');
    return await res.json();
  } catch (err) {
    return [];
  }
}

export async function deleteDocument(docId) {
  const res = await fetch(`${API_BASE}/api/documents/${docId}`, { method: 'DELETE' });
  if (!res.ok) throw new Error('Failed to delete document');
  return await res.json();
}

export async function deleteConversation(convId) {
  const res = await fetch(`${API_BASE}/api/conversations/${convId}`, { method: 'DELETE' });
  if (!res.ok) throw new Error('Failed to delete conversation');
  return await res.json();
}

export async function fetchSettings() {
  try {
    const res = await fetch(`${API_BASE}/api/settings`);
    if (!res.ok) throw new Error('Failed to fetch settings');
    return await res.json();
  } catch (err) {
    return null;
  }
}

export async function saveSettings(settingsData) {
  const res = await fetch(`${API_BASE}/api/settings`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(settingsData)
  });
  if (!res.ok) throw new Error('Failed to update settings');
  return await res.json();
}

export async function testCloudConnection(payload) {
  const res = await fetch(`${API_BASE}/api/settings/test-cloud`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  return await res.json();
}

export async function fetchSystemSpecs() {
  try {
    const res = await fetch(`${API_BASE}/api/system/specs`);
    return await res.json();
  } catch (err) {
    return null;
  }
}

export async function startModelDownload(modelId) {
  const res = await fetch(`${API_BASE}/api/system/download`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ model_id: modelId })
  });
  return await res.json();
}

export async function fetchDownloadStatus() {
  try {
    const res = await fetch(`${API_BASE}/api/system/download/status`);
    return await res.json();
  } catch (err) {
    return { status: 'idle' };
  }
}

export async function cancelModelDownload() {
  const res = await fetch(`${API_BASE}/api/system/download/cancel`, { method: 'POST' });
  return await res.json();
}

export async function captureScreen() {
  const res = await fetch(`${API_BASE}/api/vision/capture`, { method: 'POST' });
  if (!res.ok) throw new Error('Screen capture failed');
  return await res.json();
}

export async function evaluateCommand(command) {
  const res = await fetch(`${API_BASE}/api/agentic/evaluate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ command })
  });
  return await res.json();
}

export async function executeCommand(command, confirmed = false) {
  const res = await fetch(`${API_BASE}/api/agentic/execute`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ command, confirmed })
  });
  return await res.json();
}