// ─── PackingTab — smart packing checklist with templates ──────────────────────
import { useState, useMemo, useCallback, useRef } from 'react';
import { FiPlus, FiTrash2 } from 'react-icons/fi';
import { PACKING_TEMPLATES } from '../../utils/constants';

export default function PackingTab({ tripId }) {
  // Items stored locally (could be persisted in Firestore in production)
  const [templateKey,  setTemplateKey]  = useState('city');
  const [items,        setItems]        = useState(() => {
    const stored = localStorage.getItem(`packing_${tripId}`);
    return stored ? JSON.parse(stored) : PACKING_TEMPLATES.city.items.map((name, i) => ({
      id: `${i}`, name, checked: false,
    }));
  });
  const [newItem, setNewItem] = useState('');
  const newItemRef = useRef(null);

  // Save to localStorage on change
  const save = useCallback((updated) => {
    localStorage.setItem(`packing_${tripId}`, JSON.stringify(updated));
    setItems(updated);
  }, [tripId]);

  // Load template
  const loadTemplate = useCallback((key) => {
    setTemplateKey(key);
    const template = PACKING_TEMPLATES[key];
    const newItems = template.items.map((name, i) => ({ id: `${Date.now()}_${i}`, name, checked: false }));
    save(newItems);
  }, [save]);

  // Computed stats (useMemo)
  const { total, checked } = useMemo(() => ({
    total:   items.length,
    checked: items.filter(i => i.checked).length,
  }), [items]);

  const pct = total > 0 ? Math.round((checked / total) * 100) : 0;

  const toggleItem = useCallback((id) => {
    save(items.map(i => i.id === id ? { ...i, checked: !i.checked } : i));
  }, [items, save]);

  const deleteItem = useCallback((id) => {
    save(items.filter(i => i.id !== id));
  }, [items, save]);

  const addItem = useCallback(() => {
    if (!newItem.trim()) return;
    const updated = [...items, { id: `${Date.now()}`, name: newItem.trim(), checked: false }];
    save(updated);
    setNewItem('');
    newItemRef.current?.focus();
  }, [newItem, items, save]);

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') { e.preventDefault(); addItem(); }
  };

  return (
    <div>
      {/* ── Template selector ─────────────────────────────────────────── */}
      <div style={{ display:'flex', gap:10, flexWrap:'wrap', marginBottom:20 }}>
        <span style={{ fontSize:13, color:'var(--text-muted)', alignSelf:'center' }}>Template:</span>
        {Object.entries(PACKING_TEMPLATES).map(([key, tpl]) => (
          <button
            key={key}
            onClick={() => loadTemplate(key)}
            className="badge"
            style={{
              cursor:'pointer', border:'none', padding:'6px 14px',
              background: templateKey === key ? 'rgba(20,184,166,0.2)' : 'rgba(255,255,255,0.06)',
              color: templateKey === key ? 'var(--accent-teal)' : 'var(--text-secondary)',
              fontSize:12, fontWeight:600, transition:'all 0.2s',
            }}
          >
            {tpl.label}
          </button>
        ))}
      </div>

      {/* ── Progress ─────────────────────────────────────────────────── */}
      <div className="glass-card" style={{ padding:'16px 20px', marginBottom:24 }}>
        <div style={{ display:'flex', justifyContent:'space-between', marginBottom:10, fontSize:13 }}>
          <span style={{ color:'var(--text-secondary)', fontWeight:500 }}>🎒 Packing Progress</span>
          <span style={{ color: pct === 100 ? 'var(--accent-emerald)' : 'var(--accent-teal)', fontWeight:700 }}>
            {checked}/{total} &nbsp; {pct}%
          </span>
        </div>
        <div className="progress-bar">
          <div className="progress-fill"
            style={{ width:`${pct}%`, background: pct === 100 ? 'var(--accent-emerald)' : 'var(--accent-teal)' }}/>
        </div>
        {pct === 100 && (
          <p style={{ fontSize:13, color:'var(--accent-emerald)', marginTop:10, fontWeight:600, textAlign:'center' }}>
            🎉 All packed! Ready to go!
          </p>
        )}
      </div>

      {/* ── Add new item ─────────────────────────────────────────────── */}
      <div style={{ display:'flex', gap:10, marginBottom:20 }}>
        <input
          ref={newItemRef}
          id="packing-new-item"
          type="text"
          className="form-input"
          placeholder="Add a custom item…"
          value={newItem}
          onChange={e => setNewItem(e.target.value)}
          onKeyDown={handleKeyDown}
          style={{ flex:1 }}
        />
        <button className="btn btn-primary btn-sm" onClick={addItem}>
          <FiPlus size={14}/> Add
        </button>
      </div>

      {/* ── Checklist ────────────────────────────────────────────────── */}
      <div style={{ display:'flex', flexDirection:'column', gap:6 }}>
        {/* List with keys */}
        {items.map(item => (
          <div key={item.id} style={{
            display:'flex', alignItems:'center', gap:12,
            padding:'10px 14px', borderRadius:9,
            background:'rgba(255,255,255,0.03)',
            border:'1px solid var(--border-glass)',
            opacity: item.checked ? 0.7 : 1,
            transition:'all 0.2s',
          }}>
            {/* Custom checkbox */}
            <button
              onClick={() => toggleItem(item.id)}
              style={{
                width:20, height:20, borderRadius:5, border:'none',
                flexShrink:0, cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center',
                background: item.checked ? 'var(--accent-teal)' : 'rgba(255,255,255,0.1)',
                transition:'all 0.2s',
              }}
              aria-label={item.checked ? 'Uncheck' : 'Check'}
            >
              {item.checked && <span style={{ color:'#fff', fontSize:13, fontWeight:700 }}>✓</span>}
            </button>

            <span style={{
              flex:1, fontSize:14, color:'var(--text-primary)',
              textDecoration: item.checked ? 'line-through' : 'none',
              color: item.checked ? 'var(--text-muted)' : 'var(--text-primary)',
            }}>
              {item.name}
            </span>

            <button
              className="btn btn-icon btn-sm"
              onClick={() => deleteItem(item.id)}
              style={{ color:'var(--accent-rose)' }}
              aria-label="Remove item"
            >
              <FiTrash2 size={12}/>
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
