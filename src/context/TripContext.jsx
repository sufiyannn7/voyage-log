// ─── TripContext — global state for trips, itinerary, budget, documents ───────
import {
  createContext, useContext, useState, useEffect,
  useCallback, useMemo,
} from 'react';
import { useAuth } from './AuthContext';
import * as tripSvc  from '../services/tripService';
import * as itnSvc   from '../services/itineraryService';
import * as budSvc   from '../services/budgetService';
import * as docSvc   from '../services/documentService';
import { computeTripStatus } from '../utils/formatDate';
import { totalExpenses }     from '../utils/formatCurrency';

const TripContext = createContext(null);

export function TripProvider({ children }) {
  const { user } = useAuth();

  // ── Core State ─────────────────────────────────────────────────────────────
  const [trips,       setTrips]       = useState([]);
  const [itinerary,   setItinerary]   = useState([]);   // days for selectedTrip
  const [expenses,    setExpenses]    = useState([]);   // expenses for selectedTrip
  const [documents,   setDocuments]   = useState([]);   // docs for selectedTrip
  const [selectedTrip,setSelectedTrip]= useState(null);
  const [loading,     setLoading]     = useState(false);
  const [error,       setError]       = useState(null);

  // ── Load all trips when user changes ────────────────────────────────────────
  useEffect(() => {
    if (!user) { setTrips([]); return; }
    setLoading(true);
    tripSvc.getTrips(user.uid).then(data => {
      // Enrich with computed status
      const enriched = data.map(t => ({
        ...t,
        status: computeTripStatus(t.startDate, t.endDate, t.status),
      }));
      setTrips(enriched);
    }).catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, [user]);

  // ── Load sub-collections when selectedTrip changes ───────────────────────
  useEffect(() => {
    if (!selectedTrip) {
      setItinerary([]); setExpenses([]); setDocuments([]);
      return;
    }
    const id = selectedTrip.id;
    Promise.all([
      itnSvc.getItinerary(id),
      budSvc.getExpenses(id),
      docSvc.getDocuments(id),
    ]).then(([itn, exp, docs]) => {
      setItinerary(itn);
      setExpenses(exp);
      setDocuments(docs);
    }).catch(e => setError(e.message));
  }, [selectedTrip]);

  // ── Computed / Memoized Values ─────────────────────────────────────────────
  const totalBudgetAll = useMemo(
    () => trips.reduce((s, t) => s + (t.totalBudget || 0), 0),
    [trips]
  );

  const nextTrip = useMemo(() => {
    const upcoming = trips
      .filter(t => t.status === 'upcoming' || t.status === 'ongoing')
      .sort((a, b) => new Date(a.startDate) - new Date(b.startDate));
    return upcoming[0] ?? null;
  }, [trips]);

  const currentTripSpent = useMemo(
    () => totalExpenses(expenses),
    [expenses]
  );

  // ── Trip CRUD ──────────────────────────────────────────────────────────────
  const createTrip = useCallback(async (data) => {
    const id = await tripSvc.createTrip(user.uid, data);
    const newTrip = {
      ...data, id, userId: user.uid,
      status: computeTripStatus(data.startDate, data.endDate, data.status),
    };
    setTrips(prev => [newTrip, ...prev]);
    return id;
  }, [user]);

  const updateTrip = useCallback(async (tripId, data) => {
    await tripSvc.updateTrip(tripId, data);
    setTrips(prev => prev.map(t =>
      t.id === tripId
        ? { ...t, ...data, status: computeTripStatus(data.startDate ?? t.startDate, data.endDate ?? t.endDate) }
        : t
    ));
    setSelectedTrip(prev => prev?.id === tripId ? { ...prev, ...data } : prev);
  }, []);

  const deleteTrip = useCallback(async (tripId) => {
    await tripSvc.deleteTrip(tripId);
    setTrips(prev => prev.filter(t => t.id !== tripId));
    if (selectedTrip?.id === tripId) setSelectedTrip(null);
  }, [selectedTrip]);

  // ── Itinerary CRUD ─────────────────────────────────────────────────────────
  const addDay = useCallback(async (tripId, dayData) => {
    const id = await itnSvc.addDay(tripId, dayData);
    const newDay = { id, ...dayData, activities: [] };
    setItinerary(prev => [...prev, newDay].sort((a, b) => a.dayNumber - b.dayNumber));
    return id;
  }, []);

  const addActivity = useCallback(async (tripId, dayId, actData) => {
    const newAct = await itnSvc.addActivity(tripId, dayId, actData);
    setItinerary(prev => prev.map(day =>
      day.id === dayId
        ? { ...day, activities: [...(day.activities || []), newAct].sort((a,b) => (a.time||'').localeCompare(b.time||'')) }
        : day
    ));
    return newAct;
  }, []);

  const updateActivity = useCallback(async (tripId, dayId, actId, changes) => {
    await itnSvc.updateActivity(tripId, dayId, actId, changes);
    setItinerary(prev => prev.map(day =>
      day.id === dayId
        ? { ...day, activities: day.activities.map(a => a.id === actId ? { ...a, ...changes } : a) }
        : day
    ));
  }, []);

  const deleteActivity = useCallback(async (tripId, dayId, actId) => {
    await itnSvc.deleteActivity(tripId, dayId, actId);
    setItinerary(prev => prev.map(day =>
      day.id === dayId
        ? { ...day, activities: day.activities.filter(a => a.id !== actId) }
        : day
    ));
  }, []);

  const deleteDay = useCallback(async (tripId, dayId) => {
    await itnSvc.deleteDay(tripId, dayId);
    setItinerary(prev => prev.filter(d => d.id !== dayId));
  }, []);

  // ── Expense CRUD ───────────────────────────────────────────────────────────
  const addExpense = useCallback(async (tripId, data) => {
    const id = await budSvc.addExpense(tripId, data);
    setExpenses(prev => [{ id, ...data }, ...prev]);
    return id;
  }, []);

  const updateExpense = useCallback(async (tripId, expId, data) => {
    await budSvc.updateExpense(tripId, expId, data);
    setExpenses(prev => prev.map(e => e.id === expId ? { ...e, ...data } : e));
  }, []);

  const deleteExpense = useCallback(async (tripId, expId) => {
    await budSvc.deleteExpense(tripId, expId);
    setExpenses(prev => prev.filter(e => e.id !== expId));
  }, []);

  // ── Document CRUD ──────────────────────────────────────────────────────────
  const uploadDocument = useCallback(async (tripId, file, tag, onProgress) => {
    const id = await docSvc.uploadDocument(user.uid, tripId, file, tag, onProgress);
    // Refresh docs list
    const docs = await docSvc.getDocuments(tripId);
    setDocuments(docs);
    return id;
  }, [user]);

  const deleteDocument = useCallback(async (tripId, docId, storagePath) => {
    await docSvc.deleteDocument(tripId, docId, storagePath);
    setDocuments(prev => prev.filter(d => d.id !== docId));
  }, []);

  const refreshTripData = useCallback(async (tripId) => {
    const [itn, exp, docs] = await Promise.all([
      itnSvc.getItinerary(tripId),
      budSvc.getExpenses(tripId),
      docSvc.getDocuments(tripId),
    ]);
    setItinerary(itn); setExpenses(exp); setDocuments(docs);
  }, []);

  const value = {
    // State
    trips, itinerary, expenses, documents,
    selectedTrip, setSelectedTrip,
    loading, error,
    // Computed
    totalBudgetAll, nextTrip, currentTripSpent,
    // Trip actions
    createTrip, updateTrip, deleteTrip,
    // Itinerary actions
    addDay, addActivity, updateActivity, deleteActivity, deleteDay,
    // Budget actions
    addExpense, updateExpense, deleteExpense,
    // Document actions
    uploadDocument, deleteDocument,
    // Refresh
    refreshTripData,
  };

  return <TripContext.Provider value={value}>{children}</TripContext.Provider>;
}

export function useTrip() {
  const ctx = useContext(TripContext);
  if (!ctx) throw new Error('useTrip must be used within TripProvider');
  return ctx;
}
