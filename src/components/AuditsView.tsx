import React, { useState } from 'react';
import {
  ClipboardCheck,
  Building2,
  Sparkles,
  Wrench,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  FileDown,
  PlusCircle,
  Layers,
  Calendar,
  User,
  Search,
  Filter,
  ShieldCheck,
  ChevronRight,
  ArrowRight,
  Trash2
} from 'lucide-react';
import { Tower, TowerAudit, TowerAuditItem, AuditZoneKey, AuditCheckStatus } from '../types';
import { generateAuditReportPDF } from '../utils/pdfGenerator';

interface AuditsViewProps {
  audits: TowerAudit[];
  towers: Tower[];
  selectedTowerId: string;
  onSaveAudit: (audit: TowerAudit) => void;
  onDeleteAudit?: (auditId: string) => void;
}

// Floor-by-floor inspection items list: 1 to 1 floor items
const createFloorByFloorInspectionItems = (): {
  zoneKey: AuditZoneKey;
  zoneName: string;
  category: 'aseo' | 'mantenimiento';
  title: string;
  description: string;
}[] => {
  const items: {
    zoneKey: AuditZoneKey;
    zoneName: string;
    category: 'aseo' | 'mantenimiento';
    title: string;
    description: string;
  }[] = [];

  // 1. Estacionamientos (E1, E2, E3)
  const parkingLevels = [
    { level: 'E1', name: 'Estacionamiento Nivel E1' },
    { level: 'E2', name: 'Estacionamiento Nivel E2' },
    { level: 'E3', name: 'Estacionamiento Nivel E3' }
  ];

  parkingLevels.forEach((p) => {
    items.push({
      zoneKey: 'estacionamientos',
      zoneName: p.name,
      category: 'aseo',
      title: `Aseo y Limpieza de ${p.name}`,
      description: 'Barrido de losa, desinfección de depósito de basuras, rampa de acceso y bordes.'
    });
    items.push({
      zoneKey: 'estacionamientos',
      zoneName: p.name,
      category: 'mantenimiento',
      title: `Equipos e Iluminación en ${p.name}`,
      description: 'Iluminación led, extractores de monóxido, bombas de achique y señalización de puestos.'
    });
  });

  // 2. Residential Floors 1 to 1: Piso 4 to Piso 23 (20 Floors)
  for (let floor = 4; floor <= 23; floor++) {
    const floorLabel = `Piso ${floor} (${floor}A, ${floor}B, ${floor}C, ${floor}D, ${floor}E, ${floor}F)`;
    items.push({
      zoneKey: 'pisos_residenciales',
      zoneName: `Piso ${floor} Residencial`,
      category: 'aseo',
      title: `Limpieza e Higiene - ${floorLabel}`,
      description: `Mapeado de pasillos del piso ${floor}, pulido de puertas de elevadores, azulejos y tolva de basura.`
    });
    items.push({
      zoneKey: 'pisos_residenciales',
      zoneName: `Piso ${floor} Residencial`,
      category: 'mantenimiento',
      title: `Infraestructura & Seguridad - ${floorLabel}`,
      description: `Revisión de lámparas de emergencia, gabinetes contra incendio, extintor y detectores de humo en piso ${floor}.`
    });
  }

  // 3. Piso 24 - Azotea (Roof Deck)
  items.push({
    zoneKey: 'piso_24_azotea',
    zoneName: 'Piso 24 - Azotea (Roof Deck)',
    category: 'aseo',
    title: 'Aseo de Azotea, Desagües y Canaletas - Piso 24',
    description: 'Limpieza de tragantes pluviales, remoción de escombros y hojas en azotea.'
  });
  items.push({
    zoneKey: 'piso_24_azotea',
    zoneName: 'Piso 24 - Azotea (Roof Deck)',
    category: 'mantenimiento',
    title: 'Manto Impermeabilizante & Tanques de Agua - Piso 24',
    description: 'Verificación de estanqueidad de manto, tapas de tanques de reserva y pararrayos.'
  });

  // 4. Piso 25 - Cuarto de Elevadores (Sala de Máquinas)
  items.push({
    zoneKey: 'piso_25_elevadores',
    zoneName: 'Piso 25 - Sala de Máquinas Elevadores',
    category: 'aseo',
    title: 'Aseo y Orden en Sala de Máquinas - Piso 25',
    description: 'Pisos limpios, ausencia de polvo acumulado y cero materiales inflamables.'
  });
  items.push({
    zoneKey: 'piso_25_elevadores',
    zoneName: 'Piso 25 - Sala de Máquinas Elevadores',
    category: 'mantenimiento',
    title: 'Climatización & Motores de Tracción - Piso 25',
    description: 'Funcionamiento del aire acondicionado, nivel de aceite de motores y luz de emergencia.'
  });

  return items;
};

