import React, { useState } from 'react';
import { ShieldAlert, Bot, X, Check } from 'lucide-react';
import { EquipmentFailure, Tower } from '../types';
import { EQUIPMENT_CATEGORIES } from '../data/categories';

interface NewFailureModalProps {
  towers: Tower[];
  onClose: () => void;
  onSaveFailure: (failure: EquipmentFailure) => void;
  reportedByName: string;
  initialTowerId?: string;
  initialCategoryKey?: string;
  initialEquipmentName?: string;
}

export const NewFailureModal: React.FC<NewFailureModalProps> = ({
  towers,
  onClose,
  onSaveFailure,
  reportedByName,
  initialTowerId,
  initialCategoryKey,
  initialEquipmentName
}) => {
  const [equipmentName, setEquipmentName] = useState(initialEquipmentName || '');
  const [selectedCategoryKey, setSelectedCategoryKey] = useState(initialCategoryKey || EQUIPMENT_CATEGORIES[0].key);
  const [selectedTowerId, setSelectedTowerId] = useState(initialTowerId || towers[0]?.id || 'torre_100');
  const [locationDetails, setLocationDetails] = useState('');
  const [failureDescription, setFailureDescription] = useState('');
  const [priority, setPriority] = useState<EquipmentFailure['priority']>('alta');
  const [assignedTechnician, setAssignedTechnician] = useState('Ing. Roberto Silva');
  const [rootCause, setRootCause] = useState('');
  const [preventivePlan, setPreventivePlan] = useState('');
  const [isDiagnosing, setIsDiagnosing] = useState(false);

  const selectedCategory = EQUIPMENT_CATEGORIES.find((c) => c.key === selectedCategoryKey) || EQUIPMENT_CATEGORIES[0];
  const selectedTower = towers.find((t) => t.id === selectedTowerId) || towers[0];

  const handleAiDiagnosis = async () => {
    if (!equipmentName || !failureDescription) return;
    setIsDiagnosing(true);
    try {
      const response = await fetch('/api/gemini/diagnose-failure', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          equipmentName,
          categoryName: selectedCategory.name,
          failureDescription,
          towerName: selectedTower.name
        })
      });
      const result = await response.json();
      if (result.success && result.data) {
        if (result.data.rootCause) setRootCause(result.data.rootCause);
        if (result.data.preventivePlan) setPreventivePlan(result.data.preventivePlan);
        if (result.data.suggestedPriority) setPriority(result.data.suggestedPriority);
      }
    } catch (err) {
      console.error('Error with AI diagnosis:', err);
    } finally {
      setIsDiagnosing(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!equipmentName || !failureDescription) return;

    const newFailure: EquipmentFailure = {
      id: `fal_${Date.now()}`,
      equipmentName,
      categoryKey: selectedCategoryKey,
      categoryName: selectedCategory.name,
      towerId: selectedTowerId,
      towerName: selectedTower.name,
      locationDetails: locationDetails || 'Área Técnica',
      failureDescription,
      reportedBy: reportedByName || 'Personal de Turno',
      startTime: new Date().toLocaleString('es-ES'),
      downtimeHours: 1.0,
      status: 'abierta',
      priority,
      assignedTechnician,
      rootCause: rootCause || undefined,
      preventivePlan: preventivePlan || undefined,
      alertSent: true,
      createdDate: new Date().toISOString().split('T')[0]
    };

    onSaveFailure(newFailure);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <form
        onSubmit={handleSubmit}
        className="bg-white border border-slate-200 rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl relative max-h-[90vh] overflow-y-auto text-slate-900"
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-600"
        >
          <X className="w-5 h-5" />
        </button>

        <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
          <ShieldAlert className="w-5 h-5 text-red-600" />
          Reportar Nueva Falla / Incidencia de Equipo
        </h3>

        <div className="space-y-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Nombre Específico del Equipo</label>
            <input
              type="text"
              required
              value={equipmentName}
              onChange={(e) => setEquipmentName(e.target.value)}
              placeholder="Ej: Bomba de Agua Potable #2 (15 HP) / Cabina Elevador 1"
              className="w-full bg-white border border-slate-300 text-xs rounded-lg p-2.5 text-slate-800 focus:ring-2 focus:ring-blue-500 font-medium"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Categoría (36 Sistemas)</label>
              <select
                value={selectedCategoryKey}
                onChange={(e) => setSelectedCategoryKey(e.target.value)}
                className="w-full bg-white border border-slate-300 text-xs rounded-lg p-2.5 text-slate-800 focus:ring-2 focus:ring-blue-500 cursor-pointer font-medium"
              >
                {EQUIPMENT_CATEGORIES.map((cat) => (
                  <option key={cat.key} value={cat.key}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Torre / Ubicación</label>
              <select
                value={selectedTowerId}
                onChange={(e) => setSelectedTowerId(e.target.value)}
                className="w-full bg-white border border-slate-300 text-xs rounded-lg p-2.5 text-slate-800 focus:ring-2 focus:ring-blue-500 cursor-pointer font-medium"
              >
                {towers.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Ubicación Específica</label>
            <input
              type="text"
              value={locationDetails}
              onChange={(e) => setLocationDetails(e.target.value)}
              placeholder="Ej: Sótano 2 / Cuarto de Bombas / Garita Principal"
              className="w-full bg-white border border-slate-300 text-xs rounded-lg p-2.5 text-slate-800 focus:ring-2 focus:ring-blue-500 font-medium"
            />
          </div>

          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="block text-xs font-semibold text-slate-700">Descripción de la Falla</label>
              <button
                type="button"
                onClick={handleAiDiagnosis}
                disabled={isDiagnosing || !equipmentName || !failureDescription}
                className="text-[11px] text-purple-600 hover:text-purple-700 font-bold flex items-center gap-1 disabled:opacity-50"
              >
                <Bot className="w-3.5 h-3.5" />
                {isDiagnosing ? 'Analizando...' : 'Auto-Diagnóstico Gemini AI'}
              </button>
            </div>
            <textarea
              rows={3}
              required
              value={failureDescription}
              onChange={(e) => setFailureDescription(e.target.value)}
              placeholder="Describa el ruido, código de error, disparo de breakers o comportamiento anómalo..."
              className="w-full bg-white border border-slate-300 text-xs rounded-lg p-2.5 text-slate-800 focus:ring-2 focus:ring-blue-500 font-medium"
            ></textarea>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Prioridad</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as any)}
                className="w-full bg-white border border-slate-300 text-xs rounded-lg p-2.5 text-slate-800 focus:ring-2 focus:ring-blue-500 cursor-pointer font-medium"
              >
                <option value="critica">Crítica (Atención inmediata)</option>
                <option value="alta">Alta</option>
                <option value="media">Media</option>
                <option value="baja">Baja</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Técnico Asignado</label>
              <input
                type="text"
                value={assignedTechnician}
                onChange={(e) => setAssignedTechnician(e.target.value)}
                className="w-full bg-white border border-slate-300 text-xs rounded-lg p-2.5 text-slate-800 focus:ring-2 focus:ring-blue-500 font-medium"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-purple-700 mb-1">Causa Raíz Probable</label>
            <input
              type="text"
              value={rootCause}
              onChange={(e) => setRootCause(e.target.value)}
              placeholder="Completado automáticamente por Gemini AI o manualmente..."
              className="w-full bg-white border border-slate-300 text-xs rounded-lg p-2.5 text-slate-800 focus:ring-2 focus:ring-purple-500 font-medium"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-emerald-700 mb-1">Plan Preventivo Recomendado</label>
            <input
              type="text"
              value={preventivePlan}
              onChange={(e) => setPreventivePlan(e.target.value)}
              placeholder="Acción correctiva para evitar futuras interrupciones..."
              className="w-full bg-white border border-slate-300 text-xs rounded-lg p-2.5 text-slate-800 focus:ring-2 focus:ring-emerald-500 font-medium"
            />
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs rounded-lg font-semibold border border-slate-300"
          >
            Cancelar
          </button>
          <button
            type="submit"
            className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-semibold rounded-lg shadow-md flex items-center gap-1.5"
          >
            <ShieldAlert className="w-4 h-4" />
            Reportar y Notificar Alerta
          </button>
        </div>
      </form>
    </div>
  );
};
