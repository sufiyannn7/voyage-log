// ─── TripForm — create & edit trip modal form ─────────────────────────────────
import { useState, useEffect } from 'react';
import { FiMapPin, FiCalendar, FiDollarSign } from 'react-icons/fi';
import Modal from '../common/Modal';
import { validateTripTitle, validateDates, validateAmount } from '../../utils/validators';
import { todayISO } from '../../utils/formatDate';
import { CURRENCIES, TRIP_STATUS } from '../../utils/constants';

/**
 * Props:
 *  isOpen   — boolean
 *  onClose  — callback
 *  onSubmit — async (data) => void
 *  initial  — trip object for edit mode (null = create mode)
 */
export default function TripForm({ isOpen, onClose, onSubmit, initial = null }) {
  const isEdit = !!initial;

  // Controlled form state
  const [title,       setTitle]       = useState('');
  const [destination, setDestination] = useState('');
  const [startDate,   setStartDate]   = useState('');
  const [endDate,     setEndDate]     = useState('');
  const [totalBudget, setTotalBudget] = useState('');
  const [currency,    setCurrency]    = useState('USD');
  const [status,      setStatus]      = useState(TRIP_STATUS.PLANNING);
  const [notes,       setNotes]       = useState('');
  const [loading,     setLoading]     = useState(false);
  const [errors,      setErrors]      = useState({});

  // Populate form when editing (lifting state / controlled components + useEffect)
  useEffect(() => {
    if (initial) {
      setTitle(initial.title || '');
      setDestination(initial.destination || '');
      setStartDate(initial.startDate || '');
      setEndDate(initial.endDate || '');
      setTotalBudget(initial.totalBudget?.toString() || '');
      setCurrency(initial.currency || 'USD');
      setStatus(initial.status || TRIP_STATUS.PLANNING);
      setNotes(initial.notes || '');
    } else {
      setTitle(''); setDestination(''); setStartDate(''); setEndDate('');
      setTotalBudget(''); setCurrency('USD'); setStatus(TRIP_STATUS.PLANNING); setNotes('');
    }
    setErrors({});
  }, [initial, isOpen]);

  const validate = () => {
    const e = {};
    const te = validateTripTitle(title);
    const de = validateDates(startDate, endDate);
    const be = totalBudget ? validateAmount(totalBudget) : null;
    if (te) e.title = te;
    if (de) e.dates = de;
    if (be) e.budget = be;
    return e;
  };

  const handleSubmit = async (ev) => {
    ev.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { 
      setErrors(errs); 
      setLoading(false); // Make sure to unset loading if validation fails while already loading
      return; 
    }
    
    setLoading(true);
    try {
      // Add a 10s timeout to prevent infinite hanging if Firestore is not created or network fails
      const timeoutPromise = new Promise((_, reject) => {
        setTimeout(() => reject(new Error('Network timeout. Please check your connection and ensure Firestore database is created.')), 10000);
      });
      
      await Promise.race([
        onSubmit({
          title: title.trim(),
          destination: destination.trim(),
          startDate, endDate,
          totalBudget: totalBudget ? parseFloat(totalBudget) : 0,
          currency, status, notes: notes.trim(),
        }),
        timeoutPromise
      ]);
      
      onClose();
    } catch (err) {
      setErrors({ submit: err.message });
    } finally {
      setLoading(false);
    }
  };

  const inputErr = (key) => errors[key]
    ? <p style={{ color:'var(--accent-rose)',fontSize:12,marginTop:4 }}>{errors[key]}</p>
    : null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEdit ? '✏️ Edit Trip' : '✈️ New Trip'}
      size="md"
    >
      <form onSubmit={handleSubmit} noValidate>
        {/* Trip Name */}
        <div style={{ marginBottom:16 }}>
          <label className="form-label" htmlFor="trip-title">Trip Name *</label>
          <input id="trip-title" type="text" className="form-input"
            placeholder="e.g. Paris Summer Adventure"
            value={title} onChange={e => setTitle(e.target.value)} />
          {inputErr('title')}
        </div>

        {/* Destination */}
        <div style={{ marginBottom:16 }}>
          <label className="form-label" htmlFor="trip-dest">
            <span style={{ display:'flex',alignItems:'center',gap:5 }}>
              <FiMapPin size={13}/> Destination
            </span>
          </label>
          <input id="trip-dest" type="text" className="form-input"
            placeholder="e.g. Paris, France"
            value={destination} onChange={e => setDestination(e.target.value)} />
        </div>

        {/* Dates */}
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12, marginBottom:4 }}>
          <div>
            <label className="form-label" htmlFor="trip-start">
              <span style={{ display:'flex',alignItems:'center',gap:5 }}>
                <FiCalendar size={13}/> Start Date *
              </span>
            </label>
            <input id="trip-start" type="date" className="form-input"
              value={startDate} min={todayISO()}
              onChange={e => setStartDate(e.target.value)} />
          </div>
          <div>
            <label className="form-label" htmlFor="trip-end">
              <span style={{ display:'flex',alignItems:'center',gap:5 }}>
                <FiCalendar size={13}/> End Date *
              </span>
            </label>
            <input id="trip-end" type="date" className="form-input"
              value={endDate} min={startDate || todayISO()}
              onChange={e => setEndDate(e.target.value)} />
          </div>
        </div>
        {inputErr('dates')}

        {/* Budget + Currency */}
        <div style={{ display:'grid', gridTemplateColumns:'2fr 1fr', gap:12, marginBottom:16, marginTop:16 }}>
          <div>
            <label className="form-label" htmlFor="trip-budget">
              <span style={{ display:'flex',alignItems:'center',gap:5 }}>
                <FiDollarSign size={13}/> Total Budget
              </span>
            </label>
            <input id="trip-budget" type="number" className="form-input"
              placeholder="e.g. 2500" min="0" step="0.01"
              value={totalBudget} onChange={e => setTotalBudget(e.target.value)} />
            {inputErr('budget')}
          </div>
          <div>
            <label className="form-label" htmlFor="trip-currency">Currency</label>
            <select id="trip-currency" className="form-select"
              value={currency} onChange={e => setCurrency(e.target.value)}>
              {CURRENCIES.map(c => (
                <option key={c.code} value={c.code}>{c.code} {c.symbol}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Status */}
        <div style={{ marginBottom:16 }}>
          <label className="form-label" htmlFor="trip-status">Status</label>
          <select id="trip-status" className="form-select"
            value={status} onChange={e => setStatus(e.target.value)}>
            {Object.entries(TRIP_STATUS).map(([k, v]) => (
              <option key={k} value={v}>{v.charAt(0).toUpperCase() + v.slice(1)}</option>
            ))}
          </select>
        </div>

        {/* Notes */}
        <div style={{ marginBottom:24 }}>
          <label className="form-label" htmlFor="trip-notes">Notes</label>
          <textarea id="trip-notes" className="form-input"
            placeholder="Any plans, ideas, or reminders…"
            rows={3} value={notes} onChange={e => setNotes(e.target.value)}
            style={{ resize:'vertical' }}
          />
        </div>

        {errors.submit && (
          <p style={{ color:'var(--accent-rose)',fontSize:13,marginBottom:12 }}>{errors.submit}</p>
        )}

        {/* Actions */}
        <div style={{ display:'flex', gap:10, justifyContent:'flex-end' }}>
          <button type="button" className="btn btn-secondary" onClick={onClose} disabled={loading}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary" disabled={loading} style={{ minWidth:120 }}>
            {loading ? 'Saving…' : isEdit ? 'Save Changes' : 'Create Trip ✈️'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
