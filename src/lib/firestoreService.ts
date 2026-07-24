import { db } from './firebase';
import {
  collection,
  doc,
  setDoc,
  deleteDoc,
  onSnapshot,
  getDocs,
  writeBatch
} from 'firebase/firestore';
import {
  User,
  MaintenanceTask,
  EquipmentFailure,
  SupplierVisit,
  TowerAudit,
  EquipmentItem,
  GanttItem
} from '../types';

// Real-time listener helpers for Firestore
export function subscribeCollection<T extends { id: string }>(
  collectionName: string,
  onData: (data: T[]) => void,
  onError?: (err: Error) => void
) {
  const colRef = collection(db, collectionName);
  return onSnapshot(
    colRef,
    (snapshot) => {
      const items: T[] = [];
      snapshot.forEach((docSnap) => {
        items.push({ ...(docSnap.data() as T), id: docSnap.id });
      });
      onData(items);
    },
    (err) => {
      console.error(`Error subscribing to ${collectionName}:`, err);
      if (onError) onError(err);
    }
  );
}

// Save or update single document
export async function saveDocument<T extends { id: string }>(
  collectionName: string,
  item: T
): Promise<void> {
  try {
    const docRef = doc(db, collectionName, item.id);
    // Sanitize any undefined properties before sending to Firestore
    const cleanData = JSON.parse(JSON.stringify(item));
    await setDoc(docRef, cleanData, { merge: true });
  } catch (err) {
    console.error(`Error saving document to ${collectionName}:`, err);
    throw err;
  }
}

// Delete document
export async function deleteDocument(
  collectionName: string,
  id: string
): Promise<void> {
  try {
    const docRef = doc(db, collectionName, id);
    await deleteDoc(docRef);
  } catch (err) {
    console.error(`Error deleting document from ${collectionName}:`, err);
    throw err;
  }
}

// Bulk sync array to Firestore
export async function saveCollectionBatch<T extends { id: string }>(
  collectionName: string,
  items: T[]
): Promise<void> {
  try {
    const batch = writeBatch(db);
    items.forEach((item) => {
      const docRef = doc(db, collectionName, item.id);
      const cleanData = JSON.parse(JSON.stringify(item));
      batch.set(docRef, cleanData, { merge: true });
    });
    await batch.commit();
  } catch (err) {
    console.error(`Error saving batch to ${collectionName}:`, err);
    throw err;
  }
}

// Clear collection in Firestore
export async function clearCollection(collectionName: string): Promise<void> {
  try {
    const colRef = collection(db, collectionName);
    const snapshot = await getDocs(colRef);
    const batch = writeBatch(db);
    snapshot.forEach((docSnap) => {
      batch.delete(docSnap.ref);
    });
    await batch.commit();
  } catch (err) {
    console.error(`Error clearing collection ${collectionName}:`, err);
  }
}
