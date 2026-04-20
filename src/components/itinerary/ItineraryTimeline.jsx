// ─── ItineraryTimeline — vertical timeline of days + activities ───────────────
import { useState } from 'react';
import { FiPlus, FiTrash2, FiEdit, FiClock, FiMapPin, FiCheck } from 'react-icons/fi';
import ConfirmDialog from '../common/ConfirmDialog';
import EmptyState    from '../common/EmptyState';
import { ACTIVITY_CATEGORIES } from '../../utils/constants';
import toast from 'react-hot-toast';

// Activity category colors
const CAT_COLOR = {
  sightseeing: '#14b8a6',
  food:        '#f59e0b',
  transport:   '#8b5cf6',
  hotel:       '#10b981',
  shopping:    '#f43f5e',
  other:       '#0ea5e9',
};

function ActivityItem({ act, onEdit, onDelete, onToggle }) {
  const cat  = ACTIVITY_CATEGORIES.find(c => c.value === act.category) ?? ACTIVITY_CATEGORIES[5];
  const color = CAT_COLOR[act.category] ?? '#0ea5e9';

  return (
    <div style={{
      display:'flex', gap:12, padding:'12px 16px',
      borderRadius:10, marginBottom:8,
      background:'rgba(255,255,255,0.03)',
      border:'1px solid var(--border-glass)',
      opacity: act.completed ? 0.6 : 1,
      transition:'all 0.2s',
    }}>
      {/* Timeline dot */}
      <div style={{
        width:10, height:10, borderRadius:'50%', marginTop:5, flexShrink:0,
        background: color, boxShadow:`0 0 8px ${color}55`,
      }}/>

      {/* Content */}
      <div style={{ flex:1, minWidth:0 }}>
        <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:4, flexWrap:'wrap' }}>
          {act.time && (
            <span style={{ fontSize:12, color:'var(--text-muted)', display:'flex', alignItems:'center', gap:3 }}>
              <FiClock size={11}/> {act.time}
            </span>
          )}
          <span className="badge" style={{
            background:`${color}18`, color, fontSize:11, padding:'2px 8px',
          }}>
            {cat.emoji} {cat.label}
          </span>
        </div>
        <p style={{
          fontWeight:600, fontSize:14, color:'var(--text-primary)',
          marginBottom: act.location ? 3 : 0,
          textDecoration: act.completed ? 'line-through' : 'none',
        }}>
          {act.title}
        </p>
        {act.location && (
          <p style={{ fontSize:12, color:'var(--text-muted)', display:'flex', alignItems:'center', gap:4 }}>
            <FiMapPin size={11}/> {act.location}
          </p>
        )}
        {act.notes && (
          <p style={{ fontSize:12, color:'var(--text-secondary)', marginTop:4, fontStyle:'italic' }}>
            "{act.notes}"
          </p>
        )}
      </div>

      {/* Actions */}
      <div style={{ display:'flex', gap:6, alignItems:'flex-start', flexShrink:0 }}>
        <button className="btn btn-icon btn-sm" onClick={() => onToggle(!act.completed)}
          aria-label={act.completed ? 'Mark incomplete' : 'Mark complete'}
          style={{ color: act.completed ? 'var(--accent-emerald)' : 'var(--text-muted)' }}>
          <FiCheck size={13}/>
        </button>
        <button className="btn btn-icon btn-sm" onClick={onEdit} aria-label="Edit">
          <FiEdit size={13}/>
        </button>
        <button className="btn btn-icon btn-sm" onClick={onDelete} aria-label="Delete"
          style={{ color:'var(--accent-rose)' }}>
          <FiTrash2 size={13}/>
        </button>
      </div>
    </div>
  );
}

export default function ItineraryTimeline({
  days, tripId,
  onAddActivity, onEditActivity, onDeleteActivity, onDeleteDay, onToggleActivity
}) {
  const [delAct, setDelAct]   = useState(null); // { dayId, act }
  const [delDay, setDelDay]   = useState(null); // dayId
  const [deleting, setDel]    = useState(false);

  const handleDelAct = async () => {
    setDel(true);
    try {
      await onDeleteActivity(tripId, delAct.dayId, delAct.act.id);
      toast.success('Activity removed');
    } catch { toast.error('Failed'); }
    finally { setDel(false); setDelAct(null); }
  };

  const handleDelDay = async () => {
    setDel(true);
    try {
      await onDeleteDay(tripId, delDay);
      toast.success('Day removed');
    } catch { toast.error('Failed'); }
    finally { setDel(false); setDelDay(null); }
  };

  if (days.length === 0) {
    return (
      <EmptyState icon="📅" title="No days added yet"
        description="Add a day to start planning your itinerary."
      />
    );
  }

  return (
    <div>
      {days.map((day) => (
        <div key={day.id} style={{ marginBottom:32 }}>
          {/* Day header */}
          <div style={{
            display:'flex', alignItems:'center', justifyContent:'space-between',
            marginBottom:14, paddingBottom:10,
            borderBottom:'1px solid var(--border-glass)',
          }}>
            <h3 style={{ fontSize:16, fontWeight:700, color:'var(--text-primary)' }}>
              📅 Day {day.dayNumber}
              <span style={{ color:'var(--text-muted)', fontWeight:400, fontSize:13, marginLeft:8 }}>{day.date}</span>
            </h3>
            <div style={{ display:'flex', gap:8 }}>
              <button className="btn btn-secondary btn-sm" onClick={() => onAddActivity(day.id)}>
                <FiPlus size={13}/> Add
              </button>
              <button className="btn btn-icon btn-sm" onClick={() => setDelDay(day.id)}
                style={{ color:'var(--accent-rose)' }} aria-label="Delete day">
                <FiTrash2 size={13}/>
              </button>
            </div>
          </div>

          {/* Activities */}
          {(!day.activities || day.activities.length === 0) ? (
            <p style={{ color:'var(--text-muted)', fontSize:13, paddingLeft:22 }}>
              No activities yet. Add one!
            </p>
          ) : (
            /* Key prop on each list item (lists & keys requirement) */
            day.activities.map(act => (
              <ActivityItem
                key={act.id}
                act={act}
                onEdit={() => onEditActivity(day.id, act)}
                onDelete={() => setDelAct({ dayId: day.id, act })}
                onToggle={(completed) => onToggleActivity(day.id, act.id, completed)}
              />
            ))
          )}
        </div>
      ))}

      <ConfirmDialog
        isOpen={!!delAct}
        onClose={() => setDelAct(null)}
        onConfirm={handleDelAct}
        loading={deleting}
        title="Remove Activity?"
        message={`"${delAct?.act?.title}" will be deleted.`}
        confirmText="Remove"
      />
      <ConfirmDialog
        isOpen={!!delDay}
        onClose={() => setDelDay(null)}
        onConfirm={handleDelDay}
        loading={deleting}
        title="Delete Day?"
        message="This day and all its activities will be permanently deleted."
      />
    </div>
  );
}
