import React, { useState } from 'react';
import { PlusCircle, X } from 'lucide-react';
import { MaintenanceTask, Tower, FrequencyType } from '../types';
import { EQUIPMENT_CATEGORIES } from '../data/categories';

interface NewTaskModalProps {
  towers: Tower[];
  onClose: () => void;
  onSaveTask: (task: MaintenanceTask) => void;
}

export const NewTaskModal: React.FC<NewTaskModalProps> = ({ towers, onClose, onSaveTask }) => {
  const [title, setTitle] = useState('');
  const [selectedCategoryKey, setSelectedCategoryKey] = useState(EQUIPMENT_CATEGORIES[0].key);
  const [selectedTowerId, setSelectedTowerId] = useState(towers[0]?.id || 'torre_100');
  const [frequency, setFrequency] = useState<FrequencyType>('Mensual');
  const [scheduledDate, setScheduledDate] = useState(new Date().toISOString().split('T')[0]);
  const [priority, setPriority] = useState<MaintenanceTask['priority']>('media');
  const [assignedTo, setAssignedTo] = useState('Ing. Roberto Silva');
  const [costEstimate, setCostEstimate] = useState<number>(250);
  const [notes, setNotes] = useState('');

  const selectedCategory = EQUIPMENT_CATEGORIES.find((c) => c.key === selectedCategoryKey) || EQUIPMENT_CATEGORIES[0];
  const selectedTower = towers.find((t) => t.id === selectedTowerId) || towers[0];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title) return;

    const newTask: MaintenanceTask = {
      id: `tsk_${Date.now()}`,
      title,
      categoryKey: selectedCategoryKey,
      categoryName: selectedCategory.name,
      towerId: selectedTowerId,
      towerName: selectedTower.name,
      frequency,
      scheduledDate,
      status: 'pendiente',
      priority,
      assignedTo,
      costEstimate: Number(costEstimate) || 0,
      clickupTaskId: `cu_${Date.now().toString(36)}`,
      clickupStatus: 'TO DO',
      photos: [],
      notes,
      isRecurring: true,
      recurringIntervalDays: frequency === 'Semanal' ? 7 : frequency === 'Mensual' ? 30 : 90
    };

    onSaveTask(newTask);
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
          <PlusCircle className="w-5 h-5 text-blue-600" />
          Crear Nueva Tarea de Mantenimiento Preventivo
        </h3>

        <div className="space-y-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Título del Mantenimiento / Servicio</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ej: Mantenimiento Preventivo de Aires Acondicionados Inverter"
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

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Frecuencia</label>
              <select
                value={frequency}
                onChange={(e) => setFrequency(e.target.value as FrequencyType)}
                className="w-full bg-white border border-slate-300 text-xs rounded-lg p-2.5 text-slate-800 focus:ring-2 focus:ring-blue-500 cursor-pointer font-medium"
              >
                <option value="Semanal">Semanal</option>
                <option value="Mensual">Mensual</option>
                <option value="Trimestral">Trimestral</option>
                <option value="Semestral">Semestral</option>
                <option value="Anual">Anual</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Fecha Programada</label>
              <input
                type="date"
                required
                value={scheduledDate}
                onChange={(e) => setScheduledDate(e.target.value)}
                className="w-full bg-white border border-slate-300 text-xs rounded-lg p-2.5 text-slate-800 focus:ring-2 focus:ring-blue-500 font-medium"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Prioridad</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as any)}
                className="w-full bg-white border border-slate-300 text-xs rounded-lg p-2.5 text-slate-800 focus:ring-2 focus:ring-blue-500 cursor-pointer font-medium"
              >
                <option value="baja">Baja</option>
                <option value="media">Media</option>
                <option value="alta">Alta</option>
                <option value="urgente">Urgente</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Responsable / Proveedor</label>
              <input
                type="text"
                value={assignedTo}
                onChange={(e) => setAssignedTo(e.target.value)}
                className="w-full bg-white border border-slate-300 text-xs rounded-lg p-2.5 text-slate-800 focus:ring-2 focus:ring-blue-500 font-medium"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Costo Estimado ($)</label>
            <input
              type="number"
              value={costEstimate}
              onChange={(e) => setCostEstimate(parseFloat(e.target.value) || 0)}
              className="w-full bg-white border border-slate-300 text-xs rounded-lg p-2.5 text-slate-800 focus:ring-2 focus:ring-blue-500 font-medium"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Notas / Especificaciones Técnicas</label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Detalles sobre refacciones o procedimientos de seguridad..."
              className="w-full bg-white border border-slate-300 text-xs rounded-lg p-2.5 text-slate-800 focus:ring-2 focus:ring-blue-500 font-medium"
            ></textarea>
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
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg shadow-md"
          >
            Guardar Tarea
          </button>
        </div>
      </form>
    </div>
  );
};
