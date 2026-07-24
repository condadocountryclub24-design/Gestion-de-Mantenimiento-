import React, { useState } from 'react';
import { Users2, X } from 'lucide-react';
import { SupplierVisit, Tower } from '../types';
import { EQUIPMENT_CATEGORIES } from '../data/categories';

interface NewSupplierVisitModalProps {
  towers: Tower[];
  defaultDate?: string;
  onClose: () => void;
  onSaveVisit: (visit: SupplierVisit) => void;
}

export const NewSupplierVisitModal: React.FC<NewSupplierVisitModalProps> = ({
  towers,
  defaultDate,
  onClose,
  onSaveVisit
}) => {
  const [supplierName, setSupplierName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [serviceType, setServiceType] = useState('');
  const [selectedCategoryKey, setSelectedCategoryKey] = useState(EQUIPMENT_CATEGORIES[0].key);
  const [selectedTowerId, setSelectedTowerId] = useState(towers[0]?.id || 'torre_100');
  const [visitDate, setVisitDate] = useState(defaultDate || new Date().toISOString().split('T')[0]);
  const [visitTime, setVisitTime] = useState('09:00');
  const [durationHours, setDurationHours] = useState(3);
  const [notes, setNotes] = useState('');

  const selectedTower = towers.find((t) => t.id === selectedTowerId) || towers[0];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!supplierName || !companyName || !serviceType) return;

    const newVisit: SupplierVisit = {
      id: `vis_${Date.now()}`,
      supplierName,
      companyName,
      contactEmail: contactEmail || 'proveedor@mantenimiento.com',
      contactPhone: contactPhone || '+507 6000-0000',
      serviceType,
      categoryKey: selectedCategoryKey,
      towerId: selectedTowerId,
      towerName: selectedTower.name,
      visitDate,
      visitTime,
      durationHours: Number(durationHours) || 2,
      status: 'programada',
      notes,
      emailNotificationSent: false
    };

    onSaveVisit(newVisit);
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
          <Users2 className="w-5 h-5 text-blue-600" />
          Agendar Visita de Proveedor Externo
        </h3>

        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Empresa Contratista</label>
              <input
                type="text"
                required
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="Ej: Otis Elevadores S.A."
                className="w-full bg-white border border-slate-300 text-xs rounded-lg p-2.5 text-slate-800 focus:ring-2 focus:ring-blue-500 font-medium"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Nombre del Técnico / Contacto</label>
              <input
                type="text"
                required
                value={supplierName}
                onChange={(e) => setSupplierName(e.target.value)}
                placeholder="Ej: Mario Gómez"
                className="w-full bg-white border border-slate-300 text-xs rounded-lg p-2.5 text-slate-800 focus:ring-2 focus:ring-blue-500 font-medium"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Correo Electrónico</label>
              <input
                type="email"
                required
                value={contactEmail}
                onChange={(e) => setContactEmail(e.target.value)}
                placeholder="mario.gomez@otis.com"
                className="w-full bg-white border border-slate-300 text-xs rounded-lg p-2.5 text-slate-800 focus:ring-2 focus:ring-blue-500 font-medium"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Teléfono</label>
              <input
                type="text"
                value={contactPhone}
                onChange={(e) => setContactPhone(e.target.value)}
                placeholder="+507 6555-8899"
                className="w-full bg-white border border-slate-300 text-xs rounded-lg p-2.5 text-slate-800 focus:ring-2 focus:ring-blue-500 font-medium"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Tipo de Servicio Especializado</label>
            <input
              type="text"
              required
              value={serviceType}
              onChange={(e) => setServiceType(e.target.value)}
              placeholder="Ej: Mantenimiento Preventivo de Cables de Elevadores"
              className="w-full bg-white border border-slate-300 text-xs rounded-lg p-2.5 text-slate-800 focus:ring-2 focus:ring-blue-500 font-medium"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Torre a Visitar</label>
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

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Categoría</label>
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
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Fecha Visita</label>
              <input
                type="date"
                required
                value={visitDate}
                onChange={(e) => setVisitDate(e.target.value)}
                className="w-full bg-white border border-slate-300 text-xs rounded-lg p-2.5 text-slate-800 focus:ring-2 focus:ring-blue-500 font-medium"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Hora inicio</label>
              <input
                type="time"
                value={visitTime}
                onChange={(e) => setVisitTime(e.target.value)}
                className="w-full bg-white border border-slate-300 text-xs rounded-lg p-2.5 text-slate-800 focus:ring-2 focus:ring-blue-500 font-medium"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Duración (hrs)</label>
              <input
                type="number"
                value={durationHours}
                onChange={(e) => setDurationHours(parseFloat(e.target.value) || 1)}
                className="w-full bg-white border border-slate-300 text-xs rounded-lg p-2.5 text-slate-800 focus:ring-2 focus:ring-blue-500 font-medium"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Notas / Permisos Especiales de Garita</label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Ej: Requiere acceso con vehículo pesado a la azotea y sala de máquinas..."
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
            Agendar y Guardar
          </button>
        </div>
      </form>
    </div>
  );
};
