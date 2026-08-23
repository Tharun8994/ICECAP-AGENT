import React, { useState, useEffect } from 'react';
import { FolderIcon, FileTextIcon, TrashIcon, ShieldCheckIcon, PlusIcon } from '../Icons';
import { 
  fetchIndexedDocuments, 
  uploadWorkplaceDocument, 
  deleteDocument,
  fetchWorkspaces,
  createNewWorkspace
} from '../../services/api';

export default function KnowledgeModal({ isOpen, onClose, onDocumentIndexed }) {
  const [documents, setDocuments] = useState([]);
  const [workspaces, setWorkspaces] = useState([]);
  const [activeWorkspaceId, setActiveWorkspaceId] = useState(null);
  const [isCreatingWs, setIsCreatingWs] = useState(false);
  const [newWsName, setNewWsName] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState(null);

  const loadData = async () => {
    const docs = await fetchIndexedDocuments();
    setDocuments(docs);
    const wsList = await fetchWorkspaces();
    setWorkspaces(wsList);
    if (wsList.length > 0 && !activeWorkspaceId) {
      setActiveWorkspaceId(wsList[0].id);
    }
  };

  useEffect(() => {
    if (isOpen) {
      loadData();
    }
  }, [isOpen]);

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setUploadError(null);

    try {
      await uploadWorkplaceDocument(file, activeWorkspaceId);
      await loadData();
      if (onDocumentIndexed) onDocumentIndexed();
    } catch (err) {
      setUploadError(err.message);
    } finally {
      setIsUploading(false);
      e.target.value = '';
    }
  };

  const handleDelete = async (docId) => {
    try {
      await deleteDocument(docId);
      await loadData();
      if (onDocumentIndexed) onDocumentIndexed();
    } catch (err) {
      alert('Failed to delete document: ' + err.message);
    }
  };

  const handleCreateWorkspace = async () => {
    if (!newWsName.trim()) return;
    try {
      const res = await createNewWorkspace(newWsName.trim());
      setNewWsName('');
      setIsCreatingWs(false);
      await loadData();
      if (res.workspace) {
        setActiveWorkspaceId(res.workspace.id);
      }
    } catch (err) {
      alert('Failed to create workspace: ' + err.message);
    }
  };

  if (!isOpen) return null;

  const filteredDocs = activeWorkspaceId === 'all'
    ? documents
    : documents.filter(d => !d.workspace_id || d.workspace_id === activeWorkspaceId);

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.75)',
      backdropFilter: 'blur(4px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000,
      padding: '20px'
    }} onClick={onClose}>
      <div style={{
        width: '640px',
        maxWidth: '100%',
        backgroundColor: 'var(--bg-sidebar)',
        border: '1px solid var(--border-medium)',
        borderRadius: 'var(--radius-md)',
        boxShadow: '0 20px 40px rgba(0,0,0,0.6)',
        display: 'flex',
        flexDirection: 'column',
        maxHeight: '85vh',
        overflow: 'hidden'
      }} onClick={e => e.stopPropagation()}>
        
        {/* Header */}
        <div style={{
          padding: '16px 20px',
          borderBottom: '1px solid var(--border-subtle)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <FolderIcon size={16} />
            <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)', letterSpacing: '0.4px' }}>
              PROJECT WORKSPACES & KNOWLEDGE STORES
            </span>
          </div>
          <button onClick={onClose} style={{
            background: 'transparent',
            border: 'none',
            color: 'var(--text-muted)',
            cursor: 'pointer',
            fontSize: '16px',
            padding: '4px 8px'
          }}>✕</button>
        </div>

        {/* Workspace Selector Bar */}
        <div style={{
          padding: '10px 20px',
          backgroundColor: 'var(--bg-card)',
          borderBottom: '1px solid var(--border-subtle)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '10px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: 1 }}>
            <span style={{ fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Workspace:</span>
            <select
              value={activeWorkspaceId || ''}
              onChange={(e) => setActiveWorkspaceId(e.target.value === 'all' ? 'all' : parseInt(e.target.value))}
              style={{
                padding: '4px 8px',
                backgroundColor: 'var(--bg-input)',
                border: '1px solid var(--border-medium)',
                borderRadius: 'var(--radius-xs)',
                color: 'var(--text-primary)',
                fontSize: '12px',
                fontWeight: 600,
                outline: 'none',
                cursor: 'pointer'
              }}
            >
              <option value="all">🌐 All Workspaces (Unified Global Search)</option>
              {workspaces.map(ws => (
                <option key={ws.id} value={ws.id}>
                  📁 {ws.name} ({ws.document_count} files)
                </option>
              ))}
            </select>
          </div>

          <button
            onClick={() => setIsCreatingWs(!isCreatingWs)}
            style={{
              padding: '4px 8px',
              backgroundColor: 'var(--bg-surface)',
              border: '1px solid var(--border-medium)',
              borderRadius: 'var(--radius-xs)',
              color: 'var(--text-primary)',
              fontSize: '11px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '4px'
            }}
          >
            <PlusIcon size={12} /> New Workspace
          </button>
        </div>

        {/* Create Workspace Inline Form */}
        {isCreatingWs && (
          <div style={{
            padding: '10px 20px',
            backgroundColor: 'var(--bg-surface)',
            borderBottom: '1px solid var(--border-subtle)',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}>
            <input
              type="text"
              placeholder="e.g. Project Apollo or Legal Contracts"
              value={newWsName}
              onChange={e => setNewWsName(e.target.value)}
              style={{
                flex: 1,
                padding: '6px 10px',
                backgroundColor: 'var(--bg-input)',
                border: '1px solid var(--border-medium)',
                borderRadius: 'var(--radius-xs)',
                color: 'var(--text-primary)',
                fontSize: '12px'
              }}
            />
            <button
              onClick={handleCreateWorkspace}
              style={{
                padding: '6px 12px',
                backgroundColor: 'var(--accent-primary)',
                border: 'none',
                borderRadius: 'var(--radius-xs)',
                color: '#fff',
                fontSize: '11.5px',
                cursor: 'pointer'
              }}
            >
              Create
            </button>
          </div>
        )}

        {/* Upload Zone */}
        <div style={{ padding: '20px', borderBottom: '1px solid var(--border-subtle)' }}>
          <label style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '24px 16px',
            border: '1px dashed var(--border-medium)',
            borderRadius: 'var(--radius-sm)',
            backgroundColor: 'var(--bg-card)',
            cursor: isUploading ? 'wait' : 'pointer',
            transition: 'border-color 150ms ease'
          }}>
            <input
              type="file"
              style={{ display: 'none' }}
              onChange={handleFileUpload}
              disabled={isUploading}
              accept=".pdf,.docx,.doc,.txt,.md,.csv,.json,.py,.js,.jsx,.ts,.tsx,.cpp,.c,.h,.rs,.go,.java,.sql"
            />
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-primary)', fontSize: '13px', fontWeight: 500 }}>
              <PlusIcon size={14} />
              <span>{isUploading ? 'Chunking & Indexing into ChromaDB...' : 'Upload PDF, DOCX, TXT, MD, Code Document'}</span>
            </div>
            <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>
              Files are parsed and embedded 100% locally with zero cloud data egress.
            </div>
          </label>

          {uploadError && (
            <div style={{ marginTop: '10px', fontSize: '12px', color: '#f85149', fontFamily: 'JetBrains Mono, monospace' }}>
              Upload failed: {uploadError}
            </div>
          )}
        </div>

        {/* Document List */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '16px 20px' }}>
          <div style={{ fontSize: '11px', textTransform: 'uppercase', color: 'var(--text-muted)', letterSpacing: '0.5px', marginBottom: '12px' }}>
            Indexed Documents in Active Workspace ({filteredDocs.length})
          </div>

          {filteredDocs.length === 0 ? (
            <div style={{ padding: '32px 16px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '12px' }}>
              No documents indexed in this workspace yet.<br />Upload a file above to enable local semantic search and citations.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {filteredDocs.map(doc => (
                <div key={doc.id} style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '10px 12px',
                  backgroundColor: 'var(--bg-card)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: 'var(--radius-xs)'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', overflow: 'hidden' }}>
                    <FileTextIcon size={16} />
                    <div style={{ overflow: 'hidden' }}>
                      <div style={{ fontSize: '12.5px', fontWeight: 500, color: 'var(--text-primary)', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>
                        {doc.file_name}
                      </div>
                      <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontFamily: 'JetBrains Mono, monospace' }}>
                        {doc.chunk_count} chunks • {(doc.file_size / 1024).toFixed(1)} KB
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => handleDelete(doc.id)}
                    style={{
                      background: 'transparent',
                      border: 'none',
                      color: 'var(--text-muted)',
                      cursor: 'pointer',
                      padding: '4px',
                      borderRadius: 'var(--radius-xs)'
                    }}
                    title="Remove from index"
                  >
                    <TrashIcon size={14} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div style={{
          padding: '12px 20px',
          borderTop: '1px solid var(--border-subtle)',
          backgroundColor: 'var(--bg-root)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          fontSize: '11px',
          color: 'var(--text-muted)',
          fontFamily: 'JetBrains Mono, monospace'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <ShieldCheckIcon size={12} />
            <span>Local Storage: SQLite + ChromaDB • 100% On-Device</span>
          </div>
        </div>
      </div>
    </div>
  );
}