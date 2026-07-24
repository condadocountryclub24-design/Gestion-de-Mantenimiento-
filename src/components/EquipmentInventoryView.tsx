import React, { useState } from 'react';
import {
  Wrench,
  Search,
  Filter,
  Plus,
  Building2,
  Shield,
  Phone,
  Mail,
  Calendar,
  Clock,
  QrCode,
  FileText,
  AlertOctagon,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  ExternalLink,
  ChevronRight,
  ArrowLeft,
  Printer,
  Download,
  Boxes,
  Camera,
  Layers,
  FileCheck,
  UserCheck,
  MessageSquare,
  Edit,
  Trash2,
  FileSpreadsheet
} from 'lucide-react';
import { EquipmentItem, Tower, MaintenanceTask, EquipmentFailure, SupplierVisit, EquipmentNote } from '../types';
import { EQUIPMENT_CATEGORIES } from '../data/categories';
import { QRCodeSVG } from 'qrcode.react';
import { BulkImportEquipmentModal } from './BulkImportEquipmentModal';
import { EquipmentMaintenanceChart } from './EquipmentMaintenanceChart';
import { exportEquipmentInventoryToExcel, exportInventoryAndFailuresToExcel } from '../utils/excelExporter';

interface EquipmentInventoryViewProps {
  equipmentList: EquipmentItem[];
  towers: Tower[];
  tasks: MaintenanceTask[];
  failures: EquipmentFailure[];
  visits: SupplierVisit[];
  selectedTowerId: string;
  onAddEquipment: () => void;
  onEditEquipment: (equipment: EquipmentItem) => void;
  onDeleteEquipment: (equipmentId: string) => void;
  onAddEquipmentNote: (equipmentId: string, note: EquipmentNote) => void;
  onOpenNewFailureForEquipment: (towerId: string, categoryKey: string, equipmentName: string) => void;
  onOpenNewTaskForEquipment: (towerId: string, categoryKey: string, equipmentName: string) => void;
  onOpenQRModalForEquipment: (equipment: EquipmentItem) => void;
  onBulkImportEquipment?: (newItems: EquipmentItem[]) => void;
}

