import React, { useState } from 'react';
import {
  AlertOctagon,
  Plus,
  ShieldAlert,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Bot,
  Send,
  FileSpreadsheet,
  Download,
  Filter,
  Wrench,
  Activity,
  Pencil,
  Trash2
} from 'lucide-react';
import { EquipmentFailure, Tower, UserRole } from '../types';
import { exportFailuresToExcel } from '../utils/excelExporter';

interface FailureRegisterViewProps {
  failures: EquipmentFailure[];
  towers: Tower[];
  selectedTowerId: string;
  userRole: UserRole;
  onOpenNewFailure: () => void;
  onUpdateFailureStatus: (
    failureId: string,
    status: EquipmentFailure['status'],
    resolutionDetails?: { rootCause?: string; preventivePlan?: string }
  ) => void;
  onUpdateFailure?: (updatedFailure: EquipmentFailure) => void;
  onDeleteFailure?: (failureId: string) => void;
  onDiagnoseWithAI: (failure: EquipmentFailure) => void;
  isAiDiagnosing: boolean;
}

export const FailureRegisterView: React.FC<FailureRegisterViewProps> = ({
  failures,
  towers,
  selectedTowerId,
  userRole,
  onOpenNewFailure,
  onUpdateFailureStatus,
  onUpdateFailure,
  onDeleteFailure,
  onDiagnoseWithAI,
  isAiDiagnosing
}) => {
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [priorityFilter, setPriorityFilter] = useState<string>('ALL');

  // Resolve Modal State
  const [selectedFailureForResolve, setSelectedFailureForResolve] = useState<EquipmentFailure | null>(null);
  const [resolveRootCause, setResolveRootCause] = useState('');
  const [resolvePreventivePlan, setResolvePreventivePlan] = useState('');

  // Full Edit Failure Modal State
  const [editingFailure, setEditingFailure] = useState<EquipmentFailure | null>(null);

  const filteredFailures = failures.filter((f) => {
    if (selectedTowerId !== 'ALL' && f.towerId !== selectedTowerId) return false;
    if (statusFilter !== 'ALL' && f.status !== statusFilter) return false;
    if (priorityFilter !== 'ALL' && f.priority !== priorityFilter) return false;
    return true;
  });

  const totalDowntime = filteredFailures.reduce((acc, f) => acc + (f.downtimeHours || 0), 0);
  const openCount = filteredFailures.filter((f) => f.status === 'abierta').length;
  const inRepairCount = filteredFailures.filter((f) => f.status === 'en_reparacion').length;
  const resolvedCount = filteredFailures.filter((f) => f.status === 'resuelta').length;

  const handleConfirmResolve = () => {
    if (!selectedFailureForResolve) return;
    onUpdateFailureStatus(selectedFailureForResolve.id, 'resuelta', {
      rootCause: resolveRootCause,
      preventivePlan: resolvePreventivePlan
    });
    setSelectedFailureForResolve(null);
    setResolveRootCause('');
    setResolvePreventivePlan('');
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingFailure || !onUpdateFailure) return;
    onUpdateFailure(editingFailure);
    setEditingFailure(null);
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-5 rounded-xl border border-slate-200 shadow-sm text-slate-900">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-red-600" />
            Registro de Fallas de Equipo y Medición de Inactividad (Downtime)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Gestión y edición total de fallas, análisis de causa raíz con IA y medición del tiempo de inactividad.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => exportFailuresToExcel(filteredFailures)}
            className="px-3.5 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-semibold rounded-lg border border-emerald-200 flex items-center gap-1.5 transition-all shadow-sm"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
            Exportar Excel
          </button>

          {userRole !== 'cliente' && (
            <button
              onClick={onOpenNewFailure}
              className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-semibold rounded-lg shadow-md transition-all flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              Reportar Falla
            </button>
          )}
        </div>
      </div>

      {/* Metrics Bar */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Total Inactividad</span>
          <p className="text-2xl font-extrabold text-amber-600 mt-1">{totalDowntime.toFixed(1)} hrs</p>
          <span className="text-[10px] text-slate-500 font-medium">Horas acumuladas</span>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Incidencias Abiertas</span>
          <p className="text-2xl font-extrabold text-red-600 mt-1">{openCount}</p>
          <span className="text-[10px] text-slate-500 font-medium">Pendientes de atención</span>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500">En Reparación</span>
          <p className="text-2xl font-extrabold text-blue-600 mt-1">{inRepairCount}</p>
          <span className="text-[10px] text-slate-500 font-medium">Técnicos interviniendo</span>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Resueltas</span>
          <p className="text-2xl font-extrabold text-emerald-600 mt-1">{resolvedCount}</p>
          <span className="text-[10px] text-slate-500 font-medium">Con plan preventivo</span>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-wrap items-center gap-3 text-slate-900">
        <span className="text-xs font-bold text-slate-700">Filtrar por:</span>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="bg-white border border-slate-300 text-xs text-slate-800 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium"
        >
          <option value="ALL">Todos los Estados</option>
          <option value="abierta">Abierta</option>
          <option value="en_reparacion">En Reparación</option>
          <option value="resuelta">Resuelta</option>
        </select>

        <select
          value={priorityFilter}
          onChange={(e) => setPriorityFilter(e.target.value)}
          className="bg-white border border-slate-300 text-xs text-slate-800 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium"
        >
          <option value="ALL">Todas las Prioridades</option>
          <option value="critica">Crítica</option>
          <option value="alta">Alta</option>
          <option value="media">Media</option>
          <option value="baja">Baja</option>
        </select>
      </div>

      {/* Failure Log Cards */}
      <div className="space-y-4">
        {filteredFailures.length === 0 ? (
          <div className="bg-white p-12 text-center rounded-xl border border-slate-200 shadow-sm">
            <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto mb-2" />
            <h3 className="text-sm font-bold text-slate-800">No hay fallas registradas con los filtros seleccionados</h3>
          </div>
        ) : (
          filteredFailures.map((failure) => (
            <div
              key={failure.id}
              className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-3 hover:border-slate-300 transition-all text-slate-900"
            >
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`px-2.5 py-0.5 text-[10px] font-bold rounded uppercase ${
                        failure.priority === 'critica'
                          ? 'bg-red-100 text-red-700 border border-red-200'
                          : failure.priority === 'alta'
                          ? 'bg-amber-100 text-amber-700 border border-amber-200'
                          : 'bg-blue-100 text-blue-700 border border-blue-200'
                      }`}
                    >
                      {failure.priority}
                    </span>

                    <span
                      className={`px-2.5 py-0.5 text-[10px] font-bold rounded uppercase ${
                        failure.status === 'resuelta'
                          ? 'bg-emerald-100 text-emerald-700 border border-emerald-200'
                          : failure.status === 'en_reparacion'
                          ? 'bg-blue-100 text-blue-700 border border-blue-200'
                          : 'bg-red-100 text-red-700 border border-red-200'
                      }`}
                    >
                      {failure.status === 'resuelta'
                        ? 'Resuelta'
                        : failure.status === 'en_reparacion'
                        ? 'En Reparación'
                        : 'Abierta'}
                    </span>

                    <span className="text-xs font-bold text-slate-900">📍 {failure.towerName}</span>
                  </div>

                  <h3 className="text-sm font-bold text-slate-900">{failure.equipmentName}</h3>
                  <p className="text-xs text-slate-700 font-medium">{failure.failureDescription}</p>

                  <div className="flex flex-wrap gap-x-4 text-[11px] text-slate-500 pt-1 font-medium">
                    <span>📍 Ubicación: {failure.locationDetails}</span>
                    <span>⏱️ Downtime: <strong className="text-amber-700">{failure.downtimeHours} horas</strong></span>
                    <span>👤 Técnico: {failure.assignedTechnician}</span>
                    <span>📢 Reportó: {failure.reportedBy}</span>
                  </div>
                </div>

                {/* AI Assistant & Resolution & Edit Actions */}
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    onClick={() => onDiagnoseWithAI(failure)}
                    disabled={isAiDiagnosing}
                    className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-lg flex items-center gap-1.5 shadow-sm transition-all"
                    title="Analizar causa raíz y generar plan preventivo con Gemini AI"
                  >
                    <Bot className="w-3.5 h-3.5 text-indigo-200" />
                    <span>{isAiDiagnosing ? 'Analizando...' : 'Diagnóstico IA'}</span>
                  </button>

                  {userRole !== 'cliente' && failure.status !== 'resuelta' && (
                    <button
                      onClick={() => {
                        setSelectedFailureForResolve(failure);
                        setResolveRootCause(failure.rootCause || '');
                        setResolvePreventivePlan(failure.preventivePlan || '');
                      }}
                      className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg flex items-center gap-1 transition-all shadow-sm"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Marcar Resuelta
                    </button>
                  )}

                  {userRole !== 'cliente' && (
                    <>
                      <button
                        onClick={() => setEditingFailure(failure)}
                        className="p-1.5 text-slate-500 hover:text-blue-600 hover:bg-slate-100 rounded-lg transition-colors"
                        title="Editar Falla"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>

                      {onDeleteFailure && (
                        <button
                          onClick={() => {
                            if (confirm(`¿Eliminar la falla registrada para ${failure.equipmentName}?`)) {
                              onDeleteFailure(failure.id);
                            }
                          }}
                          className="p-1.5 text-slate-500 hover:text-red-600 hover:bg-slate-100 rounded-lg transition-colors"
                          title="Borrar Falla"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </>
                  )}
                </div>
              </div>

              {/* Root Cause & Preventive Plan Display */}
              {(failure.rootCause || failure.preventivePlan) && (
                <div className="p-3.5 bg-purple-50/60 rounded-xl border border-purple-200 text-xs space-y-1.5 mt-2 text-slate-800">
                  {failure.rootCause && (
                    <p>
                      <strong className="text-purple-900 font-bold">🔍 Causa Raíz:</strong> {failure.rootCause}
                    </p>
                  )}
                  {failure.preventivePlan && (
                    <p>
                      <strong className="text-emerald-900 font-bold">🛡️ Plan Preventivo Recomendado:</strong> {failure.preventivePlan}
                    </p>
                  )}
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* EDIT FAILURE MODAL */}
      {editingFailure && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <form
            onSubmit={handleEditSubmit}
            className="bg-white border border-slate-200 rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl text-slate-900"
          >
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Pencil className="w-4 h-4 text-blue-600" />
                Editar Registro de Falla de Equipo
              </h3>
              <button
                type="button"
                onClick={() => setEditingFailure(null)}
                className="text-slate-400 hover:text-slate-600 font-bold"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Nombre del Equipo</label>
                <input
                  type="text"
                  required
                  value={editingFailure.equipmentName}
                  onChange={(e) => setEditingFailure({ ...editingFailure, equipmentName: e.target.value })}
                  className="w-full bg-white border border-slate-300 text-xs rounded-lg p-2.5 text-slate-800"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Torre</label>
                <select
                  value={editingFailure.towerId}
                  onChange={(e) => {
                    const tow = towers.find((t) => t.id === e.target.value);
                    setEditingFailure({
                      ...editingFailure,
                      towerId: e.target.value,
                      towerName: tow?.name || editingFailure.towerName
                    });
                  }}
                  className="w-full bg-white border border-slate-300 text-xs rounded-lg p-2.5 text-slate-800"
                >
                  {towers.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Ubicación / Piso</label>
                <input
                  type="text"
                  required
                  value={editingFailure.locationDetails}
                  onChange={(e) => setEditingFailure({ ...editingFailure, locationDetails: e.target.value })}
                  className="w-full bg-white border border-slate-300 text-xs rounded-lg p-2.5 text-slate-800"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Técnico Asignado</label>
                <input
                  type="text"
                  required
                  value={editingFailure.assignedTechnician}
                  onChange={(e) => setEditingFailure({ ...editingFailure, assignedTechnician: e.target.value })}
                  className="w-full bg-white border border-slate-300 text-xs rounded-lg p-2.5 text-slate-800"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Estado</label>
                <select
                  value={editingFailure.status}
                  onChange={(e) => setEditingFailure({ ...editingFailure, status: e.target.value as any })}
                  className="w-full bg-white border border-slate-300 text-xs rounded-lg p-2.5 text-slate-800"
                >
                  <option value="abierta">Abierta</option>
                  <option value="en_reparacion">En Reparación</option>
                  <option value="resuelta">Resuelta</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Prioridad</label>
                <select
                  value={editingFailure.priority}
                  onChange={(e) => setEditingFailure({ ...editingFailure, priority: e.target.value as any })}
                  className="w-full bg-white border border-slate-300 text-xs rounded-lg p-2.5 text-slate-800"
                >
                  <option value="critica">Crítica</option>
                  <option value="alta">Alta</option>
                  <option value="media">Media</option>
                  <option value="baja">Baja</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Horas de Inactividad (Downtime)</label>
                <input
                  type="number"
                  step="0.5"
                  value={editingFailure.downtimeHours}
                  onChange={(e) => setEditingFailure({ ...editingFailure, downtimeHours: parseFloat(e.target.value) || 0 })}
                  className="w-full bg-white border border-slate-300 text-xs rounded-lg p-2.5 text-slate-800"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Descripción de la Falla</label>
              <textarea
                rows={2}
                value={editingFailure.failureDescription}
                onChange={(e) => setEditingFailure({ ...editingFailure, failureDescription: e.target.value })}
                className="w-full bg-white border border-slate-300 text-xs rounded-lg p-2 text-slate-800"
              ></textarea>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Causa Raíz</label>
              <textarea
                rows={2}
                value={editingFailure.rootCause || ''}
                onChange={(e) => setEditingFailure({ ...editingFailure, rootCause: e.target.value })}
                className="w-full bg-white border border-slate-300 text-xs rounded-lg p-2 text-slate-800"
              ></textarea>
            </div>

            <div className="flex justify-between items-center pt-2 border-t border-slate-100">
              {onDeleteFailure ? (
                <button
                  type="button"
                  onClick={() => {
                    if (confirm(`¿Borrar la falla de ${editingFailure.equipmentName}?`)) {
                      onDeleteFailure(editingFailure.id);
                      setEditingFailure(null);
                    }
                  }}
                  className="px-3 py-1.5 bg-red-50 text-red-700 hover:bg-red-100 text-xs font-semibold rounded-lg border border-red-200 flex items-center gap-1"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Eliminar Falla
                </button>
              ) : <div />}

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setEditingFailure(null)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs rounded-lg font-semibold border border-slate-300"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg shadow-md"
                >
                  Guardar Cambios
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* Resolution Modal */}
      {selectedFailureForResolve && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl text-slate-900">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
              Marcar Incidencia como Resuelta
            </h3>
            <p className="text-xs text-slate-600">
              Registra la causa raíz identificada y las acciones preventivas aplicadas a {selectedFailureForResolve.equipmentName}.
            </p>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Causa Raíz Técnica</label>
                <textarea
                  rows={2}
                  value={resolveRootCause}
                  onChange={(e) => setResolveRootCause(e.target.value)}
                  placeholder="Ej: Desgaste de contactores por sobretensión..."
                  className="w-full bg-white border border-slate-300 text-xs rounded-xl p-2.5 text-slate-800 focus:ring-2 focus:ring-emerald-500"
                ></textarea>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Plan Preventivo Recomendado</label>
                <textarea
                  rows={2}
                  value={resolvePreventivePlan}
                  onChange={(e) => setResolvePreventivePlan(e.target.value)}
                  placeholder="Ej: Mantenimiento preventivo mensual..."
                  className="w-full bg-white border border-slate-300 text-xs rounded-xl p-2.5 text-slate-800 focus:ring-2 focus:ring-emerald-500"
                ></textarea>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                onClick={() => setSelectedFailureForResolve(null)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs rounded-lg font-semibold border border-slate-300"
              >
                Cancelar
              </button>
              <button
                onClick={handleConfirmResolve}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg shadow-md"
              >
                Guardar y Resolver
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
