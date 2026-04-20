// ─── Document Service (file uploads via Firebase Storage) ───────────────────
import {
  collection, doc, addDoc, deleteDoc,
  getDocs, orderBy, query, serverTimestamp,
} from 'firebase/firestore';
import {
  ref as storageRef,
  uploadBytesResumable,
  getDownloadURL,
  deleteObject,
} from 'firebase/storage';
import { db, storage } from './firebase';

const docsCol  = tripId => collection(db, 'trips', tripId, 'documents');
const dbDocRef = (tripId, docId) => doc(db, 'trips', tripId, 'documents', docId);

/**
 * Upload a file to Firebase Storage and save metadata to Firestore.
 * @param {string} userId
 * @param {string} tripId
 * @param {File}   file
 * @param {string} tag   - passport | ticket | booking | insurance | visa | other
 * @param {function} onProgress - callback(percent)
 * @returns {Promise<string>} Firestore document ID
 */
export async function uploadDocument(userId, tripId, file, tag, onProgress) {
  const path    = `documents/${userId}/${tripId}/${Date.now()}_${file.name}`;
  const fileRef = storageRef(storage, path);

  // Resumable upload with progress
  await new Promise((resolve, reject) => {
    const task = uploadBytesResumable(fileRef, file);
    task.on('state_changed',
      snap => onProgress?.(Math.round((snap.bytesTransferred / snap.totalBytes) * 100)),
      reject,
      resolve,
    );
  });

  const fileURL = await getDownloadURL(fileRef);

  const ref = await addDoc(docsCol(tripId), {
    fileName:    file.name,
    fileType:    file.type,
    fileSize:    file.size,
    fileURL,
    storagePath: path,
    tag,
    uploadedAt:  serverTimestamp(),
  });

  return ref.id;
}

/**
 * Get all documents for a trip.
 */
export async function getDocuments(tripId) {
  const q    = query(docsCol(tripId), orderBy('uploadedAt', 'desc'));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

/**
 * Delete a document from Storage and Firestore.
 */
export async function deleteDocument(tripId, docId, storagePath) {
  // Delete from Storage
  try {
    await deleteObject(storageRef(storage, storagePath));
  } catch (e) {
    // File might already be gone — continue with Firestore deletion
    console.warn('Storage delete skipped:', e.message);
  }
  // Delete Firestore record
  await deleteDoc(dbDocRef(tripId, docId));
}