export const EquipmentInventoryView: React.FC<EquipmentInventoryViewProps> = ({
  equipmentList,
  towers,
  tasks,
  failures,
  visits,
  selectedTowerId,
  onAddEquipment,
  onEditEquipment,
  onDeleteEquipment,
  onAddEquipmentNote,
  onOpenNewFailureForEquipment,
  onOpenNewTaskForEquipment,
  onOpenQRModalForEquipment,
  onBulkImportEquipment
}) => {
  // Selected equipment for "Hoja de Vida" detail view
  const [activeEquipmentId, setActiveEquipmentId] = useState<string | null>(null);

  // Bulk import modal state
  const [showBulkImportModal, setShowBulkImportModal] = useState(false);

  // Search & Filter state
  const [searchTerm, setSearchTerm] = useState('');
  const [filterTower, setFilterTower] = useState('all');
  const [filterCategory, setFilterCategory] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');

  // Note form state
  const [newNoteText, setNewNoteText] = useState('');
  const [newNoteType, setNewNoteType] = useState<EquipmentNote['type']>('mantenimiento');
  const [newNoteAuthor, setNewNoteAuthor] = useState('Ing. Residente');

  // Filter logic
  const filteredEquipment = equipmentList.filter((eq) => {
    const matchesSearch =
      eq.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      eq.brand.toLowerCase().includes(searchTerm.toLowerCase()) ||
      eq.model.toLowerCase().includes(searchTerm.toLowerCase()) ||
      eq.maintenanceCompany.toLowerCase().includes(searchTerm.toLowerCase()) ||
      eq.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (eq.serialNumber && eq.serialNumber.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesTower =
      filterTower === 'all'
        ? selectedTowerId === 'all' || eq.towerId === selectedTowerId
        : eq.towerId === filterTower;

    const matchesCategory = filterCategory === 'all' || eq.categoryKey === filterCategory;
    const matchesStatus = filterStatus === 'all' || eq.status === filterStatus;

    return matchesSearch && matchesTower && matchesCategory && matchesStatus;
  });

  // Active equipment object for Hoja de Vida
  const activeEquipment = equipmentList.find((e) => e.id === activeEquipmentId);

  // Related history for active equipment
  const activeEquipmentTasks = activeEquipment
    ? tasks.filter(
        (t) =>
          t.towerId === activeEquipment.towerId &&
          (t.title.toLowerCase().includes(activeEquipment.name.toLowerCase()) ||
            t.categoryKey === activeEquipment.categoryKey)
      )
    : [];

  const activeEquipmentFailures = activeEquipment
    ? failures.filter(
        (f) =>
          f.towerId === activeEquipment.towerId &&
          (f.equipmentName.toLowerCase().includes(activeEquipment.name.toLowerCase()) ||
            f.categoryKey === activeEquipment.categoryKey)
      )
    : [];

  const activeEquipmentVisits = activeEquipment
    ? visits.filter(
        (v) =>
          v.towerId === activeEquipment.towerId &&
          (v.companyName.toLowerCase().includes(activeEquipment.maintenanceCompany.toLowerCase()) ||
            v.categoryKey === activeEquipment.categoryKey)
      )
    : [];

  // KPIs
  const totalEquipments = equipmentList.length;
  const operativeCount = equipmentList.filter((e) => e.status === 'operativo').length;
  const maintenanceCount = equipmentList.filter((e) => e.status === 'en_mantenimiento').length;
  const failureCount = equipmentList.filter((e) => e.status === 'con_falla' || e.status === 'fuera_de_servicio').length;
  const operativePercentage = totalEquipments > 0 ? Math.round((operativeCount / totalEquipments) * 100) : 100;

  // Unique Maintenance Companies
  const maintenanceCompanies = Array.from(new Set(equipmentList.map((e) => e.maintenanceCompany)));

  // Status Badge Helper
  const getStatusBadge = (status: EquipmentItem['status']) => {
    switch (status) {
      case 'operativo':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
            <CheckCircle2 className="w-3.5 h-3.5" /> Operativo
          </span>
        );
      case 'en_mantenimiento':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-blue-50 text-blue-700 border border-blue-200">
            <Clock className="w-3.5 h-3.5" /> En Mantenimiento
          </span>
        );
      case 'con_falla':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
            <AlertTriangle className="w-3.5 h-3.5" /> Con Falla Técnica
          </span>
        );
      case 'fuera_de_servicio':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
            <XCircle className="w-3.5 h-3.5" /> Fuera de Servicio
          </span>
        );
    }
  };

  // Add Note Handler
  const handleAddNoteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeEquipment || !newNoteText.trim()) return;

    const newNote: EquipmentNote = {
      id: `note_${Date.now()}`,
      date: new Date().toISOString().split('T')[0],
      author: newNoteAuthor.trim() || 'Administración',
      text: newNoteText.trim(),
      type: newNoteType
    };

    onAddEquipmentNote(activeEquipment.id, newNote);
    setNewNoteText('');
  };

  // Printable Hoja de Vida Window
  const handlePrintHojaDeVida = () => {
    if (!activeEquipment) return;
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* IF A SPECIFIC HOJA DE VIDA IS SELECTED, SHOW THE HOJA DE VIDA VIEW */}
      {activeEquipment ? (
        <div className="space-y-6 animate-fadeIn">
          {/* Top Navigation Back Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
            <button
              onClick={() => setActiveEquipmentId(null)}
              className="inline-flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-all cursor-pointer w-fit"
            >
              <ArrowLeft className="w-4 h-4" /> Volver al Inventario de Equipos
            </button>

            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={handlePrintHojaDeVida}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-800 text-white hover:bg-slate-900 transition-all cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" /> Imprimir Hoja de Vida
              </button>

              <button
                onClick={() => onOpenQRModalForEquipment(activeEquipment)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-purple-600 text-white hover:bg-purple-700 transition-all cursor-pointer"
              >
                <QrCode className="w-3.5 h-3.5" /> Ver / Imprimir Etiqueta QR
              </button>

              <button
                onClick={() =>
                  onOpenNewFailureForEquipment(
                    activeEquipment.towerId,
                    activeEquipment.categoryKey,
                    activeEquipment.name
                  )
                }
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-rose-600 text-white hover:bg-rose-700 transition-all cursor-pointer"
              >
                <AlertOctagon className="w-3.5 h-3.5" /> Reportar Falla
              </button>

              <button
                onClick={() =>
                  onOpenNewTaskForEquipment(
                    activeEquipment.towerId,
                    activeEquipment.categoryKey,
                    activeEquipment.name
                  )
                }
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-blue-600 text-white hover:bg-blue-700 transition-all cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Programar Mantenimiento
              </button>

              <button
                onClick={() => onEditEquipment(activeEquipment)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-100 text-slate-800 hover:bg-slate-200 transition-all cursor-pointer"
              >
                <Edit className="w-3.5 h-3.5" /> Editar Ficha
              </button>

              <button
                onClick={() => {
                  onDeleteEquipment(activeEquipment.id);
                  setActiveEquipmentId(null);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-red-600 text-white hover:bg-red-700 transition-all cursor-pointer"
                title="Eliminar este equipo del inventario"
              >
                <Trash2 className="w-3.5 h-3.5" /> Eliminar Equipo
              </button>
            </div>
          </div>

          {/* Equipment Header Banner */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm overflow-hidden relative">
            <div className="flex flex-col lg:flex-row gap-6 items-start lg:items-center justify-between">
              <div className="flex flex-col sm:flex-row gap-5 items-start sm:items-center">
                <img
                  src={activeEquipment.photoUrl}
                  alt={activeEquipment.name}
                  className="w-28 h-28 sm:w-36 sm:h-36 object-cover rounded-2xl border-2 border-slate-100 shadow-md shrink-0"
                />
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-1 bg-slate-900 text-white text-[10px] font-mono font-bold rounded-lg tracking-wider">
                      {activeEquipment.code}
                    </span>
                    <span className="px-2.5 py-1 bg-blue-50 text-blue-700 border border-blue-200 text-[10px] font-bold rounded-lg">
                      {activeEquipment.categoryName}
                    </span>
                    <span className="px-2.5 py-1 bg-slate-100 text-slate-700 text-[10px] font-bold rounded-lg flex items-center gap-1">
                      <Building2 className="w-3 h-3 text-blue-600" /> {activeEquipment.towerName}
                    </span>
                  </div>

                  <h1 className="text-xl sm:text-2xl font-black text-slate-900 leading-tight">
                    {activeEquipment.name}
                  </h1>

                  <p className="text-xs text-slate-600 font-bold flex items-center gap-2">
                    <span className="text-purple-700">Marca: {activeEquipment.brand}</span>
                    <span className="text-slate-300">•</span>
                    <span className="text-slate-700">Modelo: {activeEquipment.model}</span>
                  </p>

                  <div className="pt-1 flex items-center gap-3">
                    {getStatusBadge(activeEquipment.status)}
                    <span className="text-xs text-slate-500 font-medium">
                      Ubicación: <strong className="text-slate-800">{activeEquipment.locationDetails}</strong>
                    </span>
                  </div>
                </div>
              </div>

              {/* QR Code Card */}
              <div className="bg-slate-50 border border-slate-200 p-3.5 rounded-2xl flex items-center gap-4 shrink-0 shadow-inner">
                <QRCodeSVG
                  value={`HOJA_VIDA:${activeEquipment.code}|ID:${activeEquipment.id}|EQ:${activeEquipment.name}`}
                  size={80}
                  level="M"
                />
                <div className="space-y-1 text-left">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-purple-700 block">
                    Etiqueta QR Única
                  </span>
                  <p className="text-[11px] font-bold text-slate-900">{activeEquipment.code}</p>
                  <p className="text-[10px] text-slate-500 max-w-[140px] leading-tight">
                    Escanee con la cámara de su móvil para acceder directamente a esta Ficha Técnica.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Main 2-Column Section */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* COLUMN 1: Ficha Técnica & Contratista */}
            <div className="lg:col-span-1 space-y-6">
              {/* Technical Specifications Sheet */}
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
                <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
                  <FileText className="w-5 h-5 text-purple-600" />
                  <h2 className="text-sm font-bold text-slate-900">Especificaciones de Ficha Técnica</h2>
                </div>

                <div className="space-y-2.5 text-xs">
                  <div className="flex justify-between py-1.5 border-b border-slate-50">
                    <span className="text-slate-500 font-medium">Marca Fabricante:</span>
                    <span className="font-bold text-slate-900">{activeEquipment.brand}</span>
                  </div>
                  <div className="flex justify-between py-1.5 border-b border-slate-50">
                    <span className="text-slate-500 font-medium">Modelo:</span>
                    <span className="font-bold text-slate-900">{activeEquipment.model}</span>
                  </div>
                  <div className="flex justify-between py-1.5 border-b border-slate-50">
                    <span className="text-slate-500 font-medium">Número de Serie:</span>
                    <span className="font-mono font-bold text-slate-900">{activeEquipment.serialNumber || 'N/A'}</span>
                  </div>
                  <div className="flex justify-between py-1.5 border-b border-slate-50">
                    <span className="text-slate-500 font-medium">Fecha de Instalación:</span>
                    <span className="font-bold text-slate-900">{activeEquipment.installationDate}</span>
                  </div>
                  <div className="flex justify-between py-1.5 border-b border-slate-50">
                    <span className="text-slate-500 font-medium">Vencimiento Garantía:</span>
                    <span className="font-bold text-emerald-700">
                      {activeEquipment.warrantyExpiration || 'N/A'}
                    </span>
                  </div>
                </div>

                {/* Additional Specs list */}
                {activeEquipment.technicalSpecs && activeEquipment.technicalSpecs.length > 0 && (
                  <div className="pt-2 border-t border-slate-100 space-y-2">
                    <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                      Parámetros de Trabajo:
                    </span>
                    <div className="bg-slate-50 p-3 rounded-xl space-y-1.5">
                      {activeEquipment.technicalSpecs.map((spec, i) => (
                        <div key={i} className="flex justify-between text-xs">
                          <span className="text-slate-600 font-medium">{spec.label}:</span>
                          <span className="font-bold text-slate-900">{spec.value}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Maintenance Contractor Info Card */}
              <div className="bg-purple-900 text-white p-5 rounded-2xl shadow-sm space-y-4 relative overflow-hidden">
                <div className="absolute top-0 right-0 p-4 opacity-10">
                  <Shield className="w-32 h-32" />
                </div>

                <div className="flex items-center gap-2 pb-2 border-b border-purple-800">
                  <Shield className="w-5 h-5 text-purple-300" />
                  <h2 className="text-sm font-bold text-white">Compañía de Mantenimiento Contratada</h2>
                </div>

                <div className="space-y-2">
                  <p className="text-base font-black text-white">{activeEquipment.maintenanceCompany}</p>
                  <p className="text-xs text-purple-200">
                    Empresa autorizada y contratista responsable de las revisiones periódicas y soporte técnico.
                  </p>
                </div>

                <div className="pt-2 space-y-2 text-xs font-medium">
                  {activeEquipment.maintenanceContactPhone && (
                    <a
                      href={`tel:${activeEquipment.maintenanceContactPhone}`}
                      className="flex items-center gap-2 text-white bg-purple-800/80 hover:bg-purple-800 p-2.5 rounded-xl border border-purple-700 transition-all"
                    >
                      <Phone className="w-4 h-4 text-emerald-400" />
                      <span>{activeEquipment.maintenanceContactPhone}</span>
                    </a>
                  )}

                  {activeEquipment.maintenanceContactEmail && (
                    <a
                      href={`mailto:${activeEquipment.maintenanceContactEmail}`}
                      className="flex items-center gap-2 text-white bg-purple-800/80 hover:bg-purple-800 p-2.5 rounded-xl border border-purple-700 transition-all truncate"
                    >
                      <Mail className="w-4 h-4 text-purple-300 shrink-0" />
                      <span className="truncate">{activeEquipment.maintenanceContactEmail}</span>
                    </a>
                  )}
                </div>
              </div>
            </div>

            {/* COLUMN 2 & 3: Complete Unified Lifecycle History */}
            <div className="lg:col-span-2 space-y-6">
              {/* TAB 1: Bitácora de Observaciones Técnicas & Cambios de Piezas */}
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <div className="flex items-center gap-2">
                    <MessageSquare className="w-5 h-5 text-purple-600" />
                    <h2 className="text-sm font-bold text-slate-900">Bitácora Técnica & Historial de Trabajo</h2>
                  </div>
                  <span className="text-xs font-bold text-purple-700 bg-purple-50 px-2.5 py-1 rounded-full border border-purple-200">
                    {activeEquipment.notes?.length || 0} Registros
                  </span>
                </div>

                {/* Add new note form */}
                <form onSubmit={handleAddNoteSubmit} className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200 space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Autor de la Nota:</label>
                      <input
                        type="text"
                        value={newNoteAuthor}
                        onChange={(e) => setNewNoteAuthor(e.target.value)}
                        placeholder="Nombre / Empresa"
                        className="w-full p-2 bg-white border border-slate-300 rounded-xl"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Tipo de Evento:</label>
                      <select
                        value={newNoteType}
                        onChange={(e) => setNewNoteType(e.target.value as EquipmentNote['type'])}
                        className="w-full p-2 bg-white border border-slate-300 rounded-xl font-bold text-slate-800"
                      >
                        <option value="mantenimiento">⚙ Mantenimiento Preventivo</option>
                        <option value="reparacion">🛠 Reparación / Correctivo</option>
                        <option value="pieza_cambiada">🧩 Pieza o Repuesto Cambiado</option>
                        <option value="inspeccion">🔍 Inspección / Certificación</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <textarea
                      rows={2}
                      value={newNoteText}
                      onChange={(e) => setNewNoteText(e.target.value)}
                      placeholder="Escriba aquí observaciones técnicas, piezas cambiadas, números de factura o mediciones..."
                      className="w-full p-2.5 bg-white border border-slate-300 rounded-xl text-xs"
                    />
                  </div>

                  <div className="flex justify-end">
                    <button
                      type="submit"
                      disabled={!newNoteText.trim()}
                      className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs rounded-xl shadow-sm transition-all disabled:opacity-50 cursor-pointer flex items-center gap-1.5"
                    >
                      <Plus className="w-3.5 h-3.5" /> Agregar Anotación a Hoja de Vida
                    </button>
                  </div>
                </form>

                {/* Notes Timeline List */}
                <div className="space-y-3 pt-2">
                  {activeEquipment.notes && activeEquipment.notes.length > 0 ? (
                    activeEquipment.notes.map((note) => (
                      <div
                        key={note.id}
                        className="p-3.5 bg-white border border-slate-200 rounded-xl space-y-1.5 text-xs relative hover:border-purple-300 transition-all"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-slate-900 flex items-center gap-1.5">
                            <span className="w-2 h-2 rounded-full bg-purple-600"></span>
                            {note.author}
                          </span>
                          <span className="text-[11px] font-mono font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">
                            {note.date}
                          </span>
                        </div>
                        <p className="text-slate-700 font-medium leading-relaxed">{note.text}</p>
                      </div>
                    ))
                  ) : (
                    <p className="text-xs text-slate-400 text-center py-4">No hay notas registradas aún en la bitácora.</p>
                  )}
                </div>
              </div>

              {/* HISTORIAL DE MANTENIMIENTOS PREVENTIVOS ASOCIADOS */}
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-5 h-5 text-blue-600" />
                    <h2 className="text-sm font-bold text-slate-900">Mantenimientos Preventivos Programados & Completados</h2>
                  </div>
                  <span className="text-xs font-bold text-blue-700 bg-blue-50 px-2.5 py-1 rounded-full border border-blue-200">
                    {activeEquipmentTasks.length} Tareas
                  </span>
                </div>

                <div className="space-y-2">
                  {activeEquipmentTasks.length > 0 ? (
                    activeEquipmentTasks.map((task) => (
                      <div
                        key={task.id}
                        className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between text-xs"
                      >
                        <div className="space-y-1">
                          <p className="font-bold text-slate-900">{task.title}</p>
                          <p className="text-[11px] text-slate-500">
                            Frecuencia: <strong className="text-slate-700">{task.frequency}</strong> • Asignado a:{' '}
                            <strong className="text-slate-700">{task.assignedTo}</strong>
                          </p>
                        </div>
                        <div className="text-right space-y-1">
                          <span
                            className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              task.status === 'completado'
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-amber-100 text-amber-800'
                            }`}
                          >
                            {task.status.toUpperCase()}
                          </span>
                          <p className="text-[10px] text-slate-500 font-mono">{task.scheduledDate}</p>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-xs text-slate-400 text-center py-4">No hay tareas de mantenimiento vinculadas registradas.</p>
                  )}
                </div>
              </div>

              {/* HISTORIAL DE INCIDENCIAS & FALLAS CORRECTIVAS */}
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <div className="flex items-center gap-2">
                    <AlertOctagon className="w-5 h-5 text-rose-600" />
                    <h2 className="text-sm font-bold text-slate-900">Historial de Fallas e Incidencias Correctivas</h2>
                  </div>
                  <span className="text-xs font-bold text-rose-700 bg-rose-50 px-2.5 py-1 rounded-full border border-rose-200">
                    {activeEquipmentFailures.length} Eventos
                  </span>
                </div>

                <div className="space-y-2">
                  {activeEquipmentFailures.length > 0 ? (
                    activeEquipmentFailures.map((failure) => (
                      <div
                        key={failure.id}
                        className="p-3 bg-rose-50/50 border border-rose-200 rounded-xl space-y-1.5 text-xs"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-rose-900">{failure.equipmentName}</span>
                          <span className="text-[10px] font-bold bg-rose-200 text-rose-800 px-2 py-0.5 rounded-full">
                            {failure.status.toUpperCase()}
                          </span>
                        </div>
                        <p className="text-slate-700 font-medium">{failure.failureDescription}</p>
                        <div className="flex justify-between text-[11px] text-slate-500 pt-1 border-t border-rose-100">
                          <span>Reportado por: {failure.reportedBy}</span>
                          <span>Tiempo fuera: {failure.downtimeHours} hrs</span>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-xs text-slate-400 text-center py-4">Sin registro de fallas técnicas para este equipo.</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* GENERAL INVENTORY MAIN GRID VIEW */
        <div className="space-y-6">
          {/* Top Title Banner & KPI Cards */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
                <Boxes className="w-6 h-6 text-purple-600" /> Inventario & Hoja de Vida de Equipos
              </h1>
              <p className="text-xs text-slate-500 font-medium mt-0.5">
                Catálogo centralizado con especificaciones técnicas, marcas, modelos, garantías y contratistas.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => exportInventoryAndFailuresToExcel(filteredEquipment, failures)}
                className="px-3.5 py-2.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-300 font-bold text-xs rounded-xl transition-all cursor-pointer flex items-center gap-2 w-fit shadow-sm"
                title="Exportar Inventario de Equipos y Registro Histórico de Fallas a formato Excel (.xlsx)"
              >
                <Download className="w-4 h-4 text-emerald-600" /> Exportar Inventario y Fallas (.xlsx)
              </button>

              <button
                onClick={() => setShowBulkImportModal(true)}
                className="px-3.5 py-2.5 bg-slate-100 hover:bg-slate-200 text-purple-700 border border-purple-200 font-bold text-xs rounded-xl transition-all cursor-pointer flex items-center gap-2 w-fit shadow-sm"
              >
                <FileSpreadsheet className="w-4 h-4 text-purple-600" /> Importar Excel / CSV
              </button>

              <button
                onClick={onAddEquipment}
                className="px-4 py-2.5 bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs rounded-xl shadow-md transition-all cursor-pointer flex items-center gap-2 w-fit"
              >
                <Plus className="w-4 h-4" /> Registrar Nuevo Equipo
              </button>
            </div>
          </div>

          {/* KPI Metrics */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-1">
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">Total Equipos</span>
              <p className="text-2xl font-black text-slate-900">{totalEquipments}</p>
              <p className="text-[10px] text-slate-400 font-medium">Equipos técnicos en el PH</p>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-1">
              <span className="text-[11px] font-bold text-emerald-700 uppercase tracking-wider block">Disponibilidad %</span>
              <p className="text-2xl font-black text-emerald-600">{operativePercentage}%</p>
              <p className="text-[10px] text-emerald-700 font-bold">{operativeCount} de {totalEquipments} operativos</p>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-1">
              <span className="text-[11px] font-bold text-blue-700 uppercase tracking-wider block">En Mantenimiento</span>
              <p className="text-2xl font-black text-blue-600">{maintenanceCount}</p>
              <p className="text-[10px] text-blue-700 font-bold">Revisiones en curso</p>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-1">
              <span className="text-[11px] font-bold text-amber-700 uppercase tracking-wider block">Fallas / Alertas</span>
              <p className="text-2xl font-black text-amber-600">{failureCount}</p>
              <p className="text-[10px] text-amber-700 font-bold">Requieren atención</p>
            </div>
          </div>

          {/* Recharts Analytics Chart */}
          <EquipmentMaintenanceChart
            equipmentList={equipmentList}
            tasks={tasks}
            towers={towers}
            onSelectEquipment={(eqId) => setActiveEquipmentId(eqId)}
          />

          {/* Search & Filter Toolbar */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 text-xs font-medium">
              {/* Search input */}
              <div className="lg:col-span-2 relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="text"
                  placeholder="Buscar por equipo, marca, modelo, serie o contratista..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium focus:ring-2 focus:ring-purple-500"
                />
              </div>

              {/* Tower Filter */}
              <div>
                <select
                  value={filterTower}
                  onChange={(e) => setFilterTower(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium focus:ring-2 focus:ring-purple-500"
                >
                  <option value="all">Todas las Torres</option>
                  {towers.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Category Filter */}
              <div>
                <select
                  value={filterCategory}
                  onChange={(e) => setFilterCategory(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium focus:ring-2 focus:ring-purple-500"
                >
                  <option value="all">Todas las Categorías</option>
                  {EQUIPMENT_CATEGORIES.map((c) => (
                    <option key={c.key} value={c.key}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Status Filter */}
              <div>
                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium focus:ring-2 focus:ring-purple-500"
                >
                  <option value="all">Todos los Estados</option>
                  <option value="operativo">✓ Operativo</option>
                  <option value="en_mantenimiento">⚙ En Mantenimiento</option>
                  <option value="con_falla">⚠ Con Falla Técnica</option>
                  <option value="fuera_de_servicio">❌ Fuera de Servicio</option>
                </select>
              </div>
            </div>
          </div>

          {/* Equipment Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredEquipment.length > 0 ? (
              filteredEquipment.map((equipment) => (
                <div
                  key={equipment.id}
                  className="bg-white border border-slate-200 rounded-2xl shadow-sm hover:shadow-md transition-all overflow-hidden flex flex-col justify-between group"
                >
                  <div className="p-4 space-y-3">
                    {/* Top Row: Photo & Main Info */}
                    <div className="flex gap-3 items-start">
                      <img
                        src={equipment.photoUrl}
                        alt={equipment.name}
                        className="w-20 h-20 object-cover rounded-xl border border-slate-200 shrink-0 group-hover:scale-105 transition-transform"
                      />
                      <div className="space-y-1 flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-[10px] font-mono font-bold bg-slate-100 text-slate-800 px-2 py-0.5 rounded-md">
                            {equipment.code}
                          </span>
                          {getStatusBadge(equipment.status)}
                        </div>

                        <h3 className="text-sm font-bold text-slate-900 truncate" title={equipment.name}>
                          {equipment.name}
                        </h3>

                        <p className="text-xs text-purple-700 font-bold truncate">
                          {equipment.brand} • <span className="text-slate-600 font-medium">{equipment.model}</span>
                        </p>

                        <p className="text-[11px] text-slate-500 truncate flex items-center gap-1">
                          <Building2 className="w-3 h-3 text-blue-600 shrink-0" />
                          <span>{equipment.towerName}</span>
                        </p>
                      </div>
                    </div>

                    {/* Contractor Company Badge */}
                    <div className="p-2.5 bg-slate-50 border border-slate-100 rounded-xl space-y-1 text-xs">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                        Compañía de Mantenimiento:
                      </span>
                      <p className="font-bold text-slate-800 truncate">{equipment.maintenanceCompany}</p>
                      {equipment.maintenanceContactPhone && (
                        <p className="text-[11px] text-slate-500 flex items-center gap-1">
                          <Phone className="w-3 h-3 text-purple-600" />
                          <span>{equipment.maintenanceContactPhone}</span>
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Card Action Buttons */}
                  <div className="p-3 bg-slate-50/80 border-t border-slate-100 flex items-center justify-between gap-2">
                    <button
                      onClick={() => setActiveEquipmentId(equipment.id)}
                      className="flex-1 py-2 px-3 bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs rounded-xl shadow-sm transition-all cursor-pointer flex items-center justify-center gap-1.5"
                    >
                      <FileText className="w-3.5 h-3.5" /> Ver Hoja de Vida
                    </button>

                    <button
                      onClick={() => onOpenQRModalForEquipment(equipment)}
                      className="p-2 text-slate-700 bg-white hover:bg-slate-100 border border-slate-200 rounded-xl transition-all cursor-pointer"
                      title="Ver Código QR"
                    >
                      <QrCode className="w-4 h-4 text-purple-600" />
                    </button>

                    <button
                      onClick={() => onEditEquipment(equipment)}
                      className="p-2 text-slate-700 bg-white hover:bg-slate-100 border border-slate-200 rounded-xl transition-all cursor-pointer"
                      title="Editar Ficha"
                    >
                      <Edit className="w-4 h-4 text-blue-600" />
                    </button>

                    <button
                      onClick={() => {
                        onDeleteEquipment(equipment.id);
                        if (activeEquipmentId === equipment.id) {
                          setActiveEquipmentId(null);
                        }
                      }}
                      className="p-2 text-slate-400 hover:text-red-600 bg-white hover:bg-red-50 border border-slate-200 rounded-xl transition-all cursor-pointer"
                      title="Eliminar Equipo"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <div className="col-span-full py-12 text-center bg-white border border-slate-200 rounded-2xl p-8 space-y-3">
                <Boxes className="w-12 h-12 text-slate-300 mx-auto" />
                <p className="text-sm font-bold text-slate-700">No se encontraron equipos en el inventario.</p>
                <p className="text-xs text-slate-500">
                  Pruebe cambiando los términos de búsqueda o registre un nuevo equipo con el botón superior.
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* BULK IMPORT EXCEL / CSV MODAL */}
      {showBulkImportModal && (
        <BulkImportEquipmentModal
          towers={towers}
          onClose={() => setShowBulkImportModal(false)}
          onImportSuccess={(newItems) => {
            if (onBulkImportEquipment) {
              onBulkImportEquipment(newItems);
            }
          }}
        />
      )}
    </div>
  );
};
