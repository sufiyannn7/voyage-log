// ─── DocumentsTab — upload & manage trip documents ────────────────────────────
import { useState, useRef, useCallback } from 'react';
import { FiUpload, FiTrash2, FiExternalLink, FiFile } from 'react-icons/fi';
import toast from 'react-hot-toast';

import { useDocuments }    from '../../hooks/useDocuments';
import EmptyState          from '../common/EmptyState';
import ConfirmDialog       from '../common/ConfirmDialog';
import { DOCUMENT_TAGS, MAX_FILE_SIZE, ACCEPTED_FILE_TYPES } from '../../utils/constants';
import { formatDate }      from '../../utils/formatDate';

// File size formatter
const fmtSize = (bytes) => {
  if (bytes < 1024)       return `${bytes} B`;
  if (bytes < 1024*1024)  return `${(bytes/1024).toFixed(1)} KB`;
  return `${(bytes/(1024*1024)).toFixed(1)} MB`;
};

// File type icon
const FileIcon = ({ type }) => {
  if (type === 'application/pdf') return <span style={{ fontSize:28 }}>📄</span>;
  if (type?.startsWith('image/')) return <span style={{ fontSize:28 }}>🖼️</span>;
  return <span style={{ fontSize:28 }}>📁</span>;
};

export default function DocumentsTab({ tripId }) {
  const { documents, uploading, progress, uploadError, uploadDocument, deleteDocument } = useDocuments(tripId);
  const fileRef     = useRef(null);
  const [tag,       setTag]       = useState('other');
  const [delDoc,    setDelDoc]    = useState(null);
  const [deleting,  setDeleting]  = useState(false);

  // Handle file selection (useRef for hidden input)
  const handleFileChange = useCallback(async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > MAX_FILE_SIZE) { toast.error('File must be under 5 MB'); return; }
    if (!ACCEPTED_FILE_TYPES.includes(file.type)) { toast.error('File type not supported'); return; }
    try {
      await uploadDocument(file, tag);
      toast.success('Document uploaded!');
    } catch { toast.error(uploadError || 'Upload failed'); }
    e.target.value = '';
  }, [uploadDocument, tag, uploadError]);

  const handleDelete = useCallback(async () => {
    setDeleting(true);
    try {
      await deleteDocument(delDoc.id, delDoc.storagePath);
      toast.success('Document deleted');
    } catch { toast.error('Delete failed'); }
    finally { setDeleting(false); setDelDoc(null); }
  }, [delDoc, deleteDocument]);

  return (
    <div>
      {/* ── Upload area ─────────────────────────────────────────────────── */}
      <div className="glass-card" style={{ padding:24, marginBottom:28, textAlign:'center' }}>
        <FiUpload size={32} style={{ color:'var(--accent-teal)', marginBottom:12 }}/>
        <p style={{ fontSize:15, fontWeight:600, color:'var(--text-primary)', marginBottom:6 }}>
          Upload a Document
        </p>
        <p style={{ fontSize:13, color:'var(--text-muted)', marginBottom:16 }}>
          PDF, JPG, PNG · Max 5 MB
        </p>

        <div style={{ display:'flex', gap:12, justifyContent:'center', flexWrap:'wrap', marginBottom:16 }}>
          <select className="form-select" value={tag} onChange={e => setTag(e.target.value)}
            style={{ width:'auto', minWidth:160 }}>
            {DOCUMENT_TAGS.map(t => <option key={t.value} value={t.value}>{t.emoji} {t.label}</option>)}
          </select>
          <button
            id="upload-doc-btn"
            className="btn btn-primary"
            onClick={() => fileRef.current?.click()}
            disabled={uploading}
          >
            {uploading ? `Uploading… ${progress}%` : <><FiUpload size={14}/> Choose File</>}
          </button>
          {/* Hidden file input — accessed via useRef */}
          <input ref={fileRef} type="file" accept=".pdf,.jpg,.jpeg,.png,.webp"
            onChange={handleFileChange} style={{ display:'none' }} aria-label="File upload" />
        </div>

        {/* Upload progress bar */}
        {uploading && (
          <div className="progress-bar" style={{ maxWidth:300, margin:'0 auto' }}>
            <div className="progress-fill gradient-teal" style={{ width:`${progress}%` }}/>
          </div>
        )}
      </div>

      {/* ── Documents grid ───────────────────────────────────────────────── */}
      {documents.length === 0 ? (
        <EmptyState
          icon="📁" title="No documents yet"
          description="Upload boarding passes, hotel bookings, visas, and more."
        />
      ) : (
        <div style={{
          display:'grid',
          gridTemplateColumns:'repeat(auto-fill, minmax(200px, 1fr))',
          gap:16,
        }}
        className="stagger"
        >
          {/* List with keys */}
          {documents.map(doc => {
            const tagInfo = DOCUMENT_TAGS.find(t => t.value === doc.tag) ?? DOCUMENT_TAGS[5];
            return (
              <div key={doc.id} className="glass-card hoverable" style={{ padding:18 }}>
                {/* File preview */}
                <div style={{
                  height:80, borderRadius:8, overflow:'hidden',
                  background:'rgba(255,255,255,0.04)',
                  display:'flex', alignItems:'center', justifyContent:'center',
                  marginBottom:12,
                }}>
                  {doc.fileType?.startsWith('image/') ? (
                    <img src={doc.fileURL} alt={doc.fileName}
                      style={{ width:'100%', height:'100%', objectFit:'cover' }} loading="lazy"/>
                  ) : (
                    <FileIcon type={doc.fileType} />
                  )}
                </div>
                {/* Info */}
                <p style={{ fontSize:13, fontWeight:600, color:'var(--text-primary)', marginBottom:4 }}
                  className="truncate-2">
                  {doc.fileName}
                </p>
                <p style={{ fontSize:11, color:'var(--text-muted)', marginBottom:10 }}>
                  {tagInfo.emoji} {tagInfo.label} · {fmtSize(doc.fileSize)}
                </p>
                {doc.uploadedAt?.toDate && (
                  <p style={{ fontSize:11, color:'var(--text-muted)', marginBottom:10 }}>
                    📅 {formatDate(doc.uploadedAt.toDate().toISOString())}
                  </p>
                )}
                {/* Actions */}
                <div style={{ display:'flex', gap:8 }}>
                  <a href={doc.fileURL} target="_blank" rel="noopener noreferrer"
                    className="btn btn-secondary btn-sm" style={{ flex:1, textDecoration:'none', justifyContent:'center' }}>
                    <FiExternalLink size={12}/> View
                  </a>
                  <button className="btn btn-icon btn-sm" onClick={() => setDelDoc(doc)}
                    style={{ color:'var(--accent-rose)' }} aria-label="Delete document">
                    <FiTrash2 size={13}/>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <ConfirmDialog
        isOpen={!!delDoc} onClose={() => setDelDoc(null)}
        onConfirm={handleDelete} loading={deleting}
        title="Delete Document?" message={`"${delDoc?.fileName}" will be permanently deleted.`}
      />
    </div>
  );
}
