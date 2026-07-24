import React, { useState } from 'react';
import { BarChartHorizontal, DollarSign, Calendar, Sliders, CheckCircle2, Clock, AlertTriangle, Plus, Pencil, Trash2 } from 'lucide-react';
import { GanttItem, Tower } from '../types';

interface GanttChartViewProps {
  ganttItems: GanttItem[];
  towers: Tower[];
  selectedTowerId: string;
  onUpdateProgress: (itemId: string, newProgress: number) => void;
  onAddGanttItem?: (newItem: GanttItem) => void;
  onUpdateGanttItem?: (updatedItem: GanttItem) => void;
  onDeleteGanttItem?: (itemId: string) => void;
}

export const GanttChartView: React.FC<GanttChartViewProps> = ({
  ganttItems,
  towers,
  selectedTowerId,
  onUpdateProgress,
  onAddGanttItem,
  onUpdateGanttItem,
  onDeleteGanttItem
}) => {
  const [filterSupplier, setFilterSupplier] = useState<string>('ALL');

  // New Gantt Item Modal State
  const [showAddModal, setShowAddModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newTowerId, setNewTowerId] = useState(towers[0]?.id || 'torre_100');
  const [newSupplier, setNewSupplier] = useState('');
  const [newStartDate, setNewStartDate] = useState(new Date().toISOString().split('T')[0]);
  const [newEndDate, setNewEndDate] = useState(new Date().toISOString().split('T')[0]);
  const [newBudget, setNewBudget] = useState(1500);

  // Edit Gantt Item Modal State
  const [editingItem, setEditingItem] = useState<GanttItem | null>(null);

  const filteredItems = ganttItems.filter((item) => {
    if (selectedTowerId !== 'ALL' && item.towerId !== selectedTowerId) return false;
    if (filterSupplier !== 'ALL' && item.supplierName !== filterSupplier) return false;
    return true;
  });

  const uniqueSuppliers = Array.from(new Set(ganttItems.map((g) => g.supplierName)));

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle || !onAddGanttItem) return;

    const tow = towers.find((t) => t.id === newTowerId);

    const itemObj: GanttItem = {
      id: `gantt_${Date.now()}`,
      title: newTitle,
      categoryKey: 'general',
      towerId: newTowerId,
      towerName: tow?.name || 'Torre Residencial',
      supplierName: newSupplier || 'Contratista Registrado',
      startDate: newStartDate,
      endDate: newEndDate,
      progress: 0,
      status: 'en_tiempo',
      budget: Number(newBudget) || 1000
    };

    onAddGanttItem(itemObj);
    setShowAddModal(false);
    setNewTitle('');
    setNewSupplier('');
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem || !onUpdateGanttItem) return;
    onUpdateGanttItem(editingItem);
    setEditingItem(null);
  };

  const getStatusBadge = (status: GanttItem['status']) => {
    switch (status) {
      case 'completado':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'en_tiempo':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'en_riesgo':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'retrasado':
        return 'bg-red-50 text-red-700 border-red-200';
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-5 rounded-xl border border-slate-200 shadow-sm text-slate-900">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <BarChartHorizontal className="w-5 h-5 text-blue-600" />
            Diagrama de Gantt Interactivo y Editable de Servicios Contratados
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Cree, edite o elimine proyectos de contratistas, modifique el avance físico (%) y controle presupuesto ejecutado.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Supplier Filter */}
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-600 font-semibold">Contratista:</span>
            <select
              value={filterSupplier}
              onChange={(e) => setFilterSupplier(e.target.value)}
              className="bg-white border border-slate-300 text-xs text-slate-800 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer font-medium"
            >
              <option value="ALL">Todos los Contratistas</option>
              {uniqueSuppliers.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <button
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg shadow-md transition-all flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            Agregar Servicio Gantt
          </button>
        </div>
      </div>

      {/* Gantt Timeline Container */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-6 text-slate-900">
        <div className="space-y-4">
          {filteredItems.length === 0 ? (
            <div className="bg-white p-12 text-center rounded-xl border border-slate-200 shadow-sm space-y-2">
              <BarChartHorizontal className="w-10 h-10 text-slate-400 mx-auto" />
              <h3 className="text-sm font-bold text-slate-800">No hay servicios en el Diagrama Gantt</h3>
              <p className="text-xs text-slate-500">Haga clic en "Agregar Servicio Gantt" para ingresar un nuevo proyecto.</p>
            </div>
          ) : (
            filteredItems.map((item) => (
              <div
                key={item.id}
                className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3 hover:border-slate-300 transition-all"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-0.5 text-[10px] font-bold rounded uppercase border ${getStatusBadge(item.status)}`}>
                        {item.status.replace('_', ' ')}
                      </span>
                      <span className="text-xs font-bold text-slate-900">{item.title}</span>
                    </div>
                    <p className="text-xs text-slate-500 mt-1 font-medium">
                      🏢 {item.towerName} | 👤 {item.supplierName} | 💵 Presupuesto: ${item.budget.toLocaleString()}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-600 font-mono font-semibold">
                      🗓️ {item.startDate} al {item.endDate}
                    </span>

                    <button
                      onClick={() => setEditingItem(item)}
                      className="p-1.5 text-slate-500 hover:text-blue-600 hover:bg-slate-200 rounded-lg transition-colors"
                      title="Editar Servicio"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>

                    {onDeleteGanttItem && (
                      <button
                        onClick={() => {
                          if (confirm(`¿Borrar el servicio ${item.title}?`)) {
                            onDeleteGanttItem(item.id);
                          }
                        }}
                        className="p-1.5 text-slate-500 hover:text-red-600 hover:bg-slate-200 rounded-lg transition-colors"
                        title="Borrar Servicio"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Progress Slider and Bar */}
                <div className="space-y-1.5">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-700 font-semibold">Avance del Proyecto:</span>
                    <span className="font-bold font-mono text-blue-700">{item.progress}%</span>
                  </div>

                  <div className="w-full bg-slate-200 h-3 rounded-full overflow-hidden p-0.5 border border-slate-300">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        item.progress === 100
                          ? 'bg-emerald-600'
                          : item.progress > 50
                          ? 'bg-blue-600'
                          : 'bg-amber-500'
                      }`}
                      style={{ width: `${item.progress}%` }}
                    ></div>
                  </div>

                  {/* Interactive Progress Control */}
                  <div className="flex items-center gap-3 pt-1">
                    <span className="text-[10px] text-slate-500 font-medium">Ajustar %:</span>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      step="5"
                      value={item.progress}
                      onChange={(e) => onUpdateProgress(item.id, parseInt(e.target.value, 10))}
                      className="w-48 h-1.5 bg-slate-300 rounded-lg appearance-none cursor-pointer accent-blue-600"
                    />
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* ADD GANTT ITEM MODAL */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <form
            onSubmit={handleAddSubmit}
            className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl text-slate-900"
          >
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Plus className="w-5 h-5 text-blue-600" />
              Agregar Servicio / Proyecto al Diagrama Gantt
            </h3>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Nombre del Servicio / Obra</label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="Ej: Pintura Exterior de Fachada Norte"
                  className="w-full bg-white border border-slate-300 text-xs rounded-lg p-2.5 text-slate-800"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Empresa Contratista</label>
                <input
                  type="text"
                  required
                  value={newSupplier}
                  onChange={(e) => setNewSupplier(e.target.value)}
                  placeholder="Ej: Pinturas & Acabados S.A."
                  className="w-full bg-white border border-slate-300 text-xs rounded-lg p-2.5 text-slate-800"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Torre Asignada</label>
                <select
                  value={newTowerId}
                  onChange={(e) => setNewTowerId(e.target.value)}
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
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Fecha Inicio</label>
                  <input
                    type="date"
                    required
                    value={newStartDate}
                    onChange={(e) => setNewStartDate(e.target.value)}
                    className="w-full bg-white border border-slate-300 text-xs rounded-lg p-2.5 text-slate-800"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Fecha Término</label>
                  <input
                    type="date"
                    required
                    value={newEndDate}
                    onChange={(e) => setNewEndDate(e.target.value)}
                    className="w-full bg-white border border-slate-300 text-xs rounded-lg p-2.5 text-slate-800"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Presupuesto ($ USD)</label>
                <input
                  type="number"
                  required
                  value={newBudget}
                  onChange={(e) => setNewBudget(parseFloat(e.target.value) || 0)}
                  className="w-full bg-white border border-slate-300 text-xs rounded-lg p-2.5 text-slate-800"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs rounded-lg font-semibold border border-slate-300"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg shadow-md"
              >
                Guardar Proyecto Gantt
              </button>
            </div>
          </form>
        </div>
      )}

      {/* EDIT GANTT ITEM MODAL */}
      {editingItem && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <form
            onSubmit={handleEditSubmit}
            className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl text-slate-900"
          >
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Pencil className="w-4 h-4 text-blue-600" />
                Editar Servicio Gantt
              </h3>
              <button
                type="button"
                onClick={() => setEditingItem(null)}
                className="text-slate-400 hover:text-slate-600 font-bold"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Título del Servicio</label>
                <input
                  type="text"
                  required
                  value={editingItem.title}
                  onChange={(e) => setEditingItem({ ...editingItem, title: e.target.value })}
                  className="w-full bg-white border border-slate-300 text-xs rounded-lg p-2.5 text-slate-800"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Contratista</label>
                <input
                  type="text"
                  required
                  value={editingItem.supplierName}
                  onChange={(e) => setEditingItem({ ...editingItem, supplierName: e.target.value })}
                  className="w-full bg-white border border-slate-300 text-xs rounded-lg p-2.5 text-slate-800"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Torre Asignada</label>
                <select
                  value={editingItem.towerId}
                  onChange={(e) => {
                    const tow = towers.find((t) => t.id === e.target.value);
                    setEditingItem({
                      ...editingItem,
                      towerId: e.target.value,
                      towerName: tow?.name || editingItem.towerName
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
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Fecha Inicio</label>
                  <input
                    type="date"
                    required
                    value={editingItem.startDate}
                    onChange={(e) => setEditingItem({ ...editingItem, startDate: e.target.value })}
                    className="w-full bg-white border border-slate-300 text-xs rounded-lg p-2.5 text-slate-800"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Fecha Término</label>
                  <input
                    type="date"
                    required
                    value={editingItem.endDate}
                    onChange={(e) => setEditingItem({ ...editingItem, endDate: e.target.value })}
                    className="w-full bg-white border border-slate-300 text-xs rounded-lg p-2.5 text-slate-800"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Estado de Avance</label>
                <select
                  value={editingItem.status}
                  onChange={(e) => setEditingItem({ ...editingItem, status: e.target.value as any })}
                  className="w-full bg-white border border-slate-300 text-xs rounded-lg p-2.5 text-slate-800"
                >
                  <option value="en_tiempo">En Tiempo</option>
                  <option value="en_riesgo">En Riesgo</option>
                  <option value="retrasado">Retrasado</option>
                  <option value="completado">Completado</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Presupuesto ($ USD)</label>
                <input
                  type="number"
                  required
                  value={editingItem.budget}
                  onChange={(e) => setEditingItem({ ...editingItem, budget: parseFloat(e.target.value) || 0 })}
                  className="w-full bg-white border border-slate-300 text-xs rounded-lg p-2.5 text-slate-800"
                />
              </div>
            </div>

            <div className="flex justify-between items-center pt-2 border-t border-slate-100">
              {onDeleteGanttItem ? (
                <button
                  type="button"
                  onClick={() => {
                    if (confirm(`¿Borrar el servicio ${editingItem.title}?`)) {
                      onDeleteGanttItem(editingItem.id);
                      setEditingItem(null);
                    }
                  }}
                  className="px-3 py-1.5 bg-red-50 text-red-700 hover:bg-red-100 text-xs font-semibold rounded-lg border border-red-200 flex items-center gap-1"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Eliminar Servicio
                </button>
              ) : <div />}

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setEditingItem(null)}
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
