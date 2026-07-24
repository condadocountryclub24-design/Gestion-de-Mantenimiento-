import React, { useState, useEffect } from 'react';
import {
  Wifi,
  WifiOff,
  RefreshCw,
  CheckCircle2,
  CloudOff,
  ArrowUpCircle,
  X,
  Trash2,
  AlertCircle,
  Clock,
  Layers,
  RotateCw,
  ShieldAlert,
  Calendar,
  CheckSquare,
  Wrench
} from 'lucide-react';
import {
  getOfflineQueue,
  saveOfflineQueue,
  removeOfflineAction,
  updateOfflineAction,
  clearOfflineQueue,
  PendingOfflineAction
} from '../utils/offlineSync';

interface OfflineSyncBadgeProps {
  onSyncAction: (action: PendingOfflineAction) => boolean | Promise<boolean>;
}

export const OfflineSyncBadge: React.FC<OfflineSyncBadgeProps> = ({ onSyncAction }) => {
  const [isOnline, setIsOnline] = useState<boolean>(navigator.onLine);
  const [pendingQueue, setPendingQueue] = useState<PendingOfflineAction[]>([]);
  const [isSyncingAll, setIsSyncingAll] = useState<boolean>(false);
  const [syncingItemIds, setSyncingItemIds] = useState<Record<string, boolean>>({});
  const [showQueuePanel, setShowQueuePanel] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  const refreshQueue = () => {
    setPendingQueue(getOfflineQueue());
  };

  useEffect(() => {
    refreshQueue();

    const handleOnline = () => {
      setIsOnline(true);
      executeBackgroundSync();
    };

    const handleOffline = () => {
      setIsOnline(false);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Periodic check for offline queue changes
    const interval = setInterval(() => {
      refreshQueue();
    }, 3000);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      clearInterval(interval);
    };
  }, []);

  const showNotification = (text: string, type: 'success' | 'error' = 'success') => {
    setToastMessage({ text, type });
    setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  };

  // Sync a single offline action
  const handleRetrySingle = async (action: PendingOfflineAction) => {
    if (syncingItemIds[action.id]) return;

    setSyncingItemIds((prev) => ({ ...prev, [action.id]: true }));

    try {
      const success = await onSyncAction(action);
      if (success) {
        removeOfflineAction(action.id);
        refreshQueue();
        showNotification(`Acción "${action.description}" sincronizada con éxito.`, 'success');
      } else {
        const updated: PendingOfflineAction = {
          ...action,
          attempts: (action.attempts || 0) + 1,
          lastError: 'El servidor rechaza la solicitud o requiere conexión activa.'
        };
        updateOfflineAction(updated);
        refreshQueue();
        showNotification(`No se pudo sincronizar "${action.description}". Intente de nuevo.`, 'error');
      }
    } catch (err: any) {
      console.error('Error retrying action:', action, err);
      const updated: PendingOfflineAction = {
        ...action,
        attempts: (action.attempts || 0) + 1,
        lastError: err?.message || 'Error inesperado de red.'
      };
      updateOfflineAction(updated);
      refreshQueue();
      showNotification(`Error al procesar "${action.description}".`, 'error');
    } finally {
      setSyncingItemIds((prev) => {
        const copy = { ...prev };
        delete copy[action.id];
        return copy;
      });
    }
  };

  // Delete a single action
  const handleDeleteAction = (actionId: string, description: string) => {
    removeOfflineAction(actionId);
    refreshQueue();
    showNotification(`Acción "${description}" eliminada de la cola.`, 'success');
  };

  // Clear all queue
  const handleClearAll = () => {
    if (confirm('¿Desea descartar todas las acciones pendientes en la cola offline?')) {
      clearOfflineQueue();
      refreshQueue();
      showNotification('Cola de sincronización offline limpiada.', 'success');
    }
  };

  // Sync all actions
  const executeBackgroundSync = async () => {
    const queue = getOfflineQueue();
    if (queue.length === 0) return;

    setIsSyncingAll(true);
    let syncedCount = 0;
    const remainingQueue: PendingOfflineAction[] = [];

    for (const action of queue) {
      try {
        const success = await onSyncAction(action);
        if (success) {
          syncedCount++;
        } else {
          remainingQueue.push({
            ...action,
            attempts: (action.attempts || 0) + 1,
            lastError: 'Fallo al procesar lote'
          });
        }
      } catch (err: any) {
        console.error('Failed to sync offline item:', action, err);
        remainingQueue.push({
          ...action,
          attempts: (action.attempts || 0) + 1,
          lastError: err?.message || 'Error al conectar'
        });
      }
    }

    saveOfflineQueue(remainingQueue);
    setPendingQueue(remainingQueue);
    setIsSyncingAll(false);

    if (syncedCount > 0) {
      showNotification(`¡Sincronización completa! ${syncedCount} acción(es) procesada(s).`, 'success');
    } else if (remainingQueue.length > 0) {
      showNotification('Algunas acciones de la cola requieren atención o reintento manual.', 'error');
    }
  };

  // Helper for badge color & label by action type
  const getActionBadge = (type: PendingOfflineAction['type']) => {
    switch (type) {
      case 'CREATE_FAILURE':
        return {
          label: 'Reporte de Falla',
          bgColor: 'bg-red-500/20 text-red-300 border-red-500/30',
          icon: ShieldAlert
        };
      case 'COMPLETE_TASK':
        return {
          label: 'Tarea Completada',
          bgColor: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
          icon: CheckSquare
        };
      case 'ADD_TASK':
        return {
          label: 'Nueva Tarea',
          bgColor: 'bg-blue-500/20 text-blue-300 border-blue-500/30',
          icon: Wrench
        };
      case 'ADD_SUPPLIER_VISIT':
        return {
          label: 'Visita Proveedor',
          bgColor: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
          icon: Calendar
        };
      case 'UPDATE_FAILURE':
        return {
          label: 'Actualización Falla',
          bgColor: 'bg-purple-500/20 text-purple-300 border-purple-500/30',
          icon: RotateCw
        };
      default:
        return {
          label: 'Acción Pendiente',
          bgColor: 'bg-slate-500/20 text-slate-300 border-slate-500/30',
          icon: Layers
        };
    }
  };

  const formatDate = (isoString: string) => {
    try {
      const d = new Date(isoString);
      return d.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    } catch {
      return isoString;
    }
  };

  return (
    <>
      <div className="fixed bottom-4 right-4 z-50 flex flex-col items-end space-y-2">
        {/* Notification Toast */}
        {toastMessage && (
          <div
            className={`px-4 py-2.5 rounded-xl shadow-2xl flex items-center space-x-2.5 text-xs font-bold border animate-bounce ${
              toastMessage.type === 'success'
                ? 'bg-emerald-950 text-emerald-200 border-emerald-500/50'
                : 'bg-red-950 text-red-200 border-red-500/50'
            }`}
          >
            {toastMessage.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
            )}
            <span>{toastMessage.text}</span>
          </div>
        )}

        {/* Floating Main Status Badge */}
        <div className="bg-slate-900/95 backdrop-blur-md text-white border border-slate-800 rounded-full p-1.5 pl-3.5 shadow-2xl flex items-center space-x-2 text-xs font-medium">
          {/* Online/Offline Status */}
          <div className="flex items-center space-x-2">
            {isOnline ? (
              <span className="flex items-center space-x-1.5 text-emerald-400">
                <span className="relative flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
                </span>
                <Wifi className="w-3.5 h-3.5" />
                <span className="font-bold text-[11px] text-slate-200">En Línea</span>
              </span>
            ) : (
              <span className="flex items-center space-x-1.5 text-amber-400">
                <CloudOff className="w-3.5 h-3.5 animate-pulse" />
                <span className="font-bold text-[11px] text-amber-300">Modo Offline</span>
              </span>
            )}
          </div>

          {/* Pending items Queue trigger */}
          <button
            onClick={() => setShowQueuePanel(!showQueuePanel)}
            className={`flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-bold transition-all cursor-pointer ${
              pendingQueue.length > 0
                ? 'bg-purple-600 hover:bg-purple-500 text-white shadow-md active:scale-95'
                : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700'
            }`}
            title="Ver Cola de Sincronización Offline"
          >
            <Layers className="w-3.5 h-3.5 text-purple-200" />
            <span>
              {pendingQueue.length > 0
                ? `${pendingQueue.length} pendiente${pendingQueue.length > 1 ? 's' : ''}`
                : 'Cola Offline'}
            </span>
          </button>

          {/* Quick Sync Button if items exist */}
          {pendingQueue.length > 0 && isOnline && (
            <button
              onClick={executeBackgroundSync}
              disabled={isSyncingAll}
              className="p-1.5 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white transition-all cursor-pointer"
              title="Sincronizar todo ahora"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isSyncingAll ? 'animate-spin' : ''}`} />
            </button>
          )}
        </div>
      </div>

      {/* Queue Drawer / Panel Modal */}
      {showQueuePanel && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-fadeIn">
          <div className="bg-slate-900 border border-slate-800 text-slate-100 rounded-2xl max-w-xl w-full max-h-[85vh] flex flex-col shadow-2xl overflow-hidden">
            {/* Header */}
            <div className="p-4 border-b border-slate-800 bg-slate-900/90 flex items-center justify-between">
              <div className="flex items-center space-x-2.5">
                <div className="p-2 bg-purple-600/20 text-purple-400 rounded-xl border border-purple-500/30">
                  <Layers className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    Cola de Sincronización Offline
                    <span className="bg-purple-600 text-white text-[10px] font-extrabold px-2 py-0.5 rounded-full">
                      {pendingQueue.length}
                    </span>
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    Cambios guardados localmente sin conexión. Puede reintentar cada uno manualmente.
                  </p>
                </div>
              </div>

              <button
                onClick={() => setShowQueuePanel(false)}
                className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Status Sub-bar */}
            <div className="px-4 py-2 bg-slate-950/60 border-b border-slate-800/80 flex items-center justify-between text-xs">
              <div className="flex items-center space-x-2">
                <span className="text-slate-400 font-medium">Estado Red:</span>
                {isOnline ? (
                  <span className="text-emerald-400 font-bold flex items-center gap-1">
                    <Wifi className="w-3.5 h-3.5" /> En Línea
                  </span>
                ) : (
                  <span className="text-amber-400 font-bold flex items-center gap-1">
                    <CloudOff className="w-3.5 h-3.5" /> Sin Conexión
                  </span>
                )}
              </div>

              <div className="flex items-center space-x-2">
                {pendingQueue.length > 0 && (
                  <>
                    <button
                      onClick={executeBackgroundSync}
                      disabled={isSyncingAll || !isOnline}
                      className="px-3 py-1 bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white font-bold text-[11px] rounded-lg transition-all flex items-center gap-1"
                    >
                      <RefreshCw className={`w-3 h-3 ${isSyncingAll ? 'animate-spin' : ''}`} />
                      Sincronizar Todo
                    </button>

                    <button
                      onClick={handleClearAll}
                      className="px-2.5 py-1 bg-slate-800 hover:bg-red-900/50 text-slate-300 hover:text-red-300 font-semibold text-[11px] rounded-lg border border-slate-700 hover:border-red-500/50 transition-all flex items-center gap-1"
                      title="Descartar toda la cola"
                    >
                      <Trash2 className="w-3 h-3" />
                      Limpiar
                    </button>
                  </>
                )}
              </div>
            </div>

            {/* Queue List Items */}
            <div className="p-4 flex-1 overflow-y-auto space-y-3">
              {pendingQueue.length === 0 ? (
                <div className="py-12 text-center text-slate-500 space-y-2">
                  <CheckCircle2 className="w-10 h-10 text-emerald-500/60 mx-auto" />
                  <p className="text-xs font-bold text-slate-300">¡Cola totalmente al día!</p>
                  <p className="text-[11px] text-slate-500">
                    No hay registros, fotos ni tareas pendientes de sincronizar.
                  </p>
                </div>
              ) : (
                pendingQueue.map((item) => {
                  const badge = getActionBadge(item.type);
                  const IconComp = badge.icon;
                  const isItemSyncing = syncingItemIds[item.id];

                  return (
                    <div
                      key={item.id}
                      className="p-3.5 bg-slate-950/80 border border-slate-800 rounded-xl hover:border-slate-700 transition-all space-y-2.5"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start space-x-2.5">
                          <span
                            className={`px-2 py-0.5 text-[10px] font-bold rounded border flex items-center gap-1 shrink-0 ${badge.bgColor}`}
                          >
                            <IconComp className="w-3 h-3" />
                            {badge.label}
                          </span>
                          <div>
                            <p className="text-xs font-bold text-slate-100">{item.description}</p>
                            <div className="flex items-center space-x-2 text-[10px] text-slate-400 mt-0.5">
                              <span className="flex items-center gap-1">
                                <Clock className="w-3 h-3 text-slate-500" />
                                {formatDate(item.timestamp)}
                              </span>
                              {item.attempts && item.attempts > 0 ? (
                                <span className="text-amber-400 font-semibold">
                                  • {item.attempts} intento{item.attempts > 1 ? 's' : ''}
                                </span>
                              ) : null}
                            </div>
                          </div>
                        </div>

                        {/* Individual Item Actions */}
                        <div className="flex items-center space-x-1 shrink-0">
                          <button
                            onClick={() => handleRetrySingle(item)}
                            disabled={isItemSyncing || !isOnline}
                            className={`px-2.5 py-1 text-xs font-bold rounded-lg transition-all flex items-center space-x-1 ${
                              isOnline
                                ? 'bg-purple-600 hover:bg-purple-500 text-white cursor-pointer shadow-sm active:scale-95'
                                : 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700'
                            }`}
                            title={isOnline ? 'Reintentar sincronizar este ítem' : 'Conéctese a internet para reintentar'}
                          >
                            <RotateCw className={`w-3 h-3 ${isItemSyncing ? 'animate-spin' : ''}`} />
                            <span>{isItemSyncing ? 'Enviando...' : 'Reintentar'}</span>
                          </button>

                          <button
                            onClick={() => handleDeleteAction(item.id, item.description)}
                            className="p-1.5 text-slate-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
                            title="Eliminar de la cola offline"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {/* Error Banner if failed */}
                      {item.lastError && (
                        <div className="bg-red-950/40 border border-red-500/30 text-red-300 px-2.5 py-1.5 rounded-lg text-[11px] flex items-center space-x-2">
                          <AlertCircle className="w-3.5 h-3.5 text-red-400 shrink-0" />
                          <span className="truncate">{item.lastError}</span>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>

            {/* Footer info */}
            <div className="p-3 bg-slate-900/90 border-t border-slate-800 text-[11px] text-slate-400 text-center">
              Las sincronizaciones exitosas se integran inmediatamente al sistema central y ClickUp.
            </div>
          </div>
        </div>
      )}
    </>
  );
};
