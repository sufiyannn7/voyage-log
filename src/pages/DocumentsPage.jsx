// DocumentsPage — standalone full documents page for a trip (/trips/:tripId/documents)
import { useParams } from 'react-router-dom';
import { useTrip }   from '../context/TripContext';
import DocumentsTab  from '../components/documents/DocumentsTab';

export default function DocumentsPage() {
  const { tripId } = useParams();
  const { trips }  = useTrip();
  const trip       = trips.find(t => t.id === tripId);
  return (
    <div className="animate-fade-in">
      <h1 style={{ fontSize:22, fontWeight:800, color:'var(--text-primary)', marginBottom:24 }}>
        📄 Documents — {trip?.title ?? 'Trip'}
      </h1>
      <DocumentsTab tripId={tripId} />
    </div>
  );
}
