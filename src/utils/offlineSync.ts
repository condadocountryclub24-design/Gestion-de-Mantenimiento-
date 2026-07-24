export interface PendingOfflineAction {
  id: string;
  type: 'CREATE_FAILURE' | 'COMPLETE_TASK' | 'ADD_TASK' | 'ADD_SUPPLIER_VISIT' | 'UPDATE_FAILURE';
  payload: any;
  timestamp: string;
  description: string;
  lastError?: string;
  attempts?: number;
}

const STORAGE_KEY = 'mpro_offline_queue';

export function getOfflineQueue(): PendingOfflineAction[] {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch (err) {
    console.error('Error reading offline queue:', err);
    return [];
  }
}

export function saveOfflineQueue(queue: PendingOfflineAction[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(queue));
  } catch (err) {
    console.error('Error saving offline queue:', err);
  }
}

export function enqueueOfflineAction(action: Omit<PendingOfflineAction, 'id' | 'timestamp'>): PendingOfflineAction {
  const newAction: PendingOfflineAction = {
    ...action,
    id: `offline_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    timestamp: new Date().toISOString()
  };

  const queue = getOfflineQueue();
  queue.push(newAction);
  saveOfflineQueue(queue);

  return newAction;
}

export function removeOfflineAction(actionId: string): void {
  const queue = getOfflineQueue().filter((item) => item.id !== actionId);
  saveOfflineQueue(queue);
}

export function updateOfflineAction(updatedAction: PendingOfflineAction): void {
  const queue = getOfflineQueue().map((item) => (item.id === updatedAction.id ? updatedAction : item));
  saveOfflineQueue(queue);
}

export function clearOfflineQueue(): void {
  localStorage.removeItem(STORAGE_KEY);
}
