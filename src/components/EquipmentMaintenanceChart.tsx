import React, { useState, useMemo } from 'react';
import {
  ResponsiveContainer,
  ComposedChart,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
  Cell,
  ReferenceLine
} from 'recharts';
import {
  Calendar,
  Clock,
  ShieldAlert,
  CheckCircle2,
  AlertTriangle,
  Wrench,
  Filter,
  BarChart3,
  TrendingUp,
  Info,
  ChevronRight
} from 'lucide-react';
import { EquipmentItem, MaintenanceTask, Tower } from '../types';
import { EQUIPMENT_CATEGORIES } from '../data/categories';

interface EquipmentMaintenanceChartProps {
  equipmentList: EquipmentItem[];
  tasks: MaintenanceTask[];
  towers: Tower[];
  onSelectEquipment?: (equipmentId: string) => void;
}

const FREQUENCY_DAYS: Record<string, number> = {
  Semanal: 7,
  Mensual: 30,
  Trimestral: 90,
  Semestral: 180,
  Anual: 365
};

export const EquipmentMaintenanceChart: React.FC<EquipmentMaintenanceChartProps> = ({
  equipmentList,
  tasks,
  towers,
  onSelectEquipment
}) => {
  const [selectedTower, setSelectedTower] = useState<string>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [chartMode, setChartMode] = useState<'individual' | 'categories'>('individual');

  // Process data for each equipment item
  const processedData = useMemo(() => {
    const today = new Date();

    return equipmentList
      .filter((eq) => {
        if (selectedTower !== 'all' && eq.towerId !== selectedTower) return false;
        if (selectedCategory !== 'all' && eq.categoryKey !== selectedCategory) return false;
        return true;
      })
      .map((eq) => {
        // 1. Calculate Age
        const installDate = eq.installationDate ? new Date(eq.installationDate) : new Date(today.getFullYear() - 2, 0, 1);
        const ageTime = Math.max(0, today.getTime() - installDate.getTime());
        const ageDays = Math.floor(ageTime / (1000 * 3600 * 24));
        const ageYears = Number((ageDays / 365.25).toFixed(1));
        const ageMonths = Math.round(ageDays / 30.4);

        // 2. Frequency Lookup
        const catInfo = EQUIPMENT_CATEGORIES.find((c) => c.key === eq.categoryKey);
        const frequency = catInfo?.defaultFrequency || 'Mensual';
        const freqDays = FREQUENCY_DAYS[frequency] || 30;

        // 3. Last Maintenance Date calculation
        // Look for completed task or notes
        const eqTasks = tasks.filter(
          (t) =>
            t.towerId === eq.towerId &&
            t.categoryKey === eq.categoryKey &&
            (t.status === 'completado' || t.completedDate)
        );

        let lastMaintDate = installDate;
        if (eqTasks.length > 0) {
          const latestTask = eqTasks.sort((a, b) => {
            const dateA = new Date(a.completedDate || a.scheduledDate).getTime();
            const dateB = new Date(b.completedDate || b.scheduledDate).getTime();
            return dateB - dateA;
          })[0];
          lastMaintDate = new Date(latestTask.completedDate || latestTask.scheduledDate);
        } else if (eq.notes && eq.notes.length > 0) {
          const maintNotes = eq.notes.filter((n) => n.type === 'mantenimiento' || n.type === 'inspeccion');
          if (maintNotes.length > 0) {
            lastMaintDate = new Date(maintNotes[0].date);
          }
        }

        // 4. Calculate Next Preventive Maintenance Date based on frequency
        let nextMaintDate = new Date(lastMaintDate.getTime() + freqDays * 86400000);
        // If next date is far in the past (due to outdated install date), project next cycle from today
        if (nextMaintDate.getTime() < today.getTime() - 30 * 86400000) {
          const cycleMs = freqDays * 86400000;
          const elapsed = today.getTime() - installDate.getTime();
          const cycles = Math.floor(elapsed / cycleMs);
          nextMaintDate = new Date(installDate.getTime() + (cycles + 1) * cycleMs);
        }

        const daysUntilNext = Math.round((nextMaintDate.getTime() - today.getTime()) / (1000 * 3600 * 24));

        let maintenanceStatus: 'Vencido' | 'Próximo' | 'En Fecha' = 'En Fecha';
        let statusColor = '#10b981'; // Emerald
        if (daysUntilNext < 0) {
          maintenanceStatus = 'Vencido';
          statusColor = '#ef4444'; // Red
        } else if (daysUntilNext <= 15) {
          maintenanceStatus = 'Próximo';
          statusColor = '#f59e0b'; // Amber
        }

        // Format short name for chart axis
        const shortCode = eq.code ? eq.code.replace('EQ-', '') : eq.id;
        const shortLabel = `${shortCode} (${eq.brand})`;

        return {
          id: eq.id,
          code: eq.code,
          name: eq.name,
          shortLabel,
          brand: eq.brand,
          model: eq.model,
          towerName: eq.towerName,
          categoryKey: eq.categoryKey,
          categoryName: eq.categoryName,
          frequency,
          freqDays,
          installationDate: eq.installationDate || 'N/A',
          ageYears,
          ageMonths,
          lastMaintFormatted: lastMaintDate.toISOString().split('T')[0],
          nextMaintFormatted: nextMaintDate.toISOString().split('T')[0],
          daysUntilNext,
          maintenanceStatus,
          statusColor
        };
      })
      .sort((a, b) => a.daysUntilNext - b.daysUntilNext); // Sort by most urgent next maintenance
  }, [equipmentList, tasks, selectedTower, selectedCategory]);

  // Aggregated Data by Category
  const categoryAggregatedData = useMemo(() => {
    const map = new Map<string, { categoryName: string; count: number; totalAge: number; freq: string; overdue: number }>();

    processedData.forEach((item) => {
      const existing = map.get(item.categoryKey) || {
        categoryName: item.categoryName,
        count: 0,
        totalAge: 0,
        freq: item.frequency,
        overdue: 0
      };

      existing.count += 1;
      existing.totalAge += item.ageYears;
      if (item.daysUntilNext <= 15) {
        existing.overdue += 1;
      }
      map.set(item.categoryKey, existing);
    });

    return Array.from(map.entries()).map(([key, val]) => ({
      categoryKey: key,
      categoryName: val.categoryName.length > 25 ? val.categoryName.substring(0, 22) + '...' : val.categoryName,
      fullCategoryName: val.categoryName,
      equipmentCount: val.count,
      avgAgeYears: Number((val.totalAge / val.count).toFixed(1)),
      frequency: val.freq,
      overdueCount: val.overdue
    }));
  }, [processedData]);

  // KPIs
  const totalEquipments = processedData.length;
  const overdueCount = processedData.filter((d) => d.daysUntilNext < 0).length;
  const upcomingCount = processedData.filter((d) => d.daysUntilNext >= 0 && d.daysUntilNext <= 15).length;
  const avgAgeOverall = totalEquipments > 0 ? (processedData.reduce((acc, d) => acc + d.ageYears, 0) / totalEquipments).toFixed(1) : '0';

  // Custom Recharts Tooltip
  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-slate-900/95 backdrop-blur-md text-white p-3.5 rounded-xl border border-slate-700 shadow-xl text-xs space-y-2 max-w-xs z-50">
          <div className="border-b border-slate-700 pb-2">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono font-bold text-purple-400">{data.code}</span>
              <span
                className="px-2 py-0.5 rounded-full text-[10px] font-bold text-white"
                style={{ backgroundColor: data.statusColor }}
              >
                {data.maintenanceStatus}
              </span>
            </div>
            <p className="font-bold text-sm text-white mt-1">{data.name}</p>
            <p className="text-[11px] text-slate-300">
              {data.brand} — {data.model} | <strong className="text-slate-200">{data.towerName}</strong>
            </p>
          </div>

          <div className="space-y-1 text-[11px] text-slate-300">
            <div className="flex justify-between">
              <span>📅 Fecha Instalación:</span>
              <span className="font-medium text-white">{data.installationDate}</span>
            </div>
            <div className="flex justify-between">
              <span>⏳ Antigüedad:</span>
              <span className="font-bold text-purple-300">{data.ageYears} años ({data.ageMonths} meses)</span>
            </div>
            <div className="flex justify-between">
              <span>🔄 Frecuencia Configurada:</span>
              <span className="font-medium text-amber-300">{data.frequency} ({data.freqDays} días)</span>
            </div>
            <div className="flex justify-between border-t border-slate-800 pt-1">
              <span>🛠️ Próximo Preventivo:</span>
              <span className="font-bold text-emerald-400">{data.nextMaintFormatted}</span>
            </div>
            <div className="flex justify-between">
              <span>⏱️ Días Restantes:</span>
              <span
                className={`font-bold ${
                  data.daysUntilNext < 0
                    ? 'text-red-400'
                    : data.daysUntilNext <= 15
                    ? 'text-amber-400'
                    : 'text-emerald-400'
                }`}
              >
                {data.daysUntilNext < 0 ? `Vencido hace ${Math.abs(data.daysUntilNext)} días` : `En ${data.daysUntilNext} días`}
              </span>
            </div>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-5">
      {/* HEADER & CONTROLS */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-4">
        <div className="space-y-0.5">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-purple-50 text-purple-600 rounded-xl border border-purple-200">
              <BarChart3 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-black text-slate-900 tracking-tight">
                Análisis de Antigüedad y Próximos Mantenimientos Preventivos
              </h2>
              <p className="text-xs text-slate-500 font-medium">
                Visualización interactiva de flota de equipos según antigüedad e intervalo de frecuencia preventiva
              </p>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-2 text-xs font-medium">
          {/* Mode switch */}
          <div className="bg-slate-100 p-1 rounded-xl flex items-center border border-slate-200">
            <button
              onClick={() => setChartMode('individual')}
              className={`px-3 py-1.5 rounded-lg font-bold transition-all ${
                chartMode === 'individual' ? 'bg-white text-purple-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Por Equipo
            </button>
            <button
              onClick={() => setChartMode('categories')}
              className={`px-3 py-1.5 rounded-lg font-bold transition-all ${
                chartMode === 'categories' ? 'bg-white text-purple-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Por Categoría
            </button>
          </div>

          {/* Tower Selector */}
          <select
            value={selectedTower}
            onChange={(e) => setSelectedTower(e.target.value)}
            className="p-2 bg-slate-50 border border-slate-300 rounded-xl text-slate-700 font-bold focus:ring-2 focus:ring-purple-500"
          >
            <option value="all">Todas las Torres</option>
            {towers.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>

          {/* Category Selector */}
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="p-2 bg-slate-50 border border-slate-300 rounded-xl text-slate-700 font-bold focus:ring-2 focus:ring-purple-500 max-w-[180px]"
          >
            <option value="all">Todas las Categorías</option>
            {EQUIPMENT_CATEGORIES.map((c) => (
              <option key={c.key} value={c.key}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* SUMMARY KPIs */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
        <div className="p-3 bg-purple-50/60 border border-purple-100 rounded-xl space-y-0.5">
          <span className="text-[10px] uppercase font-bold text-purple-700 tracking-wider">Antigüedad Promedio</span>
          <p className="text-xl font-black text-purple-900">{avgAgeOverall} Años</p>
          <p className="text-[10px] text-purple-600 font-medium">Vida útil estimada activa</p>
        </div>

        <div className="p-3 bg-red-50/60 border border-red-100 rounded-xl space-y-0.5">
          <span className="text-[10px] uppercase font-bold text-red-700 tracking-wider">Preventivos Vencidos</span>
          <p className="text-xl font-black text-red-600">{overdueCount}</p>
          <p className="text-[10px] text-red-700 font-medium">Requieren servicio inmediato</p>
        </div>

        <div className="p-3 bg-amber-50/60 border border-amber-100 rounded-xl space-y-0.5">
          <span className="text-[10px] uppercase font-bold text-amber-700 tracking-wider">Próximos (&lt; 15 Días)</span>
          <p className="text-xl font-black text-amber-600">{upcomingCount}</p>
          <p className="text-[10px] text-amber-700 font-medium">Programación pronta sugerida</p>
        </div>

        <div className="p-3 bg-emerald-50/60 border border-emerald-100 rounded-xl space-y-0.5">
          <span className="text-[10px] uppercase font-bold text-emerald-700 tracking-wider">Mantenimiento al Día</span>
          <p className="text-xl font-black text-emerald-600">{totalEquipments - overdueCount - upcomingCount}</p>
          <p className="text-[10px] text-emerald-700 font-medium">Dentro del ciclo configurado</p>
        </div>
      </div>

      {/* RECHARTS VISUALIZATION */}
      {processedData.length === 0 ? (
        <div className="p-8 text-center bg-slate-50 rounded-2xl border border-dashed border-slate-200 text-slate-500 space-y-2">
          <Info className="w-8 h-8 text-slate-400 mx-auto" />
          <p className="text-xs font-bold">No se encontraron equipos para los filtros seleccionados.</p>
        </div>
      ) : chartMode === 'individual' ? (
        <div className="space-y-3">
          <div className="flex items-center justify-between text-xs text-slate-500 font-medium px-1">
            <span>
              Mostrando <strong className="text-slate-800">{processedData.length}</strong> equipos. Barras moradas = Antigüedad (Años). Barras de color = Días para Próximo Preventivo.
            </span>
            <div className="flex items-center gap-3 text-[11px] font-bold">
              <span className="flex items-center gap-1 text-emerald-600">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span> En Fecha (&gt;15d)
              </span>
              <span className="flex items-center gap-1 text-amber-600">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span> Próximo (&le;15d)
              </span>
              <span className="flex items-center gap-1 text-red-600">
                <span className="w-2.5 h-2.5 rounded-full bg-red-500"></span> Vencido (&lt;0d)
              </span>
            </div>
          </div>

          <div className="w-full h-[320px]">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart
                data={processedData}
                margin={{ top: 15, right: 20, left: 0, bottom: 45 }}
                onClick={(e: any) => {
                  if (e && e.activePayload && e.activePayload[0] && onSelectEquipment) {
                    onSelectEquipment(e.activePayload[0].payload.id);
                  }
                }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                <XAxis
                  dataKey="shortLabel"
                  tick={{ fontSize: 10, fill: '#64748b' }}
                  interval={0}
                  angle={-30}
                  textAnchor="end"
                />
                <YAxis
                  yAxisId="left"
                  orientation="left"
                  stroke="#8b5cf6"
                  tick={{ fontSize: 10, fill: '#8b5cf6' }}
                  label={{ value: 'Antigüedad (Años)', angle: -90, position: 'insideLeft', style: { fontSize: '10px', fill: '#8b5cf6' } }}
                />
                <YAxis
                  yAxisId="right"
                  orientation="right"
                  stroke="#64748b"
                  tick={{ fontSize: 10, fill: '#64748b' }}
                  label={{ value: 'Días p/ Próximo Preventivo', angle: 90, position: 'insideRight', style: { fontSize: '10px', fill: '#64748b' } }}
                />
                <Tooltip content={<CustomTooltip />} />
                <ReferenceLine yAxisId="right" y={0} stroke="#ef4444" strokeDasharray="3 3" label={{ value: 'Fecha Límite', fill: '#ef4444', fontSize: 9 }} />

                {/* Bar 1: Age in Years */}
                <Bar
                  yAxisId="left"
                  dataKey="ageYears"
                  name="Antigüedad (Años)"
                  fill="#8b5cf6"
                  radius={[6, 6, 0, 0]}
                  barSize={18}
                />

                {/* Bar 2: Days until Next Preventive Maintenance */}
                <Bar
                  yAxisId="right"
                  dataKey="daysUntilNext"
                  name="Días p/ Próximo Preventivo"
                  radius={[6, 6, 0, 0]}
                  barSize={18}
                >
                  {processedData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.statusColor} />
                  ))}
                </Bar>
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>
      ) : (
        /* CATEGORY AGGREGATED MODE */
        <div className="space-y-3">
          <p className="text-xs text-slate-500 font-medium px-1">
            Antigüedad Promedio y Cantidad de Mantenimientos Próximos por Categoría / Sistema:
          </p>

          <div className="w-full h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={categoryAggregatedData}
                margin={{ top: 15, right: 20, left: 0, bottom: 45 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                <XAxis
                  dataKey="categoryName"
                  tick={{ fontSize: 10, fill: '#64748b' }}
                  interval={0}
                  angle={-25}
                  textAnchor="end"
                />
                <YAxis
                  yAxisId="left"
                  orientation="left"
                  stroke="#8b5cf6"
                  tick={{ fontSize: 10, fill: '#8b5cf6' }}
                  label={{ value: 'Promedio Antigüedad (Años)', angle: -90, position: 'insideLeft', style: { fontSize: '10px', fill: '#8b5cf6' } }}
                />
                <YAxis
                  yAxisId="right"
                  orientation="right"
                  stroke="#f59e0b"
                  tick={{ fontSize: 10, fill: '#f59e0b' }}
                  label={{ value: 'Equipos con Preventivo Próximo', angle: 90, position: 'insideRight', style: { fontSize: '10px', fill: '#f59e0b' } }}
                />
                <Tooltip
                  formatter={(value: any, name: any) => [
                    name === 'avgAgeYears' ? `${value} Años` : `${value} Equipos`,
                    name === 'avgAgeYears' ? 'Antigüedad Promedio' : 'Preventivos Próximos / Vencidos'
                  ]}
                />
                <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                <Bar yAxisId="left" dataKey="avgAgeYears" name="Antigüedad Promedio (Años)" fill="#8b5cf6" radius={[6, 6, 0, 0]} barSize={24} />
                <Bar yAxisId="right" dataKey="overdueCount" name="Preventivos Próximos / Vencidos" fill="#f59e0b" radius={[6, 6, 0, 0]} barSize={24} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* QUICK TABLE LIST OF UPCOMING PREVENTIVE MAINTENANCES */}
      <div className="border-t border-slate-100 pt-4 space-y-2">
        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center justify-between">
          <span>Cronograma Sugerido de Mantenimiento Preventivo (Top Atenciones Próximas)</span>
          <span className="text-[10px] text-purple-600 font-semibold lowercase">Basado en Frecuencia Configurada</span>
        </h4>

        <div className="border border-slate-200 rounded-xl overflow-hidden overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200">
              <tr>
                <th className="p-2.5">Código / Equipo</th>
                <th className="p-2.5">Marca / Modelo</th>
                <th className="p-2.5">Torre</th>
                <th className="p-2.5">Antigüedad</th>
                <th className="p-2.5">Frecuencia</th>
                <th className="p-2.5">Próximo Preventivo</th>
                <th className="p-2.5 text-right">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {processedData.slice(0, 5).map((item) => (
                <tr key={item.id} className="hover:bg-slate-50 transition-colors">
                  <td className="p-2.5">
                    <div className="font-mono font-bold text-purple-700 text-[11px]">{item.code}</div>
                    <div className="font-bold text-slate-900">{item.name}</div>
                  </td>
                  <td className="p-2.5 text-slate-600">
                    {item.brand} <span className="text-slate-400">({item.model})</span>
                  </td>
                  <td className="p-2.5 font-semibold text-slate-700">{item.towerName}</td>
                  <td className="p-2.5 text-slate-700 font-medium">
                    {item.ageYears} años
                  </td>
                  <td className="p-2.5">
                    <span className="px-2 py-0.5 rounded-md bg-purple-50 text-purple-700 border border-purple-200 font-bold text-[10px]">
                      {item.frequency}
                    </span>
                  </td>
                  <td className="p-2.5">
                    <div className="font-bold text-slate-800">{item.nextMaintFormatted}</div>
                    <span
                      className={`text-[10px] font-bold ${
                        item.daysUntilNext < 0
                          ? 'text-red-600'
                          : item.daysUntilNext <= 15
                          ? 'text-amber-600'
                          : 'text-emerald-600'
                      }`}
                    >
                      {item.daysUntilNext < 0 ? `Vencido (${Math.abs(item.daysUntilNext)}d)` : `En ${item.daysUntilNext} días`}
                    </span>
                  </td>
                  <td className="p-2.5 text-right">
                    {onSelectEquipment && (
                      <button
                        onClick={() => onSelectEquipment(item.id)}
                        className="px-2.5 py-1 bg-white hover:bg-slate-100 border border-slate-300 text-slate-700 rounded-lg text-[11px] font-bold transition-all inline-flex items-center gap-1"
                      >
                        <span>Ver Hoja</span>
                        <ChevronRight className="w-3 h-3 text-slate-400" />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
