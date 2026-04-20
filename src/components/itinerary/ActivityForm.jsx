// ─── ActivityForm — add/edit activity in an itinerary day ─────────────────────
import { useState, useEffect } from 'react';
import Modal from '../common/Modal';
import { ACTIVITY_CATEGORIES } from '../../utils/constants';

export default function ActivityForm({ isOpen, onClose, onSubmit, initial = null }) {
  const isEdit = !!initial;
  const [time,     setTime]     = useState('');
  const [title_,   setTitle]    = useState('');
  const [location, setLocation] = useState('');
  const [category, setCategory] = useState('sightseeing');
  const [notes,    setNotes]    = useState('');
  const [loading,  setLoading]  = useState(false);
  const [error,    setError]    = useState('');

  useEffect(() => {
    if (initial) {
      setTime(initial.time || ''); setTitle(initial.title || '');
      setLocation(initial.location || ''); setCategory(initial.category || 'sightseeing');
      setNotes(initial.notes || '');
    } else {
      setTime(''); setTitle(''); setLocation(''); setCategory('sightseeing'); setNotes('');
    }
    setError('');
  }, [initial, isOpen]);

  const handleSubmit = async (ev) => {
    ev.preventDefault();
    if (!title_.trim()) { setError('Activity title is required'); return; }
    setLoading(true);
    try {
      await onSubmit({ time, title: title_.trim(), location: location.trim(), category, notes: notes.trim() });
      onClose();
    } catch (e) { setError(e.message); }
    finally { setLoading(false); }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={isEdit ? '✏️ Edit Activity' : '➕ Add Activity'} size="sm">
      <form onSubmit={handleSubmit} noValidate>
        {/* Time */}
        <div style={{ marginBottom:14 }}>
          <label className="form-label" htmlFor="act-time">Time</label>
          <input id="act-time" type="time" className="form-input" value={time} onChange={e => setTime(e.target.value)} />
        </div>
        {/* Title */}
        <div style={{ marginBottom:14 }}>
          <label className="form-label" htmlFor="act-title">Activity Name *</label>
          <input id="act-title" type="text" className="form-input" placeholder="e.g. Visit Eiffel Tower"
            value={title_} onChange={e => setTitle(e.target.value)} autoFocus />
          {error && <p style={{ color:'var(--accent-rose)',fontSize:12,marginTop:4 }}>{error}</p>}
        </div>
        {/* Location */}
        <div style={{ marginBottom:14 }}>
          <label className="form-label" htmlFor="act-loc">Location</label>
          <input id="act-loc" type="text" className="form-input" placeholder="e.g. Champ de Mars, Paris"
            value={location} onChange={e => setLocation(e.target.value)} />
        </div>
        {/* Category */}
        <div style={{ marginBottom:14 }}>
          <label className="form-label" htmlFor="act-cat">Category</label>
          <select id="act-cat" className="form-select" value={category} onChange={e => setCategory(e.target.value)}>
            {ACTIVITY_CATEGORIES.map(c => (
              <option key={c.value} value={c.value}>{c.emoji} {c.label}</option>
            ))}
          </select>
        </div>
        {/* Notes */}
        <div style={{ marginBottom:22 }}>
          <label className="form-label" htmlFor="act-notes">Notes</label>
          <textarea id="act-notes" className="form-input" placeholder="Any reminders…" rows={2}
            value={notes} onChange={e => setNotes(e.target.value)} style={{ resize:'vertical' }} />
        </div>
        <div style={{ display:'flex', gap:10, justifyContent:'flex-end' }}>
          <button type="button" className="btn btn-secondary" onClick={onClose} disabled={loading}>Cancel</button>
          <button type="submit" className="btn btn-primary" disabled={loading} style={{ minWidth:100 }}>
            {loading ? 'Saving…' : isEdit ? 'Save' : 'Add Activity'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
