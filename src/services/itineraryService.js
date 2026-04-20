// ─── Itinerary Service ────────────────────────────────────────────────────────
import {
  collection, doc, addDoc, updateDoc, deleteDoc,
  getDocs, orderBy, query, serverTimestamp,
} from 'firebase/firestore';
import { db } from './firebase';
import { v4 as uuidv4 } from 'uuid';

const itineraryCol = tripId => collection(db, 'trips', tripId, 'itinerary');
const dayDoc       = (tripId, dayId) => doc(db, 'trips', tripId, 'itinerary', dayId);

/**
 * Fetch all itinerary days (with their activities) for a trip, sorted by dayNumber.
 */
export async function getItinerary(tripId) {
  const q    = query(itineraryCol(tripId), orderBy('dayNumber', 'asc'));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

/**
 * Add a new day to the itinerary.
 */
export async function addDay(tripId, { date, dayNumber }) {
  const ref = await addDoc(itineraryCol(tripId), {
    date, dayNumber,
    activities: [],
    createdAt: serverTimestamp(),
  });
  return ref.id;
}

/**
 * Add an activity to a day.
 */
export async function addActivity(tripId, dayId, activityData) {
  const days = await getItinerary(tripId);
  const day  = days.find(d => d.id === dayId);
  if (!day) throw new Error('Day not found');

  const newActivity = { id: uuidv4(), ...activityData, completed: false };
  const updated     = [...(day.activities || []), newActivity];
  // Sort by time
  updated.sort((a, b) => (a.time || '').localeCompare(b.time || ''));

  await updateDoc(dayDoc(tripId, dayId), { activities: updated });
  return newActivity;
}

/**
 * Update an activity inside a day.
 */
export async function updateActivity(tripId, dayId, activityId, changes) {
  const days = await getItinerary(tripId);
  const day  = days.find(d => d.id === dayId);
  if (!day) throw new Error('Day not found');

  const updated = (day.activities || []).map(a =>
    a.id === activityId ? { ...a, ...changes } : a
  );
  await updateDoc(dayDoc(tripId, dayId), { activities: updated });
}

/**
 * Delete an activity from a day.
 */
export async function deleteActivity(tripId, dayId, activityId) {
  const days = await getItinerary(tripId);
  const day  = days.find(d => d.id === dayId);
  if (!day) throw new Error('Day not found');

  const updated = (day.activities || []).filter(a => a.id !== activityId);
  await updateDoc(dayDoc(tripId, dayId), { activities: updated });
}

/**
 * Delete an entire day.
 */
export async function deleteDay(tripId, dayId) {
  await deleteDoc(dayDoc(tripId, dayId));
}
