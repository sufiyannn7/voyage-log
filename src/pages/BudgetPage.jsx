// BudgetPage — standalone full budget page for a trip (accessible via /trips/:tripId/budget)
import { useParams } from 'react-router-dom';
import { useTrip }   from '../context/TripContext';
import BudgetTab     from '../components/budget/BudgetTab';

export default function BudgetPage() {
  const { tripId } = useParams();
  const { trips }  = useTrip();
  const trip       = trips.find(t => t.id === tripId);
  return (
    <div className="animate-fade-in">
      <h1 style={{ fontSize:22, fontWeight:800, color:'var(--text-primary)', marginBottom:24 }}>
        💰 Budget — {trip?.title ?? 'Trip'}
      </h1>
      <BudgetTab tripId={tripId} trip={trip} />
    </div>
  );
}
