import React, { useState } from 'react';
import {
  CalendarDays,
  Plus,
  CheckCircle2,
  Clock,
  AlertCircle,
  RefreshCw,
  Camera,
  Filter,
  Search,
  ExternalLink,
  Zap,
  Repeat,
  Download,
  Calendar,
  Pencil,
  Trash2
} from 'lucide-react';
import { MaintenanceTask, SystemCategory, Tower, UserRole } from '../types';
import { EQUIPMENT_CATEGORIES } from '../data/categories';

interface MaintenancePlannerViewProps {
  tasks: MaintenanceTask[];
  towers: Tower[];
  selectedTowerId: string;
  userRole: UserRole;
  onOpenNewTask: () => void;
  onUpdateTaskStatus: (taskId: string, newStatus: MaintenanceTask['status']) => void;
  onUpdateTask?: (updatedTask: MaintenanceTask) => void;
  onDeleteTask?: (taskId: string) => void;
  onOpenPhotoCapture: (task: MaintenanceTask) => void;
  onAutomateRecurringTasks: () => void;
  onSyncGoogleCalendar: () => void;
}

export const MaintenancePlannerView: React.FC<MaintenancePlannerViewProps> = ({
  tasks,
  towers,
  selectedTowerId,
  userRole,
  onOpenNewTask,
  onUpdateTaskStatus,
  onUpdateTask,
  onDeleteTask,
  onOpenPhotoCapture,
  onAutomateRecurringTasks,
  onSyncGoogleCalendar
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategoryKey, setSelectedCategoryKey] = useState<string>('ALL');
  const [selectedStatus, setSelectedStatus] = useState<string>('ALL');
  const [selectedFrequency, setSelectedFrequency] = useState<string>('ALL');

  // Edit Task Modal State
  const [editingTask, setEditingTask] = useState<MaintenanceTask | null>(null);

  const filteredTasks = tasks.filter((task) => {
    if (selectedTowerId !== 'ALL' && task.towerId !== selectedTowerId) return false;
    if (selectedCategoryKey !== 'ALL' && task.categoryKey !== selectedCategoryKey) return false;
    if (selectedStatus !== 'ALL' && task.status !== selectedStatus) return false;
    if (selectedFrequency !== 'ALL' && task.frequency !== selectedFrequency) return false;
    if (
      searchQuery &&
      !task.title.toLowerCase().includes(searchQuery.toLowerCase()) &&
      !task.assignedTo.toLowerCase().includes(searchQuery.toLowerCase())
    ) {
      return false;
    }
    return true;
  });

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTask || !onUpdateTask) return;
    onUpdateTask(editingTask);
    setEditingTask(null);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner & Control Actions */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-5 rounded-xl border border-slate-200 shadow-sm text-slate-900">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <CalendarDays className="w-5 h-5 text-blue-600" />
            Plan de Mantenimiento Mes a Mes Editable
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Registro completo de frecuencias preventivas. Modifique o elimine tareas en cualquier momento.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={onAutomateRecurringTasks}
            className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold rounded-lg border border-slate-300 flex items-center gap-1.5 transition-all shadow-sm"
            title="Generar tareas del próximo mes basándose en la frecuencia configurada"
          >
            <Repeat className="w-4 h-4 text-blue-600" />
            Automatizar Tareas Recurrentes
          </button>

          <button
            onClick={onSyncGoogleCalendar}
            className="px-3.5 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-semibold rounded-lg border border-emerald-200 flex items-center gap-1.5 transition-all shadow-sm"
          >
            <Calendar className="w-4 h-4 text-emerald-600" />
            Sincronizar Google Calendar
          </button>

          {userRole !== 'cliente' && (
            <button
              onClick={onOpenNewTask}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg shadow-md transition-all flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              Nueva Tarea
            </button>
          )}
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm text-slate-900 space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {/* Search Box */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Buscar servicio o técnico..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white border border-slate-300 text-xs rounded-lg pl-9 pr-3 py-2 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Category Filter */}
          <select
            value={selectedCategoryKey}
            onChange={(e) => setSelectedCategoryKey(e.target.value)}
            className="bg-white border border-slate-300 text-xs text-slate-800 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer font-medium"
          >
            <option value="ALL">Todas las Categorías (36)</option>
            {EQUIPMENT_CATEGORIES.map((cat) => (
              <option key={cat.key} value={cat.key}>
                {cat.name}
              </option>
            ))}
          </select>

          {/* Status Filter */}
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="bg-white border border-slate-300 text-xs text-slate-800 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer font-medium"
          >
            <option value="ALL">Todos los Estados</option>
            <option value="pendiente">Pendiente</option>
            <option value="en_proceso">En Proceso</option>
            <option value="completado">Completado</option>
          </select>

          {/* Frequency Filter */}
          <select
            value={selectedFrequency}
            onChange={(e) => setSelectedFrequency(e.target.value)}
            className="bg-white border border-slate-300 text-xs text-slate-800 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer font-medium"
          >
            <option value="ALL">Todas las Frecuencias</option>
            <option value="Semanal">Semanal</option>
            <option value="Mensual">Mensual</option>
            <option value="Trimestral">Trimestral</option>
            <option value="Semestral">Semestral</option>
            <option value="Anual">Anual</option>
          </select>

          {/* Clear Filters Button */}
          <button
            onClick={() => {
              setSearchQuery('');
              setSelectedCategoryKey('ALL');
              setSelectedStatus('ALL');
              setSelectedFrequency('ALL');
            }}
            className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs rounded-lg px-3 py-2 font-semibold border border-slate-300 transition-colors shadow-sm"
          >
            Limpiar Filtros
          </button>
        </div>
      </div>

      {/* Task List Grid */}
      <div className="space-y-3">
        {filteredTasks.length === 0 ? (
          <div className="bg-white p-12 text-center rounded-xl border border-slate-200 shadow-sm space-y-3">
            <Filter className="w-10 h-10 text-slate-400 mx-auto" />
            <h3 className="text-sm font-bold text-slate-800">No se encontraron tareas con los filtros aplicados</h3>
            <p className="text-xs text-slate-500">Prueba cambiando la torre o los criterios de búsqueda.</p>
          </div>
        ) : (
          filteredTasks.map((task) => (
            <div
              key={task.id}
              className={`p-4 rounded-xl border transition-all ${
                task.status === 'completado'
                  ? 'bg-slate-50/80 border-slate-200 text-slate-700'
                  : 'bg-white border-slate-200 text-slate-900 shadow-sm hover:border-slate-300'
              }`}
            >
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div className="space-y-1.5 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    {/* Status Badge */}
                    <span
                      className={`px-2.5 py-0.5 text-[10px] font-bold rounded-full uppercase ${
                        task.status === 'completado'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : task.status === 'en_proceso'
                          ? 'bg-blue-50 text-blue-700 border border-blue-200'
                          : 'bg-amber-50 text-amber-700 border border-amber-200'
                      }`}
                    >
                      {task.status === 'completado'
                        ? 'Completado'
                        : task.status === 'en_proceso'
                        ? 'En Proceso'
                        : 'Pendiente'}
                    </span>

                    {/* Frequency */}
                    <span className="px-2 py-0.5 text-[10px] font-semibold bg-slate-100 text-slate-700 rounded border border-slate-200">
                      📅 {task.frequency}
                    </span>

                    {/* ClickUp Badge */}
                    {task.clickupTaskId && (
                      <span className="px-2 py-0.5 text-[10px] font-mono bg-purple-50 text-purple-700 rounded border border-purple-200 flex items-center gap-1 font-semibold">
                        ClickUp: {task.clickupStatus || 'Sincronizado'}
                      </span>
                    )}

                    {/* Tower Name */}
                    <span className="text-xs text-slate-500 font-semibold">📍 {task.towerName}</span>
                  </div>

                  <h3 className="text-sm font-bold text-slate-900">{task.title}</h3>
                  <p className="text-xs text-slate-500 font-medium">{task.categoryName}</p>

                  <div className="flex flex-wrap items-center gap-x-4 text-[11px] text-slate-500 pt-1 font-medium">
                    <span>🗓️ Programado: {task.scheduledDate}</span>
                    <span>👤 Asignado: <strong className="text-slate-800">{task.assignedTo}</strong></span>
                    <span>💵 Costo Est.: ${task.costEstimate}</span>
                    {task.photos.length > 0 && (
                      <span className="text-emerald-700 font-bold flex items-center gap-1">
                        📸 {task.photos.length} Fotos adjuntas
                      </span>
                    )}
                  </div>
                </div>

                {/* Right Action Controls */}
                <div className="flex items-center gap-2 shrink-0 pt-2 md:pt-0 border-t md:border-t-0 border-slate-200">
                  {/* Photo Capture Trigger */}
                  <button
                    onClick={() => onOpenPhotoCapture(task)}
                    className="px-3 py-1.5 bg-slate-50 hover:bg-slate-100 text-slate-800 text-xs font-semibold rounded-lg border border-slate-300 flex items-center gap-1 transition-all shadow-sm"
                    title="Tomar fotografía o subir evidencia"
                  >
                    <Camera className="w-3.5 h-3.5 text-blue-600" />
                    <span>Fotos ({task.photos.length})</span>
                  </button>

                  {/* Status Switcher Dropdown */}
                  {userRole !== 'cliente' && (
                    <select
                      value={task.status}
                      onChange={(e) => onUpdateTaskStatus(task.id, e.target.value as any)}
                      className="bg-white border border-slate-300 text-xs text-slate-800 rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer font-semibold shadow-sm"
                    >
                      <option value="pendiente">Pendiente</option>
                      <option value="en_proceso">En Proceso</option>
                      <option value="completado">Completado</option>
                    </select>
                  )}

                  {userRole !== 'cliente' && (
                    <>
                      <button
                        onClick={() => setEditingTask(task)}
                        className="p-1.5 text-slate-500 hover:text-blue-600 hover:bg-slate-100 rounded-lg transition-colors"
                        title="Editar Tarea"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>

                      {onDeleteTask && (
                        <button
                          onClick={() => {
                            if (confirm(`¿Borrar la tarea ${task.title}?`)) {
                              onDeleteTask(task.id);
                            }
                          }}
                          className="p-1.5 text-slate-500 hover:text-red-600 hover:bg-slate-100 rounded-lg transition-colors"
                          title="Borrar Tarea"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* EDIT TASK MODAL */}
      {editingTask && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <form
            onSubmit={handleEditSubmit}
            className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl text-slate-900"
          >
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Pencil className="w-4 h-4 text-blue-600" />
                Editar Tarea del Plan de Mantenimiento
              </h3>
              <button
                type="button"
                onClick={() => setEditingTask(null)}
                className="text-slate-400 hover:text-slate-600 font-bold"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Título de la Tarea</label>
                <input
                  type="text"
                  required
                  value={editingTask.title}
                  onChange={(e) => setEditingTask({ ...editingTask, title: e.target.value })}
                  className="w-full bg-white border border-slate-300 text-xs rounded-lg p-2.5 text-slate-800"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Torre Asignada</label>
                <select
                  value={editingTask.towerId}
                  onChange={(e) => {
                    const tow = towers.find((t) => t.id === e.target.value);
                    setEditingTask({
                      ...editingTask,
                      towerId: e.target.value,
                      towerName: tow?.name || editingTask.towerName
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

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Frecuencia</label>
                  <select
                    value={editingTask.frequency}
                    onChange={(e) => setEditingTask({ ...editingTask, frequency: e.target.value as any })}
                    className="w-full bg-white border border-slate-300 text-xs rounded-lg p-2.5 text-slate-800"
                  >
                    <option value="Semanal">Semanal</option>
                    <option value="Mensual">Mensual</option>
                    <option value="Trimestral">Trimestral</option>
                    <option value="Semestral">Semestral</option>
                    <option value="Anual">Anual</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Estado</label>
                  <select
                    value={editingTask.status}
                    onChange={(e) => setEditingTask({ ...editingTask, status: e.target.value as any })}
                    className="w-full bg-white border border-slate-300 text-xs rounded-lg p-2.5 text-slate-800"
                  >
                    <option value="pendiente">Pendiente</option>
                    <option value="en_proceso">En Proceso</option>
                    <option value="completado">Completado</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Fecha Programada</label>
                  <input
                    type="date"
                    required
                    value={editingTask.scheduledDate}
                    onChange={(e) => setEditingTask({ ...editingTask, scheduledDate: e.target.value })}
                    className="w-full bg-white border border-slate-300 text-xs rounded-lg p-2.5 text-slate-800"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Costo Estimado ($)</label>
                  <input
                    type="number"
                    value={editingTask.costEstimate}
                    onChange={(e) => setEditingTask({ ...editingTask, costEstimate: parseFloat(e.target.value) || 0 })}
                    className="w-full bg-white border border-slate-300 text-xs rounded-lg p-2.5 text-slate-800"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Técnico / Proveedor Asignado</label>
                <input
                  type="text"
                  required
                  value={editingTask.assignedTo}
                  onChange={(e) => setEditingTask({ ...editingTask, assignedTo: e.target.value })}
                  className="w-full bg-white border border-slate-300 text-xs rounded-lg p-2.5 text-slate-800"
                />
              </div>
            </div>

            <div className="flex justify-between items-center pt-2 border-t border-slate-100">
              {onDeleteTask ? (
                <button
                  type="button"
                  onClick={() => {
                    if (confirm(`¿Borrar la tarea ${editingTask.title}?`)) {
                      onDeleteTask(editingTask.id);
                      setEditingTask(null);
                    }
                  }}
                  className="px-3 py-1.5 bg-red-50 text-red-700 hover:bg-red-100 text-xs font-semibold rounded-lg border border-red-200 flex items-center gap-1"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Eliminar Tarea
                </button>
              ) : <div />}

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setEditingTask(null)}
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
    </div>
  );
};
