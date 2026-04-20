// ─── Modal — glass overlay dialog ────────────────────────────────────────────
import { useEffect, useRef } from 'react';
import { FiX } from 'react-icons/fi';

/**
 * Props:
 *  isOpen   — boolean
 *  onClose  — callback
 *  title    — string
 *  children — modal body
 *  size     — 'sm' | 'md' | 'lg' (default 'md')
 */
export default function Modal({ isOpen, onClose, title, children, size = 'md' }) {
  const overlayRef = useRef(null);

  // Close on Escape key
  useEffect(() => {
    if (!isOpen) return;
    const handler = e => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [isOpen, onClose]);

  // Prevent body scroll when open
  useEffect(() => {
    document.body.style.overflow = isOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  if (!isOpen) return null;

  const maxW = size === 'sm' ? 420 : size === 'lg' ? 760 : 560;

  return (
    <div
      ref={overlayRef}
      onClick={e => { if (e.target === overlayRef.current) onClose(); }}
      style={{
        position:'fixed', inset:0, zIndex:1000,
        background:'rgba(0,0,0,0.6)',
        backdropFilter:'blur(4px)',
        display:'flex', alignItems:'center', justifyContent:'center',
        padding:16,
        animation:'fadeIn 0.2s ease',
      }}
    >
      <div
        className="glass-card"
        style={{
          width:'100%', maxWidth:maxW,
          animation:'slideUp 0.25s ease-out',
          maxHeight:'90vh', display:'flex', flexDirection:'column',
        }}
      >
        {/* Header */}
        <div style={{
          display:'flex', alignItems:'center', justifyContent:'space-between',
          padding:'18px 24px',
          borderBottom:'1px solid var(--border-glass)',
          flexShrink:0,
        }}>
          <h2 style={{ fontSize:17, fontWeight:700, color:'var(--text-primary)', margin:0 }}>
            {title}
          </h2>
          <button
            onClick={onClose}
            className="btn btn-icon btn-sm"
            aria-label="Close modal"
          >
            <FiX size={16} />
          </button>
        </div>

        {/* Body */}
        <div style={{ padding:'20px 24px', overflowY:'auto', flex:1 }}>
          {children}
        </div>
      </div>
    </div>
  );
}
