import React, { useState } from 'react';
import { Link2, RefreshCw, CheckCircle2, Calendar, Download, Key, Shield, ExternalLink, Zap } from 'lucide-react';
import { ClickUpConfig, MaintenanceTask, SupplierVisit } from '../types';
import { generateICSFile } from '../utils/googleCalendar';

interface ClickUpIntegrationViewProps {
  clickupConfig: ClickUpConfig;
  onUpdateClickUpConfig: (newConfig: Partial<ClickUpConfig>) => void;
  onSyncClickUp: () => void;
  isSyncingClickUp: boolean;
  onSyncGoogleCalendar: () => void;
  tasks: MaintenanceTask[];
  visits: SupplierVisit[];
}

export const ClickUpIntegrationView: React.FC<ClickUpIntegrationViewProps> = ({
  clickupConfig,
  onUpdateClickUpConfig,
  onSyncClickUp,
  isSyncingClickUp,
  onSyncGoogleCalendar,
  tasks,
  visits
}) => {
  const [tokenInput, setTokenInput] = useState(clickupConfig.apiToken);
  const [listIdInput, setListIdInput] = useState(clickupConfig.listId);
  const [saveSuccessMessage, setSaveSuccessMessage] = useState(false);

  const handleSaveConfig = () => {
    onUpdateClickUpConfig({
      apiToken: tokenInput,
      listId: listIdInput,
      isConnected: true
    });
    setSaveSuccessMessage(true);
    setTimeout(() => setSaveSuccessMessage(false), 3000);
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-2 text-slate-900">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-purple-50 border border-purple-200 flex items-center justify-center text-purple-700">
            <Link2 className="w-5 h-5" />
          </div>
          <h2 className="text-xl font-bold text-slate-900">
            Sincronización con ClickUp & Google Calendar en Tiempo Real
          </h2>
        </div>
        <p className="text-xs text-slate-500">
          Vinculación bidireccional automática para publicar mantenimientos programados como tareas en ClickUp y sincronizar eventos con el calendario oficial.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* ClickUp Config Card */}
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4 text-slate-900">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <Key className="w-4 h-4 text-purple-600" />
              <h3 className="text-sm font-bold text-slate-900">Configuración API de ClickUp</h3>
            </div>
            <span
              className={`px-2.5 py-0.5 text-[10px] font-bold rounded-full ${
                clickupConfig.isConnected
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                  : 'bg-slate-100 text-slate-600 border border-slate-200'
              }`}
            >
              {clickupConfig.isConnected ? 'Conectado' : 'No Conectado'}
            </span>
          </div>

          <div className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Personal API Token de ClickUp
              </label>
              <input
                type="password"
                value={tokenInput}
                onChange={(e) => setTokenInput(e.target.value)}
                placeholder="pk_..."
                className="w-full bg-white border border-slate-300 text-xs rounded-lg p-2.5 text-slate-800 focus:outline-none focus:ring-2 focus:ring-purple-500 font-mono"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Workspace ID</label>
                <input
                  type="text"
                  value={clickupConfig.workspaceName}
                  disabled
                  className="w-full bg-slate-50 border border-slate-200 text-xs rounded-lg p-2.5 text-slate-500 font-medium"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">List ID Destino</label>
                <input
                  type="text"
                  value={listIdInput}
                  onChange={(e) => setListIdInput(e.target.value)}
                  className="w-full bg-white border border-slate-300 text-xs rounded-lg p-2.5 text-slate-800 focus:outline-none focus:ring-2 focus:ring-purple-500 font-mono"
                />
              </div>
            </div>

            {saveSuccessMessage && (
              <p className="text-xs text-emerald-700 font-bold flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" /> Configuración de ClickUp guardada con éxito.
              </p>
            )}

            <div className="flex gap-2 pt-2">
              <button
                onClick={handleSaveConfig}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold rounded-lg border border-slate-300 transition-colors shadow-sm"
              >
                Guardar Credenciales
              </button>
              <button
                onClick={onSyncClickUp}
                disabled={isSyncingClickUp}
                className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white text-xs font-semibold rounded-lg flex items-center gap-1.5 shadow-md transition-all"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isSyncingClickUp ? 'animate-spin' : ''}`} />
                <span>Sincronizar Ahora con ClickUp</span>
              </button>
            </div>
          </div>
        </div>

        {/* Google Calendar Sync Card */}
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4 text-slate-900">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <Calendar className="w-4 h-4 text-emerald-600" />
            <h3 className="text-sm font-bold text-slate-900">Google Calendar API & Archivo .ICS</h3>
          </div>

          <div className="space-y-3 text-xs text-slate-600 font-medium">
            <p>
              Sincroniza automáticamente la agenda de mantenimientos de las torres con tu calendario personal o corporativo en tiempo real.
            </p>

            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
              <div className="flex justify-between items-center">
                <span className="font-bold text-slate-800">Estado de Sincronización:</span>
                <span className="text-emerald-700 font-bold flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span> Activo
                </span>
              </div>
              <p className="text-[11px] text-slate-500">Última actualización: Hoy @ 15:30 hrs</p>
            </div>

            <div className="flex flex-col gap-2 pt-2">
              <button
                onClick={onSyncGoogleCalendar}
                className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg flex items-center justify-center gap-2 shadow-md transition-all"
              >
                <Calendar className="w-4 h-4" />
                Sincronizar Directo con Google Calendar API
              </button>

              <button
                onClick={() => generateICSFile(tasks, visits)}
                className="w-full py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold rounded-lg border border-slate-300 flex items-center justify-center gap-2 transition-all shadow-sm"
              >
                <Download className="w-4 h-4 text-blue-600" />
                Descargar Archivo Calendario (.ICS)
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
