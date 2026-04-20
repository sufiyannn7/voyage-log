// ─── Budget / Expense Service ────────────────────────────────────────────────
import {
  collection, doc, addDoc, updateDoc, deleteDoc,
  getDocs, orderBy, query, serverTimestamp,
} from 'firebase/firestore';
import { db } from './firebase';

const expensesCol  = tripId => collection(db, 'trips', tripId, 'expenses');
const expenseDoc   = (tripId, expId) => doc(db, 'trips', tripId, 'expenses', expId);

/**
 * Get all expenses for a trip.
 */
export async function getExpenses(tripId) {
  const q    = query(expensesCol(tripId), orderBy('createdAt', 'desc'));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

/**
 * Add a new expense.
 */
export async function addExpense(tripId, data) {
  const ref = await addDoc(expensesCol(tripId), {
    ...data,
    createdAt: serverTimestamp(),
  });
  return ref.id;
}

/**
 * Update an expense.
 */
export async function updateExpense(tripId, expId, data) {
  await updateDoc(expenseDoc(tripId, expId), {
    ...data,
    updatedAt: serverTimestamp(),
  });
}

/**
 * Delete an expense.
 */
export async function deleteExpense(tripId, expId) {
  await deleteDoc(expenseDoc(tripId, expId));
}
