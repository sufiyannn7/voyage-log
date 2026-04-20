import { useState, useCallback } from 'react';
import { useTrip } from '../context/TripContext';

/**
 * useDocuments — wraps document upload/delete with local loading & progress state.
 */
export function useDocuments(tripId) {
  const { documents, uploadDocument, deleteDocument } = useTrip();
  const [uploading, setUploading]   = useState(false);
  const [progress,  setProgress]    = useState(0);
  const [uploadError, setUploadError] = useState(null);

  const handleUpload = useCallback(async (file, tag) => {
    if (!tripId) return;
    setUploading(true);
    setProgress(0);
    setUploadError(null);
    try {
      await uploadDocument(tripId, file, tag, pct => setProgress(pct));
    } catch (e) {
      setUploadError(e.message);
      throw e;
    } finally {
      setUploading(false);
      setProgress(0);
    }
  }, [tripId, uploadDocument]);

  const handleDelete = useCallback(async (docId, storagePath) => {
    if (!tripId) return;
    await deleteDocument(tripId, docId, storagePath);
  }, [tripId, deleteDocument]);

  return {
    documents,
    uploading,
    progress,
    uploadError,
    uploadDocument: handleUpload,
    deleteDocument: handleDelete,
  };
}
