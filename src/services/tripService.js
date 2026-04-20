// ─── Trip Service (Firestore CRUD) ───────────────────────────────────────────
import {
  collection, doc, addDoc, updateDoc, deleteDoc,
  getDocs, query, where, orderBy, serverTimestamp,
} from 'firebase/firestore';
import { db } from './firebase';

const TRIPS = 'trips';

/**
 * Fetch all trips for a user.
 */
export async function getTrips(userId) {
  // Query only by userId to avoid requiring a composite index in Firestore
  const q = query(
    collection(db, TRIPS),
    where('userId', '==', userId)
  );
  const snap = await getDocs(q);
  const trips = snap.docs.map(d => ({ id: d.id, ...d.data() }));
  
  // Sort by createdAt descending in JavaScript
  return trips.sort((a, b) => {
    const timeA = a.createdAt?.toMillis ? a.createdAt.toMillis() : 0;
    const timeB = b.createdAt?.toMillis ? b.createdAt.toMillis() : 0;
    return timeB - timeA;
  });
}

/**
 * Create a new trip.
 */
export async function createTrip(userId, data) {
  const ref = await addDoc(collection(db, TRIPS), {
    ...data,
    userId,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return ref.id;
}

/**
 * Update an existing trip.
 */
export async function updateTrip(tripId, data) {
  const ref = doc(db, TRIPS, tripId);
  await updateDoc(ref, { ...data, updatedAt: serverTimestamp() });
}

/**
 * Delete a trip (documents sub-collections are NOT auto-deleted in client SDK).
 */
export async function deleteTrip(tripId) {
  await deleteDoc(doc(db, TRIPS, tripId));
}
