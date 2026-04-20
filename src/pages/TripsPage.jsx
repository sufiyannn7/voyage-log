// ─── TripsPage — full trips list with search, filter, CRUD ───────────────────
import { useState, useMemo, useCallback } from 'react';
import { useNavigate }  from 'react-router-dom';
import { FiPlus, FiSearch, FiFilter } from 'react-icons/fi';
import toast from 'react-hot-toast';

import { useTrip }       from '../context/TripContext';
import TripCard          from '../components/trips/TripCard';
import TripForm          from '../components/trips/TripForm';
import ConfirmDialog     from '../components/common/ConfirmDialog';
import EmptyState        from '../components/common/EmptyState';
import LoadingSpinner    from '../components/common/LoadingSpinner';
import { useDebounce }   from '../hooks/useDebounce';
import { TRIP_STATUS_LABELS } from '../utils/constants';

const STATUS_OPTIONS = ['all', ...Object.keys(TRIP_STATUS_LABELS)];

export default function TripsPage() {
  const { trips, loading, createTrip, updateTrip, deleteTrip } = useTrip();
  const navigate = useNavigate();

  const [search,      setSearch]      = useState('');
  const [statusFilter,setStatusFilter]= useState('all');
  const [showForm,    setShowForm]    = useState(false);
  const [editTrip,    setEditTrip]    = useState(null);
  const [deleteTrip_,  setDeleteTrip_]  = useState(null);
  const [deleting,    setDeleting]    = useState(false);

  // Debounce search input
  const debouncedSearch = useDebounce(search, 300);

  // Filtered + searched trips (useMemo)
  const filtered = useMemo(() => {
    let result = trips;
    if (statusFilter !== 'all') {
      result = result.filter(t => t.status === statusFilter);
    }
    if (debouncedSearch.trim()) {
      const q = debouncedSearch.toLowerCase();
      result = result.filter(t =>
        t.title?.toLowerCase().includes(q) ||
        t.destination?.toLowerCase().includes(q)
      );
    }
    return result;
  }, [trips, statusFilter, debouncedSearch]);

  const handleCreate = useCallback(async (data) => {
    await createTrip(data);
    toast.success('Trip created! ✈️');
    setShowForm(false);
  }, [createTrip]);

  const handleEdit = useCallback(async (data) => {
    await updateTrip(editTrip.id, data);
    toast.success('Trip updated!');
    setEditTrip(null);
  }, [updateTrip, editTrip]);

  const handleDelete = useCallback(async () => {
    if (!deleteTrip_) return;
    setDeleting(true);
    try {
      await deleteTrip(deleteTrip_.id);
      toast.success('Trip deleted');
    } catch { toast.error('Delete failed'); }
    finally { setDeleting(false); setDeleteTrip_(null); }
  }, [deleteTrip_, deleteTrip]);

  if (loading) {
    return (
      <div style={{ display:'flex', justifyContent:'center', paddingTop:80 }}>
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="animate-fade-in">
      {/* ── Header ──────────────────────────────────────────────────────── */}
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:24, flexWrap:'wrap', gap:12 }}>
        <h1 style={{ fontSize:24, fontWeight:800, color:'var(--text-primary)' }}>🗺️ My Trips</h1>
        <button id="trips-new-btn" className="btn btn-primary" onClick={() => setShowForm(true)}>
          <FiPlus size={16}/> New Trip
        </button>
      </div>

      {/* ── Search + Filter ──────────────────────────────────────────────── */}
      <div style={{ display:'flex', gap:12, marginBottom:24, flexWrap:'wrap' }}>
        {/* Search */}
        <div style={{ position:'relative', flex:1, minWidth:200 }}>
          <FiSearch size={15} style={{ position:'absolute',left:12,top:'50%',transform:'translateY(-50%)',color:'var(--text-muted)' }}/>
          <input
            id="trips-search"
            type="text"
            className="form-input"
            placeholder="Search trips, destinations…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{ paddingLeft:38 }}
          />
        </div>

        {/* Status filter */}
        <div style={{ display:'flex', alignItems:'center', gap:8, flexWrap:'wrap' }}>
          <FiFilter size={14} style={{ color:'var(--text-muted)' }}/>
          {STATUS_OPTIONS.map(s => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className="badge"
              style={{
                cursor:'pointer', border:'none',
                background: statusFilter === s ? 'rgba(20,184,166,0.25)' : 'rgba(255,255,255,0.06)',
                color: statusFilter === s ? 'var(--accent-teal)' : 'var(--text-secondary)',
                padding:'5px 12px', fontSize:12, fontWeight:600,
                transition:'all 0.2s',
              }}
            >
              {s === 'all' ? 'All' : TRIP_STATUS_LABELS[s]}
            </button>
          ))}
        </div>
      </div>

      {/* ── Count ────────────────────────────────────────────────────────── */}
      <p style={{ color:'var(--text-muted)', fontSize:13, marginBottom:20 }}>
        {filtered.length} {filtered.length === 1 ? 'trip' : 'trips'} found
      </p>

      {/* ── Grid ─────────────────────────────────────────────────────────── */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={trips.length === 0 ? '✈️' : '🔍'}
          title={trips.length === 0 ? 'No trips yet' : 'No trips match your search'}
          description={trips.length === 0
            ? "Create your first trip and start planning your adventure!"
            : "Try adjusting your search or filters."}
          action={trips.length === 0 && (
            <button className="btn btn-primary" onClick={() => setShowForm(true)}>
              <FiPlus size={15}/> Create First Trip
            </button>
          )}
        />
      ) : (
        <div style={{
          display:'grid',
          gridTemplateColumns:'repeat(auto-fill, minmax(260px, 1fr))',
          gap:20,
        }}
        className="stagger"
        >
          {filtered.map(trip => (
            <TripCard
              key={trip.id}
              trip={trip}
              onEdit={t => setEditTrip(t)}
              onDelete={t => setDeleteTrip_(t)}
            />
          ))}
        </div>
      )}

      {/* ── Modals ───────────────────────────────────────────────────────── */}
      <TripForm
        isOpen={showForm}
        onClose={() => setShowForm(false)}
        onSubmit={handleCreate}
      />
      <TripForm
        isOpen={!!editTrip}
        onClose={() => setEditTrip(null)}
        onSubmit={handleEdit}
        initial={editTrip}
      />
      <ConfirmDialog
        isOpen={!!deleteTrip_}
        onClose={() => setDeleteTrip_(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete Trip?"
        message={`"${deleteTrip_?.title}" and all its itinerary, budget, and documents will be permanently deleted.`}
      />
    </div>
  );
}
