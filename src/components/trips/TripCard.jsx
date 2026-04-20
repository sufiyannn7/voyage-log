// ─── TripCard — single trip card in grid ─────────────────────────────────────
import { useNavigate } from 'react-router-dom';
import { FiCalendar, FiDollarSign, FiTrash2, FiEdit, FiMapPin } from 'react-icons/fi';
import { TRIP_STATUS_LABELS, TRIP_STATUS_COLORS } from '../../utils/constants';
import { formatDateRange, tripDuration }           from '../../utils/formatDate';
import { formatCurrencyShort, getBudgetPercentage, getBudgetColor } from '../../utils/formatCurrency';

/**
 * Props:
 *  trip      — trip object
 *  spent     — total spent (number) — optional, passed from parent
 *  onEdit    — (trip) => void
 *  onDelete  — (trip) => void
 */
export default function TripCard({ trip, spent = 0, onEdit, onDelete }) {
  const navigate = useNavigate();

  const pct   = getBudgetPercentage(spent, trip.totalBudget);
  const color = getBudgetColor(pct);
  const days  = tripDuration(trip.startDate, trip.endDate);

  // Array of beautiful default travel images
  const DEFAULT_IMAGES = [
    'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=800&q=80', // Explore/Map
    'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=800&q=80', // Lake/Boat
    'https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=800&q=80', // Mountains
    'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=80', // Beach
    'https://images.unsplash.com/photo-1499856871958-5b9627545d1a?w=800&q=80', // City/Paris
    'https://images.unsplash.com/photo-1488085061387-422e29b40080?w=800&q=80', // Plane window
  ];
  const charCode = trip.id ? trip.id.charCodeAt(0) + trip.id.charCodeAt(trip.id.length-1) : 0;
  const fallbackImg = DEFAULT_IMAGES[charCode % DEFAULT_IMAGES.length];

  const coverUrl = trip.coverImage?.startsWith('http') ? trip.coverImage : fallbackImg;

  const handleCardClick = () => navigate(`/trips/${trip.id}`);

  return (
    <div
      className="glass-card hoverable"
      style={{ overflow:'hidden', cursor:'pointer', padding:0 }}
      onClick={handleCardClick}
    >
      {/* Cover image */}
      <div style={{ position:'relative', height:160, overflow:'hidden' }}>
        <img
          src={coverUrl}
          alt={trip.destination || trip.title}
          style={{ width:'100%', height:'100%', objectFit:'cover', transition:'transform 0.4s ease' }}
          onMouseEnter={e => e.target.style.transform='scale(1.05)'}
          onMouseLeave={e => e.target.style.transform='scale(1)'}
          loading="lazy"
        />
        {/* Gradient overlay */}
        <div style={{
          position:'absolute', inset:0,
          background:'linear-gradient(180deg, transparent 40%, rgba(10,14,26,0.85) 100%)',
        }}/>
        {/* Status badge */}
        <span
          className={`badge ${TRIP_STATUS_COLORS[trip.status] ?? 'badge-muted'}`}
          style={{ position:'absolute', top:12, right:12 }}
        >
          {TRIP_STATUS_LABELS[trip.status] ?? trip.status}
        </span>
        {/* Action buttons */}
        <div
          style={{ position:'absolute', top:10, left:10, display:'flex', gap:6 }}
          onClick={e => e.stopPropagation()} // prevent card navigation
        >
          <button
            className="btn btn-icon btn-sm"
            onClick={() => onEdit?.(trip)}
            aria-label="Edit trip"
            style={{ background:'rgba(17,24,39,0.8)', backdropFilter:'blur(8px)' }}
          >
            <FiEdit size={13}/>
          </button>
          <button
            className="btn btn-icon btn-sm"
            onClick={() => onDelete?.(trip)}
            aria-label="Delete trip"
            style={{ background:'rgba(17,24,39,0.8)', backdropFilter:'blur(8px)', color:'var(--accent-rose)' }}
          >
            <FiTrash2 size={13}/>
          </button>
        </div>
      </div>

      {/* Card body */}
      <div style={{ padding:'14px 16px 16px' }}>
        {/* Destination */}
        <div style={{ display:'flex', alignItems:'center', gap:5, marginBottom:6 }}>
          <FiMapPin size={13} style={{ color:'var(--accent-teal)', flexShrink:0 }}/>
          <span style={{ fontSize:12, color:'var(--text-secondary)', fontWeight:500 }}
            className="truncate-2"
          >
            {trip.destination || 'Unknown destination'}
          </span>
        </div>

        {/* Title */}
        <h3 style={{ fontSize:16, fontWeight:700, color:'var(--text-primary)', marginBottom:10, lineHeight:1.3 }}
          className="truncate-2"
        >
          {trip.title}
        </h3>

        {/* Date + Duration */}
        <div style={{ display:'flex', alignItems:'center', gap:6, marginBottom:12, color:'var(--text-secondary)', fontSize:12 }}>
          <FiCalendar size={13}/>
          <span>{formatDateRange(trip.startDate, trip.endDate)}</span>
          {days > 0 && (
            <span style={{ marginLeft: 4, color:'var(--text-muted)' }}>· {days}d</span>
          )}
        </div>

        {/* Budget progress */}
        {trip.totalBudget > 0 && (
          <div>
            <div style={{ display:'flex', justifyContent:'space-between', marginBottom:5, fontSize:12 }}>
              <span style={{ color:'var(--text-muted)', display:'flex', alignItems:'center', gap:4 }}>
                <FiDollarSign size={12}/> Budget
              </span>
              <span style={{ color, fontWeight:600 }}>
                {formatCurrencyShort(spent, trip.currency)} / {formatCurrencyShort(trip.totalBudget, trip.currency)}
              </span>
            </div>
            <div className="progress-bar">
              <div
                className="progress-fill"
                style={{ width:`${pct}%`, background: color }}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
