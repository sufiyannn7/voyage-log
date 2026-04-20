// ─── DashboardPage ────────────────────────────────────────────────────────────
import { useState, useEffect, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiMap, FiDollarSign, FiFileText, FiGlobe, FiPlus } from 'react-icons/fi';
import toast from 'react-hot-toast';

import { useAuth } from '../context/AuthContext';
import { useTrip } from '../context/TripContext';

import TripCard  from '../components/trips/TripCard';
import TripForm  from '../components/trips/TripForm';
import ConfirmDialog from '../components/common/ConfirmDialog';
import EmptyState    from '../components/common/EmptyState';

import { TRAVEL_QUOTES }         from '../utils/constants';
import { getCountdown }          from '../utils/formatDate';
import { formatCurrencyShort }   from '../utils/formatCurrency';

// ── Stat Card ─────────────────────────────────────────────────────────────────
function StatCard({ icon, label, value, sub, gradient, id }) {
  return (
    <div id={id} className={`glass-card glass-${gradient} animate-slide-up`}
      style={{ padding:'20px 22px' }}>
      <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between' }}>
        <div>
          <p style={{ fontSize:12, color:'var(--text-muted)', fontWeight:500, marginBottom:6 }}>{label}</p>
          <p style={{ fontSize:28, fontWeight:800, color:'var(--text-primary)', lineHeight:1 }}>{value}</p>
          {sub && <p style={{ fontSize:12, color:'var(--text-secondary)', marginTop:6 }}>{sub}</p>}
        </div>
        <div style={{
          fontSize:22, width:44, height:44, borderRadius:10,
          display:'flex', alignItems:'center', justifyContent:'center',
          background: gradient === 'teal' ? 'rgba(20,184,166,0.15)' :
                      gradient === 'violet' ? 'rgba(139,92,246,0.15)' :
                      gradient === 'amber' ? 'rgba(245,158,11,0.15)' :
                      'rgba(16,185,129,0.15)',
        }}>
          {icon}
        </div>
      </div>
    </div>
  );
}

// ── Countdown Widget ──────────────────────────────────────────────────────────
function CountdownWidget({ trip }) {
  const [cd, setCd] = useState(() => getCountdown(trip?.startDate));

  useEffect(() => {
    if (!trip) return;
    const t = setInterval(() => setCd(getCountdown(trip.startDate)), 1000);
    return () => clearInterval(t);
  }, [trip]);

  if (!trip || !cd) return null;

  const Unit = ({ n, label }) => (
    <div style={{
      display:'flex', flexDirection:'column', alignItems:'center',
      background:'rgba(20,184,166,0.1)', border:'1px solid rgba(20,184,166,0.2)',
      borderRadius:10, padding:'12px 14px', minWidth:64,
    }}>
      <span style={{ fontSize:28, fontWeight:800, color:'var(--accent-teal)', lineHeight:1 }}>
        {String(n).padStart(2,'0')}
      </span>
      <span style={{ fontSize:10, color:'var(--text-muted)', fontWeight:600, letterSpacing:'0.06em', marginTop:4 }}>
        {label}
      </span>
    </div>
  );

  return (
    <div className="glass-card animate-pulse-glow" style={{ padding:'24px 28px', marginBottom:28 }}>
      <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:12 }}>
        <span style={{ fontSize:22 }}>✈️</span>
        <div>
          <p style={{ fontSize:12, color:'var(--text-muted)', fontWeight:500 }}>NEXT TRIP</p>
          <p style={{ fontSize:17, fontWeight:700, color:'var(--text-primary)' }}>{trip.title}</p>
        </div>
        <span style={{ marginLeft:'auto', fontSize:12, color:'var(--text-secondary)' }}>
          📍 {trip.destination}
        </span>
      </div>
      <div style={{ display:'flex', gap:10, flexWrap:'wrap' }}>
        <Unit n={cd.days}    label="DAYS" />
        <Unit n={cd.hours}   label="HRS"  />
        <Unit n={cd.minutes} label="MIN"  />
        <Unit n={cd.seconds} label="SEC"  />
      </div>
    </div>
  );
}

// ── Quote Widget ──────────────────────────────────────────────────────────────
function QuoteWidget() {
  const quote = useMemo(() => TRAVEL_QUOTES[Math.floor(Math.random() * TRAVEL_QUOTES.length)], []);
  return (
    <div className="glass-card glass-violet" style={{ padding:'18px 22px' }}>
      <p style={{ fontSize:13, color:'var(--text-muted)', fontWeight:500, marginBottom:8 }}>
        ✨ Daily Inspiration
      </p>
      <p style={{ fontSize:15, color:'var(--text-primary)', fontStyle:'italic', lineHeight:1.6, marginBottom:8 }}>
        "{quote.quote}"
      </p>
      <p style={{ fontSize:12, color:'var(--accent-violet)', fontWeight:600 }}>— {quote.author}</p>
    </div>
  );
}