export const AuditsView: React.FC<AuditsViewProps> = ({
  audits,
  towers,
  selectedTowerId,
  onSaveAudit,
  onDeleteAudit
}) => {
  const [subTab, setSubTab] = useState<'historial' | 'mapa' | 'nuevo'>('historial');
  const [filterTowerId, setFilterTowerId] = useState<string>(selectedTowerId);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [selectedAuditForDetail, setSelectedAuditForDetail] = useState<TowerAudit | null>(null);

  const DEFAULT_INSPECTION_ITEMS = createFloorByFloorInspectionItems();

  // Form State for New Audit
  const [newTowerId, setNewTowerId] = useState<string>(towers[0]?.id || 'torre_100');
  const [auditorName, setAuditorName] = useState<string>('Carlos Mendoza');
  const [auditorRole, setAuditorRole] = useState<string>('Administrador de Condominio');
  const [auditDate, setAuditDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [generalObs, setGeneralObs] = useState<string>('');

  // Active Floor Filter in New Audit form to make navigation ultra convenient
  const [inspectionZoneFilter, setInspectionZoneFilter] = useState<string>('ALL');

  // Item inspection states: key = index
  const [itemStatuses, setItemStatuses] = useState<Record<number, AuditCheckStatus>>({});
  const [itemNotes, setItemNotes] = useState<Record<number, string>>({});

  // Filtered Audits
  const filteredAudits = audits.filter((a) => {
    const matchesTower = filterTowerId === 'ALL' || a.towerId === filterTowerId;
    const matchesSearch =
      a.towerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      a.auditorName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (a.generalObservations && a.generalObservations.toLowerCase().includes(searchTerm.toLowerCase()));
    return matchesTower && matchesSearch;
  });

  // KPI Calculations
  const totalAuditsCount = audits.length;
  const avgAseo = Math.round(
    audits.reduce((acc, curr) => acc + curr.scoreAseo, 0) / (totalAuditsCount || 1)
  );
  const avgMantenimiento = Math.round(
    audits.reduce((acc, curr) => acc + curr.scoreMantenimiento, 0) / (totalAuditsCount || 1)
  );
  const avgOverall = Math.round(
    audits.reduce((acc, curr) => acc + curr.scoreOverall, 0) / (totalAuditsCount || 1)
  );

  // Calculate live score for new audit
  const calculateLiveScores = () => {
    let aseoTotal = 0;
    let aseoCount = 0;
    let mantTotal = 0;
    let mantCount = 0;

    DEFAULT_INSPECTION_ITEMS.forEach((item, idx) => {
      const st = itemStatuses[idx] || 'conforme';
      const val = st === 'conforme' ? 100 : st === 'observacion' ? 50 : 0;

      if (item.category === 'aseo') {
        aseoTotal += val;
        aseoCount++;
      } else {
        mantTotal += val;
        mantCount++;
      }
    });

    const scoreAseo = Math.round(aseoTotal / (aseoCount || 1));
    const scoreMantenimiento = Math.round(mantTotal / (mantCount || 1));
    const scoreOverall = Math.round((scoreAseo + scoreMantenimiento) / 2);

    return { scoreAseo, scoreMantenimiento, scoreOverall };
  };

  const liveScores = calculateLiveScores();

  const handleStatusChange = (idx: number, status: AuditCheckStatus) => {
    setItemStatuses((prev) => ({ ...prev, [idx]: status }));
  };

  const handleNoteChange = (idx: number, note: string) => {
    setItemNotes((prev) => ({ ...prev, [idx]: note }));
  };

  const handleSubmitAudit = (e: React.FormEvent) => {
    e.preventDefault();
    const towerObj = towers.find((t) => t.id === newTowerId);

    const auditItems: TowerAuditItem[] = DEFAULT_INSPECTION_ITEMS.map((def, idx) => ({
      id: `item_${Date.now()}_${idx}`,
      zoneKey: def.zoneKey,
      zoneName: def.zoneName,
      category: def.category,
      title: def.title,
      description: def.description,
      status: itemStatuses[idx] || 'conforme',
      notes: itemNotes[idx] || ''
    }));

    const newAudit: TowerAudit = {
      id: `aud_${Date.now()}`,
      towerId: newTowerId,
      towerName: towerObj?.name || 'Torre Residencial',
      auditorName,
      auditorRole,
      date: auditDate,
      scoreAseo: liveScores.scoreAseo,
      scoreMantenimiento: liveScores.scoreMantenimiento,
      scoreOverall: liveScores.scoreOverall,
      status: 'completada',
      items: auditItems,
      generalObservations: generalObs || 'Recorrido de inspección física piso a piso completado.'
    };

    onSaveAudit(newAudit);
    setSubTab('historial');
    setSelectedAuditForDetail(newAudit);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner & Title */}
      <div className="bg-gradient-to-r from-blue-900 via-slate-900 to-indigo-950 rounded-2xl p-6 text-white shadow-lg relative overflow-hidden">
        <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-[radial-gradient(circle_at_top_right,rgba(59,130,246,0.15),transparent)] pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-1 bg-blue-500/20 text-blue-300 border border-blue-400/30 rounded-full text-xs font-bold tracking-wide uppercase flex items-center gap-1.5">
                <ClipboardCheck className="w-3.5 h-3.5" />
                Auditorías Piso a Piso (1 a 1)
              </span>
              <span className="px-2.5 py-1 bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 rounded-full text-xs font-bold tracking-wide">
                25 Niveles x Torre
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
              Auditoría de Aseo y Mantenimiento Detallada Piso a Piso
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 max-w-3xl font-normal leading-relaxed">
              Recorrido individual piso a piso: <strong className="text-white">Estacionamientos E1, E2, E3</strong>,{' '}
              <strong className="text-white">Piso 4 al Piso 23 (20 pisos residenciales individualizados)</strong>,{' '}
              <strong className="text-white">Piso 24 (Azotea)</strong> y{' '}
              <strong className="text-white">Piso 25 (Cuarto de Elevadores)</strong>.
            </p>
          </div>

          <button
            onClick={() => setSubTab('nuevo')}
            className="px-4 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs rounded-xl shadow-md transition-all flex items-center justify-center gap-2 flex-shrink-0"
          >
            <PlusCircle className="w-4 h-4" />
            Nuevo Recorrido Piso a Piso
          </button>
        </div>

        {/* Sub Navigation Bar */}
        <div className="mt-6 pt-4 border-t border-slate-800/80 flex flex-wrap gap-2">
          <button
            onClick={() => setSubTab('historial')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all flex items-center gap-2 ${
              subTab === 'historial'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-300 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <ClipboardCheck className="w-4 h-4 text-blue-600" />
            Historial de Auditorías ({audits.length})
          </button>
          <button
            onClick={() => setSubTab('mapa')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all flex items-center gap-2 ${
              subTab === 'mapa'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-300 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <Building2 className="w-4 h-4 text-purple-600" />
            Estructura Piso a Piso (25 Niveles)
          </button>
          <button
            onClick={() => setSubTab('nuevo')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all flex items-center gap-2 ${
              subTab === 'nuevo'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-300 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <PlusCircle className="w-4 h-4 text-emerald-600" />
            Realizar Recorrido Completo
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
            <Sparkles className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium">Cumplimiento Aseo</p>
            <h3 className="text-xl font-bold text-slate-900 mt-0.5">{avgAseo}%</h3>
            <p className="text-[11px] text-emerald-600 font-semibold mt-0.5">Mapeado y limpieza piso a piso</p>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
            <Wrench className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium">Cumplimiento Mantenimiento</p>
            <h3 className="text-xl font-bold text-slate-900 mt-0.5">{avgMantenimiento}%</h3>
            <p className="text-[11px] text-blue-600 font-semibold mt-0.5">Sistemas, luces y gabinetes</p>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium">Puntaje General Promedio</p>
            <h3 className="text-xl font-bold text-slate-900 mt-0.5">{avgOverall}%</h3>
            <p className="text-[11px] text-indigo-600 font-semibold mt-0.5">Calidad integral por piso</p>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-purple-50 text-purple-600 rounded-xl">
            <Building2 className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium">Niveles x Torre</p>
            <h3 className="text-xl font-bold text-slate-900 mt-0.5">25 Niveles</h3>
            <p className="text-[11px] text-slate-500 font-medium mt-0.5">E1-E3, P4-P23, P24, P25</p>
          </div>
        </div>
      </div>

      {/* Subtab Content 1: HISTORIAL DE AUDITORÍAS */}
      {subTab === 'historial' && (
        <div className="space-y-4">
          {/* Filter and Search Bar */}
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col md:flex-row gap-3 justify-between items-center">
            <div className="flex items-center gap-2 w-full md:w-auto">
              <Filter className="w-4 h-4 text-slate-400" />
              <select
                value={filterTowerId}
                onChange={(e) => setFilterTowerId(e.target.value)}
                className="bg-white border border-slate-300 text-xs rounded-lg p-2 font-medium text-slate-800 focus:ring-2 focus:ring-blue-500 cursor-pointer"
              >
                <option value="ALL">Todas las Torres (8 Torres)</option>
                {towers.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="relative w-full md:w-72">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Buscar por auditor o notas..."
                className="w-full bg-white border border-slate-300 text-xs rounded-lg pl-9 pr-3 py-2 text-slate-800 focus:ring-2 focus:ring-blue-500 font-medium"
              />
            </div>
          </div>

          {/* Audit Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredAudits.map((audit) => (
              <div
                key={audit.id}
                className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all space-y-4 relative"
              >
                <div className="flex justify-between items-start">
                  <div>
                    <span className="px-2 py-0.5 bg-blue-50 text-blue-700 border border-blue-200 rounded-md text-[10px] font-bold uppercase">
                      {audit.towerName}
                    </span>
                    <h3 className="text-sm font-bold text-slate-900 mt-1.5 flex items-center gap-2">
                      Auditoría Piso a Piso ({audit.items.length} ítems verificados)
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5 flex items-center gap-2">
                      <User className="w-3.5 h-3.5 text-slate-400" />
                      {audit.auditorName} ({audit.auditorRole})
                    </p>
                  </div>

                  <div className="text-right">
                    <span
                      className={`inline-block px-3 py-1 rounded-full text-xs font-bold ${
                        audit.scoreOverall >= 85
                          ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                          : audit.scoreOverall >= 70
                          ? 'bg-amber-100 text-amber-800 border border-amber-300'
                          : 'bg-red-100 text-red-800 border border-red-300'
                      }`}
                    >
                      Puntaje: {audit.scoreOverall}%
                    </span>
                    <p className="text-[10px] text-slate-400 mt-1 flex items-center justify-end gap-1">
                      <Calendar className="w-3 h-3" />
                      {audit.date}
                    </p>
                  </div>
                </div>

                {/* Score Breakdown Progress Bars */}
                <div className="grid grid-cols-2 gap-3 bg-slate-50 p-3 rounded-xl border border-slate-100">
                  <div>
                    <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
                      <span>Aseo & Limpieza</span>
                      <span className="text-emerald-600">{audit.scoreAseo}%</span>
                    </div>
                    <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                      <div
                        className="bg-emerald-500 h-full rounded-full"
                        style={{ width: `${audit.scoreAseo}%` }}
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
                      <span>Mantenimiento Técnico</span>
                      <span className="text-blue-600">{audit.scoreMantenimiento}%</span>
                    </div>
                    <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                      <div
                        className="bg-blue-600 h-full rounded-full"
                        style={{ width: `${audit.scoreMantenimiento}%` }}
                      />
                    </div>
                  </div>
                </div>

                <div className="text-xs text-slate-600 bg-amber-50/50 p-2.5 rounded-lg border border-amber-200/60">
                  <strong className="text-amber-800">Observaciones:</strong>{' '}
                  {audit.generalObservations || 'Recorrido concluido sin hallazgos críticos.'}
                </div>

                {/* Actions */}
                <div className="flex justify-between items-center pt-2 border-t border-slate-100 text-xs">
                  <button
                    onClick={() => setSelectedAuditForDetail(audit)}
                    className="text-blue-600 hover:text-blue-800 font-semibold flex items-center gap-1"
                  >
                    Ver Detalle Piso por Piso
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => generateAuditReportPDF(audit)}
                      className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-lg border border-slate-300 flex items-center gap-1.5 transition-all"
                    >
                      <FileDown className="w-3.5 h-3.5 text-blue-600" />
                      PDF
                    </button>

                    {onDeleteAudit && (
                      <button
                        onClick={() => {
                          if (confirm(`¿Eliminar la auditoría de ${audit.towerName} (${audit.date})?`)) {
                            onDeleteAudit(audit.id);
                          }
                        }}
                        className="p-1.5 text-slate-400 hover:text-red-600 transition-colors"
                        title="Eliminar auditoría"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}

            {filteredAudits.length === 0 && (
              <div className="col-span-full bg-white p-12 rounded-2xl border border-slate-200 text-center space-y-3">
                <ClipboardCheck className="w-12 h-12 text-slate-300 mx-auto" />
                <h3 className="text-base font-bold text-slate-700">
                  No hay auditorías registradas
                </h3>
                <p className="text-xs text-slate-500 max-w-md mx-auto">
                  Inicie un nuevo recorrido de inspección física piso a piso en cualquiera de las 8 torres.
                </p>
                <button
                  onClick={() => setSubTab('nuevo')}
                  className="px-4 py-2 bg-blue-600 text-white text-xs font-semibold rounded-lg shadow-sm"
                >
                  Iniciar Nueva Auditoría Piso a Piso
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Subtab Content 2: MAPA ESTRUCTURADO POR NIVELES (RECORRIDO FÍSICO PISO A PISO) */}
      {subTab === 'mapa' && (
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-4 border-b border-slate-100">
              <div>
                <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <Building2 className="w-5 h-5 text-purple-600" />
                  Estructura de Inspección Individualizada Piso a Piso (25 Niveles)
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Desglose individual de los 25 niveles por cada una de las 8 torres.
                </p>
              </div>
            </div>

            {/* List of 25 Floors Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 pt-2">
              <div className="bg-indigo-50 border border-indigo-200 p-3 rounded-xl">
                <span className="text-[10px] font-bold text-indigo-700 uppercase block">Piso 25</span>
                <p className="text-xs font-bold text-slate-800">Cuarto de Elevadores</p>
                <p className="text-[10px] text-slate-500">Máquinas de tracción y AC</p>
              </div>

              <div className="bg-amber-50 border border-amber-200 p-3 rounded-xl">
                <span className="text-[10px] font-bold text-amber-700 uppercase block">Piso 24</span>
                <p className="text-xs font-bold text-slate-800">Azotea (Roof Deck)</p>
                <p className="text-[10px] text-slate-500">Tanques y Manto impermeabilizante</p>
              </div>

              {Array.from({ length: 20 }, (_, i) => 23 - i).map((floorNum) => (
                <div key={floorNum} className="bg-emerald-50/60 border border-emerald-200 p-3 rounded-xl">
                  <span className="text-[10px] font-bold text-emerald-700 uppercase block">Piso {floorNum}</span>
                  <p className="text-xs font-bold text-slate-800">Piso {floorNum} Residencial</p>
                  <p className="text-[10px] text-slate-500">Apts {floorNum}A al {floorNum}F (6 apts)</p>
                </div>
              ))}

              <div className="bg-slate-100 border border-slate-300 p-3 rounded-xl">
                <span className="text-[10px] font-bold text-slate-700 uppercase block">Estacionamiento</span>
                <p className="text-xs font-bold text-slate-800">Nivel E3 Subterráneo</p>
              </div>
              <div className="bg-slate-100 border border-slate-300 p-3 rounded-xl">
                <span className="text-[10px] font-bold text-slate-700 uppercase block">Estacionamiento</span>
                <p className="text-xs font-bold text-slate-800">Nivel E2 Subterráneo</p>
              </div>
              <div className="bg-slate-100 border border-slate-300 p-3 rounded-xl">
                <span className="text-[10px] font-bold text-slate-700 uppercase block">Estacionamiento</span>
                <p className="text-xs font-bold text-slate-800">Nivel E1 Subterráneo</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Subtab Content 3: NUEVO RECORRIDO DE AUDITORÍA */}
      {subTab === 'nuevo' && (
        <form onSubmit={handleSubmitAudit} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-6">
          <div className="flex justify-between items-center border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <ClipboardCheck className="w-5 h-5 text-blue-600" />
                Recorrido de Inspección Física Piso a Piso (1 a 1)
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Revise piso a piso desde E1 a E3, Piso 4 al 23, Azotea (P24) y Elevadores (P25).
              </p>
            </div>

            <div className="text-right bg-slate-50 px-4 py-2 rounded-xl border border-slate-200">
              <span className="text-[11px] text-slate-500 font-semibold block">Puntaje Calculado</span>
              <span
                className={`text-base font-extrabold ${
                  liveScores.scoreOverall >= 85
                    ? 'text-emerald-600'
                    : liveScores.scoreOverall >= 70
                    ? 'text-amber-600'
                    : 'text-red-600'
                }`}
              >
                Aseo: {liveScores.scoreAseo}% | Mantenimiento: {liveScores.scoreMantenimiento}% | Total: {liveScores.scoreOverall}%
              </span>
            </div>
          </div>

          {/* Header Metadata */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Seleccionar Torre</label>
              <select
                value={newTowerId}
                onChange={(e) => setNewTowerId(e.target.value)}
                className="w-full bg-white border border-slate-300 text-xs rounded-lg p-2.5 text-slate-800 font-medium focus:ring-2 focus:ring-blue-500"
              >
                {towers.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name} ({t.totalUnits} Apts)
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Nombre del Auditor / Inspector</label>
              <input
                type="text"
                required
                value={auditorName}
                onChange={(e) => setAuditorName(e.target.value)}
                className="w-full bg-white border border-slate-300 text-xs rounded-lg p-2.5 text-slate-800 font-medium focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Cargo / Rol</label>
              <input
                type="text"
                required
                value={auditorRole}
                onChange={(e) => setAuditorRole(e.target.value)}
                className="w-full bg-white border border-slate-300 text-xs rounded-lg p-2.5 text-slate-800 font-medium focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Fecha del Recorrido</label>
              <input
                type="date"
                required
                value={auditDate}
                onChange={(e) => setAuditDate(e.target.value)}
                className="w-full bg-white border border-slate-300 text-xs rounded-lg p-2.5 text-slate-800 font-medium focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          {/* Zone Quick Filter Navigation Bar */}
          <div className="flex flex-wrap items-center gap-2 bg-slate-100 p-2 rounded-xl border border-slate-200 text-xs font-semibold">
            <span className="text-slate-500 px-2">Filtrar Vista del Recorrido:</span>
            <button
              type="button"
              onClick={() => setInspectionZoneFilter('ALL')}
              className={`px-3 py-1 rounded-lg transition-all ${
                inspectionZoneFilter === 'ALL' ? 'bg-blue-600 text-white shadow-sm' : 'bg-white text-slate-700 border border-slate-300'
              }`}
            >
              Todos los Niveles ({DEFAULT_INSPECTION_ITEMS.length})
            </button>
            <button
              type="button"
              onClick={() => setInspectionZoneFilter('estacionamientos')}
              className={`px-3 py-1 rounded-lg transition-all ${
                inspectionZoneFilter === 'estacionamientos' ? 'bg-blue-600 text-white shadow-sm' : 'bg-white text-slate-700 border border-slate-300'
              }`}
            >
              Estacionamientos (E1, E2, E3)
            </button>
            <button
              type="button"
              onClick={() => setInspectionZoneFilter('pisos_residenciales')}
              className={`px-3 py-1 rounded-lg transition-all ${
                inspectionZoneFilter === 'pisos_residenciales' ? 'bg-blue-600 text-white shadow-sm' : 'bg-white text-slate-700 border border-slate-300'
              }`}
            >
              Pisos Residenciales (Piso 4 a Piso 23)
            </button>
            <button
              type="button"
              onClick={() => setInspectionZoneFilter('piso_24_azotea')}
              className={`px-3 py-1 rounded-lg transition-all ${
                inspectionZoneFilter === 'piso_24_azotea' ? 'bg-blue-600 text-white shadow-sm' : 'bg-white text-slate-700 border border-slate-300'
              }`}
            >
              Piso 24 Azotea
            </button>
            <button
              type="button"
              onClick={() => setInspectionZoneFilter('piso_25_elevadores')}
              className={`px-3 py-1 rounded-lg transition-all ${
                inspectionZoneFilter === 'piso_25_elevadores' ? 'bg-blue-600 text-white shadow-sm' : 'bg-white text-slate-700 border border-slate-300'
              }`}
            >
              Piso 25 Elevadores
            </button>
          </div>

          {/* Checklist by Zone & Individual Floor */}
          <div className="space-y-4 pt-2">
            <div className="max-h-[600px] overflow-y-auto space-y-3 pr-2">
              {DEFAULT_INSPECTION_ITEMS.map((item, idx) => {
                if (inspectionZoneFilter !== 'ALL' && item.zoneKey !== inspectionZoneFilter) {
                  return null;
                }

                const currentStatus = itemStatuses[idx] || 'conforme';
                return (
                  <div
                    key={idx}
                    className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-2 hover:bg-slate-100/60 transition-all"
                  >
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 bg-slate-800 text-white rounded text-[10px] font-bold uppercase">
                            {item.zoneName}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                              item.category === 'aseo' ? 'bg-emerald-100 text-emerald-800' : 'bg-blue-100 text-blue-800'
                            }`}
                          >
                            {item.category === 'aseo' ? 'Aseo' : 'Mantenimiento'}
                          </span>
                        </div>
                        <h4 className="text-xs font-bold text-slate-900 mt-1">{item.title}</h4>
                        <p className="text-[11px] text-slate-500">{item.description}</p>
                      </div>

                      {/* Status Selector Buttons */}
                      <div className="flex items-center gap-1.5 flex-shrink-0">
                        <button
                          type="button"
                          onClick={() => handleStatusChange(idx, 'conforme')}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 transition-all ${
                            currentStatus === 'conforme'
                              ? 'bg-emerald-600 text-white shadow-sm'
                              : 'bg-white border border-slate-300 text-slate-600 hover:bg-slate-50'
                          }`}
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Conforme
                        </button>

                        <button
                          type="button"
                          onClick={() => handleStatusChange(idx, 'observacion')}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 transition-all ${
                            currentStatus === 'observacion'
                              ? 'bg-amber-500 text-white shadow-sm'
                              : 'bg-white border border-slate-300 text-slate-600 hover:bg-slate-50'
                          }`}
                        >
                          <AlertTriangle className="w-3.5 h-3.5" />
                          Observación
                        </button>

                        <button
                          type="button"
                          onClick={() => handleStatusChange(idx, 'no_conforme')}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 transition-all ${
                            currentStatus === 'no_conforme'
                              ? 'bg-red-600 text-white shadow-sm'
                              : 'bg-white border border-slate-300 text-slate-600 hover:bg-slate-50'
                          }`}
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          No Conforme
                        </button>
                      </div>
                    </div>

                    {/* Note input for item */}
                    <div>
                      <input
                        type="text"
                        value={itemNotes[idx] || ''}
                        onChange={(e) => handleNoteChange(idx, e.target.value)}
                        placeholder={`Observación para ${item.zoneName}...`}
                        className="w-full bg-white border border-slate-300 text-xs rounded-lg p-2 text-slate-800 font-medium"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* General Observations */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Conclusión / Observaciones Generales del Auditor
            </label>
            <textarea
              rows={3}
              value={generalObs}
              onChange={(e) => setGeneralObs(e.target.value)}
              placeholder="Resumen general del recorrido piso por piso..."
              className="w-full bg-white border border-slate-300 text-xs rounded-lg p-2.5 text-slate-800 font-medium"
            ></textarea>
          </div>

          {/* Action Buttons */}
          <div className="flex justify-end gap-3 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setSubTab('historial')}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs rounded-lg border border-slate-300"
            >
              Cancelar
            </button>

            <button
              type="submit"
              className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs rounded-lg shadow-md flex items-center gap-2"
            >
              <CheckCircle2 className="w-4 h-4" />
              Guardar Auditoría Piso a Piso
            </button>
          </div>
        </form>
      )}

      {/* Audit Detail Modal / Drawer */}
      {selectedAuditForDetail && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-3xl w-full p-6 space-y-4 shadow-2xl relative max-h-[90vh] overflow-y-auto text-slate-900">
            <button
              onClick={() => setSelectedAuditForDetail(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 text-sm font-bold"
            >
              ✕
            </button>

            <div className="border-b border-slate-100 pb-3">
              <span className="px-2 py-0.5 bg-blue-100 text-blue-800 rounded text-[10px] font-bold uppercase">
                {selectedAuditForDetail.towerName}
              </span>
              <h3 className="text-base font-bold text-slate-900 mt-1">
                Detalle del Recorrido Piso a Piso - {selectedAuditForDetail.date}
              </h3>
              <p className="text-xs text-slate-500">
                Auditor: {selectedAuditForDetail.auditorName} ({selectedAuditForDetail.auditorRole})
              </p>
            </div>

            {/* Scores Overview */}
            <div className="grid grid-cols-3 gap-3 bg-slate-50 p-3 rounded-xl border border-slate-200 text-center">
              <div>
                <span className="text-[10px] text-slate-500 font-semibold block">Cumplimiento Aseo</span>
                <span className="text-base font-extrabold text-emerald-600">{selectedAuditForDetail.scoreAseo}%</span>
              </div>
              <div>
                <span className="text-[10px] text-slate-500 font-semibold block">Cumplimiento Mantenimiento</span>
                <span className="text-base font-extrabold text-blue-600">{selectedAuditForDetail.scoreMantenimiento}%</span>
              </div>
              <div>
                <span className="text-[10px] text-slate-500 font-semibold block">Puntaje Total</span>
                <span className="text-base font-extrabold text-indigo-600">{selectedAuditForDetail.scoreOverall}%</span>
              </div>
            </div>

            {/* Checklist items list */}
            <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
              <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wide">Puntos Verificados ({selectedAuditForDetail.items.length}):</h4>
              {selectedAuditForDetail.items.map((it, i) => (
                <div key={i} className="p-2.5 bg-slate-50 rounded-lg border border-slate-200 text-xs space-y-1">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-slate-800">{it.zoneName} - {it.title}</span>
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        it.status === 'conforme'
                          ? 'bg-emerald-100 text-emerald-800'
                          : it.status === 'observacion'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-red-100 text-red-800'
                      }`}
                    >
                      {it.status.toUpperCase()}
                    </span>
                  </div>
                  {it.notes && <p className="text-slate-600 italic">Notas: {it.notes}</p>}
                </div>
              ))}
            </div>

            <div className="flex justify-between items-center pt-3 border-t border-slate-100">
              <button
                onClick={() => generateAuditReportPDF(selectedAuditForDetail)}
                className="px-4 py-2 bg-blue-600 text-white font-semibold text-xs rounded-lg shadow-sm flex items-center gap-1.5"
              >
                <FileDown className="w-4 h-4" />
                Descargar Informe PDF Completo
              </button>

              <button
                onClick={() => setSelectedAuditForDetail(null)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs rounded-lg border border-slate-300"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
