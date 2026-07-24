import React, { useState } from 'react';
import { X, Wrench, Shield, Calendar, Phone, Mail, Camera, Building2, Tag, CheckCircle2, AlertTriangle, Plus, Trash2 } from 'lucide-react';
import { EquipmentItem, Tower } from '../types';
import { EQUIPMENT_CATEGORIES } from '../data/categories';

interface EquipmentModalProps {
  towers: Tower[];
  equipmentToEdit?: EquipmentItem | null;
  onClose: () => void;
  onSaveEquipment: (equipment: EquipmentItem) => void;
  onDeleteEquipment?: (equipmentId: string) => void;
}

const DEFAULT_PHOTOS = [
  { label: 'Elevador / Ascensor', url: 'https://images.unsplash.com/photo-1541888946425-d0fbb186a5b3?w=800&auto=format&fit=crop&q=80' },
  { label: 'Bomba / Hidroneumático', url: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=800&auto=format&fit=crop&q=80' },
  { label: 'Planta Eléctrica', url: 'https://images.unsplash.com/photo-1617788138017-80ad40651399?w=800&auto=format&fit=crop&q=80' },
  { label: 'Piscina / Filtración', url: 'https://images.unsplash.com/photo-1576013551627-0cc20b96c2a7?w=800&auto=format&fit=crop&q=80' },
  { label: 'Panel Incendio', url: 'https://images.unsplash.com/photo-1581092335397-9583fe92d232?w=800&auto=format&fit=crop&q=80' },
  { label: 'Portón / Acceso', url: 'https://images.unsplash.com/photo-1558002038-1055907df827?w=800&auto=format&fit=crop&q=80' }
];

export const EquipmentModal: React.FC<EquipmentModalProps> = ({
  towers,
  equipmentToEdit,
  onClose,
  onSaveEquipment,
  onDeleteEquipment
}) => {
  const [name, setName] = useState(equipmentToEdit?.name || '');
  const [selectedTowerId, setSelectedTowerId] = useState(equipmentToEdit?.towerId || towers[0]?.id || 'torre_100');
  const [selectedCategoryKey, setSelectedCategoryKey] = useState(equipmentToEdit?.categoryKey || EQUIPMENT_CATEGORIES[0].key);
  const [brand, setBrand] = useState(equipmentToEdit?.brand || '');
  const [model, setModel] = useState(equipmentToEdit?.model || '');
  const [serialNumber, setSerialNumber] = useState(equipmentToEdit?.serialNumber || '');
  const [maintenanceCompany, setMaintenanceCompany] = useState(equipmentToEdit?.maintenanceCompany || '');
  const [maintenanceContactPhone, setMaintenanceContactPhone] = useState(equipmentToEdit?.maintenanceContactPhone || '');
  const [maintenanceContactEmail, setMaintenanceContactEmail] = useState(equipmentToEdit?.maintenanceContactEmail || '');
  const [photoUrl, setPhotoUrl] = useState(
    equipmentToEdit?.photoUrl || DEFAULT_PHOTOS[0].url
  );
  const [installationDate, setInstallationDate] = useState(
    equipmentToEdit?.installationDate || new Date().toISOString().split('T')[0]
  );
  const [warrantyExpiration, setWarrantyExpiration] = useState(equipmentToEdit?.warrantyExpiration || '');
  const [status, setStatus] = useState<EquipmentItem['status']>(equipmentToEdit?.status || 'operativo');
  const [locationDetails, setLocationDetails] = useState(equipmentToEdit?.locationDetails || '');

  // Tech Specs state
  const [techSpecs, setTechSpecs] = useState<{ label: string; value: string }[]>(
    equipmentToEdit?.technicalSpecs || [
      { label: 'Capacidad', value: '' },
      { label: 'Voltaje', value: '' }
    ]
  );

  const handleAddSpecRow = () => {
    setTechSpecs([...techSpecs, { label: '', value: '' }]);
  };

  const handleRemoveSpecRow = (idx: number) => {
    setTechSpecs(techSpecs.filter((_, i) => i !== idx));
  };

  const handleSpecChange = (idx: number, field: 'label' | 'value', val: string) => {
    const updated = [...techSpecs];
    updated[idx][field] = val;
    setTechSpecs(updated);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim()) {
      alert('Por favor ingrese el nombre del equipo');
      return;
    }
    if (!brand.trim()) {
      alert('Por favor ingrese la marca del equipo');
      return;
    }
    if (!maintenanceCompany.trim()) {
      alert('Por favor ingrese la compañía responsable del mantenimiento');
      return;
    }

    const selectedTower = towers.find((t) => t.id === selectedTowerId) || towers[0];
    const selectedCategory = EQUIPMENT_CATEGORIES.find((c) => c.key === selectedCategoryKey) || EQUIPMENT_CATEGORIES[0];

    const generatedCode = equipmentToEdit?.code || `EQ-${selectedCategory.key.substring(0, 3).toUpperCase()}-${selectedTower.code}-${Math.floor(10 + Math.random() * 90)}`;

    const savedItem: EquipmentItem = {
      id: equipmentToEdit?.id || `eq_${Date.now()}`,
      name: name.trim(),
      code: generatedCode,
      categoryKey: selectedCategory.key,
      categoryName: selectedCategory.name,
      towerId: selectedTower.id,
      towerName: selectedTower.name,
      brand: brand.trim(),
      model: model.trim() || 'N/A',
      serialNumber: serialNumber.trim() || undefined,
      maintenanceCompany: maintenanceCompany.trim(),
      maintenanceContactPhone: maintenanceContactPhone.trim() || undefined,
      maintenanceContactEmail: maintenanceContactEmail.trim() || undefined,
      photoUrl: photoUrl || DEFAULT_PHOTOS[0].url,
      installationDate,
      warrantyExpiration: warrantyExpiration || undefined,
      status,
      locationDetails: locationDetails.trim() || `${selectedTower.name} — Ubicación Central`,
      technicalSpecs: techSpecs.filter((s) => s.label.trim() && s.value.trim()),
      notes: equipmentToEdit?.notes || [
        {
          id: `n_${Date.now()}`,
          date: new Date().toISOString().split('T')[0],
          author: 'Administración',
          text: 'Equipo registrado exitosamente en el inventario del PH.',
          type: 'inspeccion'
        }
      ]
    };

    onSaveEquipment(savedItem);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-slate-900/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white border border-slate-200 rounded-2xl max-w-2xl w-full p-6 space-y-5 shadow-2xl text-slate-900 overflow-y-auto max-h-[90vh]">
        {/* Header */}
        <div className="flex justify-between items-center border-b border-slate-100 pb-3">
          <div className="flex items-center space-x-2">
            <div className="p-2 rounded-xl bg-purple-50 text-purple-600 border border-purple-200">
              <Wrench className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">
                {equipmentToEdit ? 'Editar Ficha del Equipo' : 'Registrar Nuevo Equipo en Inventario'}
              </h3>
              <p className="text-xs text-slate-500 font-medium">Hoja de Vida y Especificaciones Técnicas</p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 font-bold p-1 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs font-medium">
          {/* Row 1: Name and Tower */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-700 font-bold mb-1">Nombre del Equipo / Identificador:</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ej. Elevador Principal 01, Bomba Sumergible B-2"
                className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl font-medium focus:ring-2 focus:ring-purple-500"
              />
            </div>

            <div>
              <label className="block text-slate-700 font-bold mb-1">Torre o Ubicación General:</label>
              <select
                value={selectedTowerId}
                onChange={(e) => setSelectedTowerId(e.target.value)}
                className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl font-medium focus:ring-2 focus:ring-purple-500"
              >
                {towers.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name} ({t.code})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Row 2: Category and Status */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-700 font-bold mb-1">Categoría / Sistema Técnico:</label>
              <select
                value={selectedCategoryKey}
                onChange={(e) => setSelectedCategoryKey(e.target.value)}
                className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl font-medium focus:ring-2 focus:ring-purple-500"
              >
                {EQUIPMENT_CATEGORIES.map((c) => (
                  <option key={c.key} value={c.key}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-slate-700 font-bold mb-1">Estado de Operación Actual:</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as EquipmentItem['status'])}
                className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl font-bold focus:ring-2 focus:ring-purple-500"
              >
                <option value="operativo">✓ Operativo (100% Funcional)</option>
                <option value="en_mantenimiento">⚙ En Mantenimiento Programado</option>
                <option value="con_falla">⚠ Con Falla Técnica / Alerta</option>
                <option value="fuera_de_servicio">❌ Fuera de Servicio / Inactivo</option>
              </select>
            </div>
          </div>

          {/* Row 3: Brand, Model, Serial */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-slate-700 font-bold mb-1">Marca (Fabricante):</label>
              <input
                type="text"
                required
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                placeholder="Ej. Otis, Cummins, Grundfos"
                className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl font-medium focus:ring-2 focus:ring-purple-500"
              />
            </div>

            <div>
              <label className="block text-slate-700 font-bold mb-1">Modelo del Equipo:</label>
              <input
                type="text"
                value={model}
                onChange={(e) => setModel(e.target.value)}
                placeholder="Ej. Gen2-Regen, C500D5e"
                className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl font-medium focus:ring-2 focus:ring-purple-500"
              />
            </div>

            <div>
              <label className="block text-slate-700 font-bold mb-1">Número de Serie:</label>
              <input
                type="text"
                value={serialNumber}
                onChange={(e) => setSerialNumber(e.target.value)}
                placeholder="Ej. SN-883921-PAN"
                className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl font-medium focus:ring-2 focus:ring-purple-500"
              />
            </div>
          </div>

          {/* Row 4: Maintenance Company & Contact */}
          <div className="p-3 bg-purple-50/60 border border-purple-200 rounded-2xl space-y-3">
            <h4 className="font-bold text-purple-900 flex items-center gap-1.5">
              <Shield className="w-4 h-4 text-purple-600" />
              Compañía Contratista que da el Mantenimiento:
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-slate-700 font-bold mb-1">Nombre de la Compañía:</label>
                <input
                  type="text"
                  required
                  value={maintenanceCompany}
                  onChange={(e) => setMaintenanceCompany(e.target.value)}
                  placeholder="Ej. Otis Elevator Co., Electromecánica S.A."
                  className="w-full p-2.5 bg-white border border-slate-300 rounded-xl font-medium focus:ring-2 focus:ring-purple-500"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1">Teléfono de Contacto:</label>
                <input
                  type="text"
                  value={maintenanceContactPhone}
                  onChange={(e) => setMaintenanceContactPhone(e.target.value)}
                  placeholder="Ej. +507 300-8800"
                  className="w-full p-2.5 bg-white border border-slate-300 rounded-xl font-medium focus:ring-2 focus:ring-purple-500"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1">Correo Electrónico:</label>
                <input
                  type="email"
                  value={maintenanceContactEmail}
                  onChange={(e) => setMaintenanceContactEmail(e.target.value)}
                  placeholder="Ej. soporte@empresa.com"
                  className="w-full p-2.5 bg-white border border-slate-300 rounded-xl font-medium focus:ring-2 focus:ring-purple-500"
                />
              </div>
            </div>
          </div>

          {/* Row 5: Dates */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-700 font-bold mb-1">Fecha de Instalación:</label>
              <input
                type="date"
                value={installationDate}
                onChange={(e) => setInstallationDate(e.target.value)}
                className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl font-medium focus:ring-2 focus:ring-purple-500"
              />
            </div>

            <div>
              <label className="block text-slate-700 font-bold mb-1">Vencimiento de Garantía (Opcional):</label>
              <input
                type="date"
                value={warrantyExpiration}
                onChange={(e) => setWarrantyExpiration(e.target.value)}
                className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl font-medium focus:ring-2 focus:ring-purple-500"
              />
            </div>
          </div>

          {/* Location Details */}
          <div>
            <label className="block text-slate-700 font-bold mb-1">Ubicación Físico-Técnica Detallada:</label>
            <input
              type="text"
              value={locationDetails}
              onChange={(e) => setLocationDetails(e.target.value)}
              placeholder="Ej. Cuarto de Máquinas - Piso 25 / Torre 100"
              className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl font-medium focus:ring-2 focus:ring-purple-500"
            />
          </div>

          {/* Photo Selection */}
          <div className="space-y-2">
            <label className="block text-slate-700 font-bold">Fotografía del Equipo (URL o Plantilla):</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={photoUrl}
                onChange={(e) => setPhotoUrl(e.target.value)}
                placeholder="https://..."
                className="flex-1 p-2.5 bg-slate-50 border border-slate-300 rounded-xl font-medium focus:ring-2 focus:ring-purple-500"
              />
            </div>
            <div className="flex flex-wrap gap-1.5 pt-1">
              <span className="text-[11px] font-bold text-slate-400 self-center">Presets de foto:</span>
              {DEFAULT_PHOTOS.map((p, i) => (
                <button
                  type="button"
                  key={i}
                  onClick={() => setPhotoUrl(p.url)}
                  className={`px-2 py-1 rounded-lg text-[10px] font-bold transition-all ${
                    photoUrl === p.url ? 'bg-purple-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          {/* Technical Specs Key-Value List */}
          <div className="p-3 bg-slate-50 border border-slate-200 rounded-2xl space-y-2">
            <div className="flex justify-between items-center">
              <span className="font-bold text-slate-800">Especificaciones Técnicas Adicionales:</span>
              <button
                type="button"
                onClick={handleAddSpecRow}
                className="text-xs text-purple-700 font-bold hover:underline flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" /> Agregar Especificación
              </button>
            </div>

            {techSpecs.map((spec, idx) => (
              <div key={idx} className="flex gap-2 items-center">
                <input
                  type="text"
                  placeholder="Atributo (Ej. Potencia)"
                  value={spec.label}
                  onChange={(e) => handleSpecChange(idx, 'label', e.target.value)}
                  className="flex-1 p-2 bg-white border border-slate-300 rounded-lg"
                />
                <input
                  type="text"
                  placeholder="Valor (Ej. 500 kVA)"
                  value={spec.value}
                  onChange={(e) => handleSpecChange(idx, 'value', e.target.value)}
                  className="flex-1 p-2 bg-white border border-slate-300 rounded-lg"
                />
                <button
                  type="button"
                  onClick={() => handleRemoveSpecRow(idx)}
                  className="text-slate-400 hover:text-red-600 p-1"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>

          {/* Submit buttons */}
          <div className="flex flex-col sm:flex-row gap-3 pt-3 border-t border-slate-100">
            {equipmentToEdit && onDeleteEquipment && (
              <button
                type="button"
                onClick={() => {
                  onDeleteEquipment(equipmentToEdit.id);
                  onClose();
                }}
                className="py-3 px-4 bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 font-bold rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
                <span>Eliminar Equipo</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl transition-all cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="flex-1 py-3 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{equipmentToEdit ? 'Guardar Cambios' : 'Registrar Equipo en Inventario'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
