// ─── TripDetailPage — tabs: Itinerary / Budget / Documents / Packing ─────────
import { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { FiArrowLeft, FiEdit, FiTrash2, FiPlus, FiCalendar,
         FiDollarSign, FiFileText, FiCheckSquare } from 'react-icons/fi';
import toast from 'react-hot-toast';

import { useTrip }        from '../context/TripContext';
import LoadingSpinner     from '../components/common/LoadingSpinner';
import ConfirmDialog      from '../components/common/ConfirmDialog';
import TripForm           from '../components/trips/TripForm';
import ActivityForm       from '../components/itinerary/ActivityForm';
import ItineraryTimeline  from '../components/itinerary/ItineraryTimeline';
import BudgetTab          from '../components/budget/BudgetTab';
import DocumentsTab       from '../components/documents/DocumentsTab';
import PackingTab         from '../components/packing/PackingTab';

import { formatDateRange, tripDuration } from '../utils/formatDate';
import { formatCurrency, getBudgetPercentage, getBudgetColor } from '../utils/formatCurrency';
import { TRIP_STATUS_LABELS, TRIP_STATUS_COLORS } from '../utils/constants';

const TABS = [
  { id:'itinerary', label:'📅 Itinerary', icon: FiCalendar },
  { id:'budget',    label:'💰 Budget',    icon: FiDollarSign },
  { id:'documents', label:'📄 Documents', icon: FiFileText },
  { id:'packing',   label:'🎒 Packing',   icon: FiCheckSquare },
];

export default function TripDetailPage() {
  const { tripId }   = useParams();
  const navigate     = useNavigate();
  const {
    trips, itinerary, expenses,
    setSelectedTrip,
    updateTrip, deleteTrip,
    addDay, addActivity, updateActivity, deleteActivity, deleteDay,
  } = useTrip();

  const [activeTab,  setActiveTab]  = useState(() => {
    // Read initial hash from URL if present
    const hash = window.location.hash.replace('#', '');
    return TABS.some(t => t.id === hash) ? hash : 'itinerary';
  });
  const [showEdit,   setShowEdit]   = useState(false);
  const [showDelTrip,setShowDelTrip]= useState(false);
  const [deleting,   setDeleting]   = useState(false);

  // Activity modal state
  const [actModal, setActModal] = useState({ open:false, dayId:null, edit:null });

  // Find this trip from context
  const trip = trips.find(t => t.id === tripId);

  // Sync activeTab with URL hash
  useEffect(() => {
    const handleHash = () => {
      const hash = window.location.hash.replace('#', '');
      if (TABS.some(t => t.id === hash)) setActiveTab(hash);
    };
    window.addEventListener('hashchange', handleHash);
    return () => window.removeEventListener('hashchange', handleHash);
  }, []);

  // Update URL hash when tab changes
  const handleTabChange = (tabId) => {
    setActiveTab(tabId);
    window.location.hash = tabId;
  };

  // Tell TripContext which trip is selected → triggers sub-collection load
  useEffect(() => {
    if (trip) setSelectedTrip(trip);
    return () => {}; // don't clear on unmount so data stays cached
  }, [trip, setSelectedTrip]);

  if (!trip) {
    return (
      <div style={{ display:'flex', justifyContent:'center', paddingTop:80 }}>
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  const totalSpent = expenses.reduce((s,e) => s + (e.amount ?? 0), 0);
  const pct        = getBudgetPercentage(totalSpent, trip.totalBudget);
  const budColor   = getBudgetColor(pct);
  const days       = tripDuration(trip.startDate, trip.endDate);

  // Array of beautiful default travel images
  const DEFAULT_IMAGES = [
    'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=1200&q=80', // Explore/Map
    'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=1200&q=80', // Lake/Boat
    'https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=1200&q=80', // Mountains
    'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1200&q=80', // Beach
    'https://images.unsplash.com/photo-1499856871958-5b9627545d1a?w=1200&q=80', // City/Paris
    'https://images.unsplash.com/photo-1488085061387-422e29b40080?w=1200&q=80', // Plane window
  ];
  const charCode = trip.id ? trip.id.charCodeAt(0) + trip.id.charCodeAt(trip.id.length-1) : 0;
  const fallbackImg = DEFAULT_IMAGES[charCode % DEFAULT_IMAGES.length];

  const coverUrl = trip.coverImage?.startsWith('http') ? trip.coverImage : fallbackImg;

  const handleEditSave = async (data) => {
    await updateTrip(tripId, data);
    toast.success('Trip updated!');
    setShowEdit(false);
  };

  const handleDeleteTrip = async () => {
    setDeleting(true);
    try {
      await deleteTrip(tripId);
      toast.success('Trip deleted');
      navigate('/trips');
    } catch { toast.error('Delete failed'); }
    finally { setDeleting(false); }
  };

  // Add day handler
  const handleAddDay = useCallback(async () => {
    const dayNumber = itinerary.length + 1;
    // Calculate date for that day
    const start = new Date(trip.startDate);
    start.setDate(start.getDate() + dayNumber - 1);
    const date = start.toISOString().split('T')[0];
    await addDay(tripId, { dayNumber, date });
    toast.success(`Day ${dayNumber} added!`);
  }, [tripId, itinerary.length, trip.startDate, addDay]);

  return (
    <div className="animate-fade-in">
      {/* ── Back button ────────────────────────────────────────────────── */}
      <button className="btn btn-ghost btn-sm" onClick={() => navigate('/trips')} style={{ marginBottom:16 }}>
        <FiArrowLeft size={15}/> Back to Trips
      </button>

      {/* ── Hero Banner ────────────────────────────────────────────────── */}
      <div style={{
        position:'relative', height:220, borderRadius:16, overflow:'hidden',
        marginBottom:24,
        border:'1px solid var(--border-glass)',
      }}>
        <img src={coverUrl} alt={trip.destination}
          style={{ width:'100%', height:'100%', objectFit:'cover' }} loading="eager"/>
        <div style={{
          position:'absolute', inset:0,
          background:'linear-gradient(180deg, rgba(10,14,26,0.2) 0%, rgba(10,14,26,0.9) 100%)',
        }}/>
        {/* Content overlay */}
        <div style={{ position:'absolute', bottom:20, left:24, right:24  }}>
          <div style={{ display:'flex', alignItems:'flex-end', justifyContent:'space-between', flexWrap:'wrap', gap:12 }}>
            <div>
              <span className={`badge ${TRIP_STATUS_COLORS[trip.status] ?? 'badge-muted'}`} style={{ marginBottom:8 }}>
                {TRIP_STATUS_LABELS[trip.status]}
              </span>
              <h1 style={{ fontSize:26, fontWeight:800, color:'#fff', margin:'0 0 4px' }}>{trip.title}</h1>
              <p style={{ color:'rgba(255,255,255,0.75)', fontSize:14 }}>
                📍 {trip.destination} &nbsp;·&nbsp; {formatDateRange(trip.startDate, trip.endDate)} &nbsp;·&nbsp; {days} days
              </p>
              {trip.totalBudget > 0 && (
                <p style={{ color:'rgba(255,255,255,0.65)', fontSize:13, marginTop:4 }}>
                  💰 {formatCurrency(totalSpent, trip.currency)} spent of {formatCurrency(trip.totalBudget, trip.currency)}
                  <span style={{ marginLeft:6, color: budColor, fontWeight:600 }}>{pct}%</span>
                </p>
              )}
            </div>
            <div style={{ display:'flex', gap:8 }}>
              <button className="btn btn-secondary btn-sm" onClick={() => setShowEdit(true)}>
                <FiEdit size={13}/> Edit
              </button>
              <button className="btn btn-danger btn-sm" onClick={() => setShowDelTrip(true)}>
                <FiTrash2 size={13}/> Delete
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ── Tabs ─────────────────────────────────────────────────────────── */}
      <div style={{
        display:'flex', gap:4, borderBottom:'1px solid var(--border-glass)',
        marginBottom:28, overflowX:'auto',
      }}
      className="no-scrollbar"
      >
        {TABS.map(tab => (
          <button
            key={tab.id}
            id={`tab-${tab.id}`}
            onClick={() => handleTabChange(tab.id)}
            style={{
              padding:'10px 18px', border:'none', cursor:'pointer',
              background:'transparent', whiteSpace:'nowrap',
              fontSize:14, fontWeight: activeTab === tab.id ? 600 : 400,
              color: activeTab === tab.id ? 'var(--accent-teal)' : 'var(--text-secondary)',
              borderBottom: activeTab === tab.id ? '2px solid var(--accent-teal)' : '2px solid transparent',
              transition:'all 0.2s',
              marginBottom:-1,
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* ── Tab Content ──────────────────────────────────────────────────── */}
      <div>
        {/* Itinerary tab */}
        {activeTab === 'itinerary' && (
          <div>
            <div style={{ display:'flex', justifyContent:'flex-end', marginBottom:16, gap:10 }}>
              <button className="btn btn-primary btn-sm" onClick={handleAddDay}>
                <FiPlus size={14}/> Add Day
              </button>
            </div>
            <ItineraryTimeline
              days={itinerary}
              tripId={tripId}
              onAddActivity={(dayId) => setActModal({ open:true, dayId, edit:null })}
              onEditActivity={(dayId, act) => setActModal({ open:true, dayId, edit:act })}
              onDeleteActivity={deleteActivity}
              onDeleteDay={deleteDay}
              onToggleActivity={(dayId, actId, completed) =>
                updateActivity(tripId, dayId, actId, { completed })
              }
            />
          </div>
        )}

        {activeTab === 'budget' && (
          <BudgetTab tripId={tripId} trip={trip} />
        )}

        {activeTab === 'documents' && (
          <DocumentsTab tripId={tripId} />
        )}

        {activeTab === 'packing' && (
          <PackingTab tripId={tripId} />
        )}
      </div>

      {/* ── Activity Modal ────────────────────────────────────────────────── */}
      <ActivityForm
        isOpen={actModal.open}
        onClose={() => setActModal({ open:false, dayId:null, edit:null })}
        onSubmit={async (data) => {
          if (actModal.edit) {
            await updateActivity(tripId, actModal.dayId, actModal.edit.id, data);
            toast.success('Activity updated!');
          } else {
            await addActivity(tripId, actModal.dayId, data);
            toast.success('Activity added!');
          }
          setActModal({ open:false, dayId:null, edit:null });
        }}
        initial={actModal.edit}
      />

      {/* ── Edit Trip Modal ─────────────────────────────────────────────── */}
      <TripForm
        isOpen={showEdit}
        onClose={() => setShowEdit(false)}
        onSubmit={handleEditSave}
        initial={trip}
      />
      <ConfirmDialog
        isOpen={showDelTrip}
        onClose={() => setShowDelTrip(false)}
        onConfirm={handleDeleteTrip}
        loading={deleting}
        title="Delete Trip?"
        message={`"${trip.title}" and all its data will be permanently deleted.`}
      />
    </div>
  );
}
