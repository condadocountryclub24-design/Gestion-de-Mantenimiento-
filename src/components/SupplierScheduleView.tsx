import React, { useState } from 'react';
import {
  Users2,
  Plus,
  Calendar as CalendarIcon,
  Clock,
  Send,
  Mail,
  CheckCircle2,
  Phone,
  Building,
  Pencil,
  Trash2,
  ChevronLeft,
  ChevronRight,
  List
} from 'lucide-react';
import { SupplierVisit, Tower, UserRole } from '../types';

interface SupplierScheduleViewProps {
  visits: SupplierVisit[];
  towers: Tower[];
  selectedTowerId: string;
  userRole: UserRole;
  onOpenNewVisitModal: (defaultDate?: string) => void;
  onSendEmailNotification: (visit: SupplierVisit) => void;
  onUpdateVisit?: (updatedVisit: SupplierVisit) => void;
  onDeleteVisit?: (visitId: string) => void;
}

export const SupplierScheduleView: React.FC<SupplierScheduleViewProps> = ({
  visits,
  towers,
  selectedTowerId,
  userRole,
  onOpenNewVisitModal,
  onSendEmailNotification,
  onUpdateVisit,
  onDeleteVisit
}) => {
  const [viewMode, setViewMode] = useState<'lista' | 'calendario'>('calendario');

  // Calendar Month State (Defaults to Current Month / Year or July 2026)
  const [currentDate, setCurrentDate] = useState(() => new Date());

  // Edit Visit Modal State
  const [editingVisit, setEditingVisit] = useState<SupplierVisit | null>(null);

  const filteredVisits = visits.filter((v) => {
    if (selectedTowerId !== 'ALL' && v.towerId !== selectedTowerId) return false;
    return true;
  });

  // Calendar Calculation Helpers
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const monthNames = [
    'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
    'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
  ];

  const firstDayOfMonth = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const prevMonth = () => setCurrentDate(new Date(year, month - 1, 1));
  const nextMonth = () => setCurrentDate(new Date(year, month + 1, 1));

  const formatDayString = (dayNumber: number) => {
    const mStr = String(month + 1).padStart(2, '0');
    const dStr = String(dayNumber).padStart(2, '0');
    return `${year}-${mStr}-${dStr}`;
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingVisit || !onUpdateVisit) return;
    onUpdateVisit(editingVisit);
    setEditingVisit(null);
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-5 rounded-xl border border-slate-200 shadow-sm text-slate-900">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <Users2 className="w-5 h-5 text-blue-600" />
            Cronograma de Visitas de Proveedores y Notificaciones
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Calendario interactivo de ingresos de contratistas, técnicos de especialidad y recordatorios por correo.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* View Toggle */}
          <div className="flex bg-slate-100 p-1 rounded-lg border border-slate-200">
            <button
              onClick={() => setViewMode('calendario')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md flex items-center gap-1.5 transition-all ${
                viewMode === 'calendario' ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <CalendarIcon className="w-3.5 h-3.5" />
              Vista Calendario
            </button>
            <button
              onClick={() => setViewMode('lista')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md flex items-center gap-1.5 transition-all ${
                viewMode === 'lista' ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <List className="w-3.5 h-3.5" />
              Vista Lista ({filteredVisits.length})
            </button>
          </div>

          {userRole !== 'cliente' && (
            <button
              onClick={() => onOpenNewVisitModal()}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg shadow-md transition-all flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              Agendar Visita
            </button>
          )}
        </div>
      </div>

      {/* CALENDAR VIEW MODE */}
      {viewMode === 'calendario' && (
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          {/* Calendar Header Navigation */}
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div className="flex items-center gap-3">
              <h3 className="text-lg font-bold text-slate-900">
                {monthNames[month]} {year}
              </h3>
              <span className="text-xs text-slate-500 font-medium">
                ({filteredVisits.length} visitas programadas)
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={prevMonth}
                className="p-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg text-slate-700"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={() => setCurrentDate(new Date())}
                className="px-3 py-1.5 text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg"
              >
                Hoy
              </button>
              <button
                onClick={nextMonth}
                className="p-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg text-slate-700"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Days of Week Header */}
          <div className="grid grid-cols-7 gap-1 text-center font-semibold text-xs text-slate-500 pb-2 border-b border-slate-100">
            <div>Dom</div>
            <div>Lun</div>
            <div>Mar</div>
            <div>Mié</div>
            <div>Jue</div>
            <div>Vie</div>
            <div>Sáb</div>
          </div>

          {/* Calendar Grid */}
          <div className="grid grid-cols-7 gap-1.5">
            {/* Empty Offset Cells */}
            {Array.from({ length: firstDayOfMonth }).map((_, i) => (
              <div key={`empty_${i}`} className="min-h-[100px] bg-slate-50/50 rounded-xl border border-slate-100/50 p-2 opacity-30" />
            ))}

            {/* Day Cells */}
            {Array.from({ length: daysInMonth }).map((_, idx) => {
              const dayNum = idx + 1;
              const dateStr = formatDayString(dayNum);
              const dayVisits = filteredVisits.filter((v) => v.visitDate === dateStr);

              const isToday =
                new Date().getDate() === dayNum &&
                new Date().getMonth() === month &&
                new Date().getFullYear() === year;

              return (
                <div
                  key={dayNum}
                  onClick={() => userRole !== 'cliente' && onOpenNewVisitModal(dateStr)}
                  className={`min-h-[110px] p-2 rounded-xl border transition-all flex flex-col justify-between cursor-pointer group ${
                    isToday
                      ? 'bg-blue-50/40 border-blue-300 shadow-sm'
                      : 'bg-white border-slate-200 hover:border-blue-400 hover:shadow-md'
                  }`}
                >
                  <div className="flex justify-between items-center">
                    <span
                      className={`text-xs font-bold rounded-full w-6 h-6 flex items-center justify-center ${
                        isToday ? 'bg-blue-600 text-white' : 'text-slate-700 group-hover:text-blue-600'
                      }`}
                    >
                      {dayNum}
                    </span>

                    {userRole !== 'cliente' && (
                      <span className="text-[10px] text-blue-600 font-semibold opacity-0 group-hover:opacity-100 transition-opacity">
                        + Agendar
                      </span>
                    )}
                  </div>

                  {/* Visit Badges */}
                  <div className="space-y-1 mt-1 overflow-y-auto max-h-20">
                    {dayVisits.map((visit) => (
                      <div
                        key={visit.id}
                        onClick={(e) => {
                          e.stopPropagation();
                          setEditingVisit(visit);
                        }}
                        className="p-1.5 bg-blue-100 hover:bg-blue-200 border border-blue-300 rounded-md text-[10px] space-y-0.5 text-blue-900 transition-all font-medium"
                      >
                        <div className="font-bold truncate">🏢 {visit.companyName}</div>
                        <div className="truncate text-slate-700">🔧 {visit.serviceType}</div>
                        <div className="text-[9px] text-blue-700 font-mono">⏰ {visit.visitTime} ({visit.towerName})</div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* LIST VIEW MODE */}
      {viewMode === 'lista' && (
        <div className="space-y-3">
          {filteredVisits.length === 0 ? (
            <div className="bg-white p-12 text-center rounded-xl border border-slate-200 shadow-sm space-y-2">
              <Users2 className="w-10 h-10 text-slate-400 mx-auto" />
              <h3 className="text-sm font-bold text-slate-800">No hay visitas de proveedores agendadas</h3>
            </div>
          ) : (
            filteredVisits.map((visit) => (
              <div
                key={visit.id}
                className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4 hover:border-slate-300 transition-all text-slate-900"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-0.5 text-[10px] font-bold bg-blue-50 text-blue-700 rounded border border-blue-200">
                      🏢 {visit.companyName}
                    </span>
                    <span className="px-2.5 py-0.5 text-[10px] font-semibold bg-slate-100 text-slate-700 rounded border border-slate-200">
                      📍 {visit.towerName}
                    </span>
                    {visit.emailNotificationSent && (
                      <span className="px-2.5 py-0.5 text-[10px] font-bold bg-emerald-50 text-emerald-700 rounded border border-emerald-200 flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" />
                        Correo Enviado
                      </span>
                    )}
                  </div>

                  <h3 className="text-sm font-bold text-slate-900">{visit.serviceType}</h3>

                  <div className="flex flex-wrap gap-x-4 text-[11px] text-slate-500 font-medium">
                    <span>👤 Técnico: <strong className="text-slate-800">{visit.supplierName}</strong></span>
                    <span>✉️ Email: {visit.contactEmail}</span>
                    <span>📞 Tel: {visit.contactPhone}</span>
                  </div>

                  {visit.notes && <p className="text-xs text-slate-600 bg-slate-50 p-2 rounded-lg mt-1 border border-slate-200">{visit.notes}</p>}
                </div>

                {/* Date & Actions */}
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 shrink-0 pt-2 md:pt-0 border-t md:border-t-0 border-slate-200">
                  <div className="text-right sm:text-left">
                    <p className="text-xs font-bold text-blue-700 font-mono">
                      🗓️ {visit.visitDate} @ {visit.visitTime}
                    </p>
                    <p className="text-[10px] text-slate-500 font-medium">Duración est.: {visit.durationHours} hrs</p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => onSendEmailNotification(visit)}
                      className="px-3 py-1.5 bg-slate-50 hover:bg-slate-100 text-slate-800 text-xs font-semibold rounded-lg border border-slate-300 flex items-center gap-1.5 transition-all shadow-sm"
                      title="Enviar correo"
                    >
                      <Send className="w-3.5 h-3.5 text-blue-600" />
                      <span>Notificar</span>
                    </button>

                    {userRole !== 'cliente' && (
                      <>
                        <button
                          onClick={() => setEditingVisit(visit)}
                          className="p-2 text-slate-500 hover:text-blue-600 hover:bg-slate-100 rounded-lg transition-colors"
                          title="Editar Visita"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>

                        {onDeleteVisit && (
                          <button
                            onClick={() => {
                              if (confirm(`¿Eliminar la visita de ${visit.supplierName} (${visit.companyName})?`)) {
                                onDeleteVisit(visit.id);
                              }
                            }}
                            className="p-2 text-slate-500 hover:text-red-600 hover:bg-slate-100 rounded-lg transition-colors"
                            title="Borrar Visita"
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
      )}

      {/* EDIT VISIT MODAL */}
      {editingVisit && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <form
            onSubmit={handleEditSubmit}
            className="bg-white border border-slate-200 rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl text-slate-900"
          >
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Pencil className="w-4 h-4 text-blue-600" />
                Editar Visita de Proveedor / Contratista
              </h3>
              <button
                type="button"
                onClick={() => setEditingVisit(null)}
                className="text-slate-400 hover:text-slate-600 font-bold"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Nombre del Técnico</label>
                <input
                  type="text"
                  required
                  value={editingVisit.supplierName}
                  onChange={(e) => setEditingVisit({ ...editingVisit, supplierName: e.target.value })}
                  className="w-full bg-white border border-slate-300 text-xs rounded-lg p-2.5 text-slate-800"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Empresa Contratista</label>
                <input
                  type="text"
                  required
                  value={editingVisit.companyName}
                  onChange={(e) => setEditingVisit({ ...editingVisit, companyName: e.target.value })}
                  className="w-full bg-white border border-slate-300 text-xs rounded-lg p-2.5 text-slate-800"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Servicio Contratado</label>
                <input
                  type="text"
                  required
                  value={editingVisit.serviceType}
                  onChange={(e) => setEditingVisit({ ...editingVisit, serviceType: e.target.value })}
                  className="w-full bg-white border border-slate-300 text-xs rounded-lg p-2.5 text-slate-800"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Torre Asignada</label>
                <select
                  value={editingVisit.towerId}
                  onChange={(e) => {
                    const tow = towers.find((t) => t.id === e.target.value);
                    setEditingVisit({
                      ...editingVisit,
                      towerId: e.target.value,
                      towerName: tow?.name || editingVisit.towerName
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
                <label className="block text-xs font-semibold text-slate-700 mb-1">Fecha de Visita</label>
                <input
                  type="date"
                  required
                  value={editingVisit.visitDate}
                  onChange={(e) => setEditingVisit({ ...editingVisit, visitDate: e.target.value })}
                  className="w-full bg-white border border-slate-300 text-xs rounded-lg p-2.5 text-slate-800"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Hora de Ingreso</label>
                <input
                  type="time"
                  required
                  value={editingVisit.visitTime}
                  onChange={(e) => setEditingVisit({ ...editingVisit, visitTime: e.target.value })}
                  className="w-full bg-white border border-slate-300 text-xs rounded-lg p-2.5 text-slate-800"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Correo Electrónico</label>
                <input
                  type="email"
                  required
                  value={editingVisit.contactEmail}
                  onChange={(e) => setEditingVisit({ ...editingVisit, contactEmail: e.target.value })}
                  className="w-full bg-white border border-slate-300 text-xs rounded-lg p-2.5 text-slate-800"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Teléfono</label>
                <input
                  type="text"
                  value={editingVisit.contactPhone}
                  onChange={(e) => setEditingVisit({ ...editingVisit, contactPhone: e.target.value })}
                  className="w-full bg-white border border-slate-300 text-xs rounded-lg p-2.5 text-slate-800"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Notas u Observaciones de Ingreso</label>
              <textarea
                rows={2}
                value={editingVisit.notes || ''}
                onChange={(e) => setEditingVisit({ ...editingVisit, notes: e.target.value })}
                className="w-full bg-white border border-slate-300 text-xs rounded-lg p-2 text-slate-800"
              ></textarea>
            </div>

            <div className="flex justify-between items-center pt-2 border-t border-slate-100">
              {onDeleteVisit ? (
                <button
                  type="button"
                  onClick={() => {
                    if (confirm(`¿Borrar la visita de ${editingVisit.supplierName}?`)) {
                      onDeleteVisit(editingVisit.id);
                      setEditingVisit(null);
                    }
                  }}
                  className="px-3 py-1.5 bg-red-50 text-red-700 hover:bg-red-100 text-xs font-semibold rounded-lg border border-red-200 flex items-center gap-1"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Eliminar Visita
                </button>
              ) : <div />}

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setEditingVisit(null)}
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