// ── Main Dashboard ────────────────────────────────────────────────────────────
export default function DashboardPage() {
  const { user }    = useAuth();
  const { trips, nextTrip, totalBudgetAll, createTrip, deleteTrip } = useTrip();
  const navigate    = useNavigate();

  const [showForm,    setShowForm]    = useState(false);
  const [tripToDelete,setTripToDelete]= useState(null);
  const [deleting,    setDeleting]    = useState(false);

  const firstName = user?.displayName?.split(' ')[0] ?? 'Traveller';

  // Computed stats (useMemo)
  const countriesCount = useMemo(() => {
    const set = new Set(trips.map(t => t.destination?.split(',').pop()?.trim()).filter(Boolean));
    return set.size;
  }, [trips]);

  const totalDocs = useMemo(() =>
    trips.reduce((s, t) => s + (t.documentsCount ?? 0), 0),
    [trips]
  );

  // Upcoming trips (first 3)
  const upcomingTrips = useMemo(() =>
    trips.filter(t => t.status === 'upcoming' || t.status === 'planning').slice(0, 3),
    [trips]
  );

  // New trip handler
  const handleCreate = useCallback(async (data) => {
    await createTrip(data);
    toast.success('Trip created! 🎉');
  }, [createTrip]);

  const handleDelete = useCallback(async () => {
    if (!tripToDelete) return;
    setDeleting(true);
    try {
      await deleteTrip(tripToDelete.id);
      toast.success('Trip deleted');
    } catch { toast.error('Failed to delete'); }
    finally { setDeleting(false); setTripToDelete(null); }
  }, [tripToDelete, deleteTrip]);

  return (
    <div className="animate-fade-in">
      {/* ── Greeting ─────────────────────────────────────────────────────── */}
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:28, flexWrap:'wrap', gap:12 }}>
        <div>
          <h1 style={{ fontSize:26, fontWeight:800, color:'var(--text-primary)', marginBottom:4 }}>
            👋 Welcome back, {firstName}!
          </h1>
          <p style={{ color:'var(--text-secondary)', fontSize:14 }}>
            Here's your travel overview
          </p>
        </div>
        <button
          id="dashboard-new-trip-btn"
          className="btn btn-primary"
          onClick={() => setShowForm(true)}
        >
          <FiPlus size={16}/> New Trip
        </button>
      </div>

      {/* ── Countdown ─────────────────────────────────────────────────────── */}
      {nextTrip && <CountdownWidget trip={nextTrip} />}

      {/* ── Stat Cards ────────────────────────────────────────────────────── */}
      <div style={{
        display:'grid',
        gridTemplateColumns:'repeat(auto-fit, minmax(200px, 1fr))',
        gap:16, marginBottom:32,
      }}
      className="stagger"
      >
        <StatCard id="stat-trips"     icon="✈️" label="Total Trips"    value={trips.length}        sub={`${upcomingTrips.length} upcoming`} gradient="teal"    />
        <StatCard id="stat-budget"    icon="💰" label="Total Budget"   value={formatCurrencyShort(totalBudgetAll)} sub="across all trips"        gradient="violet"  />
        <StatCard id="stat-countries" icon="🌍" label="Destinations"   value={countriesCount}       sub="countries planned"                   gradient="amber"   />
        <StatCard id="stat-docs"      icon="📄" label="Documents"      value={totalDocs || '—'}     sub="uploaded files"                      gradient="emerald" />
      </div>

      {/* ── Bottom Row: Upcoming Trips + Quote ────────────────────────────── */}
      <div style={{ display:'grid', gridTemplateColumns:'1fr 320px', gap:24, alignItems:'start' }}>
        {/* Upcoming trips */}
        <div>
          <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:16 }}>
            <h2 style={{ fontSize:17, fontWeight:700, color:'var(--text-primary)' }}>
              🗺️ My Trips
            </h2>
            {trips.length > 0 && (
              <button className="btn btn-ghost btn-sm" onClick={() => navigate('/trips')}>
                View all →
              </button>
            )}
          </div>

          {trips.length === 0 ? (
            <EmptyState
              icon="✈️"
              title="No trips yet"
              description="Start planning your first adventure! Click 'New Trip' to begin."
              action={
                <button className="btn btn-primary" onClick={() => setShowForm(true)}>
                  <FiPlus size={15}/> Create First Trip
                </button>
              }
            />
          ) : (
            <div style={{
              display:'grid',
              gridTemplateColumns:'repeat(auto-fill, minmax(240px, 1fr))',
              gap:16,
            }}
            className="stagger"
            >
              {trips.slice(0, 6).map(trip => (
                <TripCard
                  key={trip.id}
                  trip={trip}
                  onEdit={() => navigate(`/trips/${trip.id}`)}
                  onDelete={t => setTripToDelete(t)}
                />
              ))}
            </div>
          )}
        </div>

        {/* Quote widget */}
        <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
          <QuoteWidget />
          <div className="glass-card glass-teal" style={{ padding:'18px 22px' }}>
            <p style={{ fontSize:13, color:'var(--text-muted)', fontWeight:500, marginBottom:12 }}>⚡ Quick Actions</p>
            <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
              <button className="btn btn-secondary btn-sm" onClick={() => setShowForm(true)} style={{ justifyContent:'flex-start' }}>
                ✈️ &nbsp;New Trip
              </button>
              <button className="btn btn-ghost btn-sm" onClick={() => navigate('/trips')} style={{ justifyContent:'flex-start' }}>
                🗺️ &nbsp;Browse Trips
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ── Modals ───────────────────────────────────────────────────────── */}
      <TripForm
        isOpen={showForm}
        onClose={() => setShowForm(false)}
        onSubmit={handleCreate}
      />
      <ConfirmDialog
        isOpen={!!tripToDelete}
        onClose={() => setTripToDelete(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete Trip?"
        message={`"${tripToDelete?.title}" and all its data will be permanently deleted.`}
      />
    </div>
  );
}
