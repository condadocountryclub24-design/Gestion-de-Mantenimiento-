import React, { useState, useMemo } from 'react';
import {
  Activity,
  CheckCircle2,
  Clock,
  AlertTriangle,
  DollarSign,
  Building,
  Building2,
  TrendingUp,
  ArrowUpRight,
  ShieldAlert,
  Calendar,
  Users2,
  Send,
  Zap,
  Wrench,
  BarChart3,
  BarChart2,
  ChevronDown,
  ChevronUp,
  PieChart as PieChartIcon,
  Layers,
  QrCode,
  Target,
  Timer,
  Sparkles,
  Filter
} from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  Cell,
  PieChart,
  Pie,
  ComposedChart,
  AreaChart,
  Area,
  ReferenceLine
} from 'recharts';
import { MaintenanceTask, EquipmentFailure, SupplierVisit, PerformanceMetrics, Tower, EquipmentItem } from '../types';
import { GoogleDriveTimeline } from './GoogleDriveTimeline';
import { generateTowerKPIReportPDF } from '../utils/pdfGenerator';

interface DashboardViewProps {
  tasks: MaintenanceTask[];
  failures: EquipmentFailure[];
  visits: SupplierVisit[];
  metrics: PerformanceMetrics;
  towers: Tower[];
  selectedTowerId: string;
  equipmentList?: EquipmentItem[];
  onNavigateToTab: (tab: any) => void;
  onSendEmailNotification: (visit: SupplierVisit) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  tasks,
  failures,
  visits,
  metrics,
  towers,
  selectedTowerId,
  equipmentList = [],
  onNavigateToTab,
  onSendEmailNotification
}) => {
  const [showTotal, setShowTotal] = useState(true);
  const [showCriticas, setShowCriticas] = useState(true);
  const [showResueltas, setShowResueltas] = useState(true);
  const [towerViewMode, setTowerViewMode] = useState<'cards' | 'table' | 'chart'>('table');
  const [complianceFilter, setComplianceFilter] = useState<'ALL' | 'OPTIMO' | 'ATENCION' | 'CRITICO'>('ALL');

  // Controles interactivos para la sección dedicada de Recharts (Cumplimiento de tareas y MTTR)
  const [rechartsTimeframe, setRechartsTimeframe] = useState<'12M' | '6M' | '3M'>('12M');
  const [rechartsViewMode, setRechartsViewMode] = useState<'both' | 'compliance' | 'mttr'>('both');

  const timeframeMonthsCount = rechartsTimeframe === '3M' ? 3 : rechartsTimeframe === '6M' ? 6 : 12;

  const filteredTasks = selectedTowerId === 'ALL' ? tasks : tasks.filter((t) => t.towerId === selectedTowerId);
  const filteredFailures = selectedTowerId === 'ALL' ? failures : failures.filter((f) => f.towerId === selectedTowerId);
  const filteredVisits = selectedTowerId === 'ALL' ? visits : visits.filter((v) => v.towerId === selectedTowerId);

  // 1. Cumplimiento de Tareas Mensuales (% & Volúmenes para Recharts)
  const taskComplianceByMonth = useMemo(() => {
    const months = [];
    const now = new Date();
    for (let i = timeframeMonthsCount - 1; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const year = d.getFullYear();
      const monthNum = d.getMonth();
      const monthStr = String(monthNum + 1).padStart(2, '0');
      const yearMonthKey = `${year}-${monthStr}`;
      const monthNames = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
      const label = `${monthNames[monthNum]} ${year.toString().slice(-2)}`;

      const monthTasks = filteredTasks.filter((t) => {
        const dateStr = t.completedDate || t.scheduledDate;
        return dateStr && dateStr.startsWith(yearMonthKey);
      });

      const totalTasks = monthTasks.length;
      const completadas = monthTasks.filter((t) => t.status === 'completado').length;
      const enProceso = monthTasks.filter((t) => t.status === 'en_proceso').length;
      const pendientes = monthTasks.filter((t) => t.status === 'pendiente' || t.status === 'atrasado').length;
      const cumplimientoPct = totalTasks > 0 ? Math.min(100, Math.round((completadas / totalTasks) * 100)) : 100;

      months.push({
        mes: label,
        yearMonthKey,
        totalTasks,
        completadas,
        enProceso,
        pendientes,
        cumplimientoPct,
        metaPct: 90
      });
    }
    return months;
  }, [filteredTasks, timeframeMonthsCount]);

  // 2. Tiempo Medio de Resolución de Fallas (MTTR en Horas para Recharts)
  const failureMTTRByMonth = useMemo(() => {
    const months = [];
    const now = new Date();
    for (let i = timeframeMonthsCount - 1; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const year = d.getFullYear();
      const monthNum = d.getMonth();
      const monthStr = String(monthNum + 1).padStart(2, '0');
      const yearMonthKey = `${year}-${monthStr}`;
      const monthNames = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
      const label = `${monthNames[monthNum]} ${year.toString().slice(-2)}`;

      const monthFailures = filteredFailures.filter((f) => {
        const dateStr = f.createdDate || f.startTime;
        return dateStr && dateStr.startsWith(yearMonthKey);
      });

      const totalFailures = monthFailures.length;
      const resueltas = monthFailures.filter((f) => f.status === 'resuelta');
      const totalHours = monthFailures.reduce((acc, f) => acc + (f.downtimeHours || 0), 0);

      const mttrPromedio = resueltas.length > 0
        ? Math.round((resueltas.reduce((acc, f) => acc + (f.downtimeHours || 0), 0) / resueltas.length) * 10) / 10
        : totalFailures > 0
        ? Math.round((totalHours / totalFailures) * 10) / 10
        : 3.8;

      const criticalFailures = monthFailures.filter((f) => f.priority === 'critica' || f.priority === 'alta');
      const mttrCriticas = criticalFailures.length > 0
        ? Math.round((criticalFailures.reduce((acc, f) => acc + (f.downtimeHours || 0), 0) / criticalFailures.length) * 10) / 10
        : 4.5;

      months.push({
        mes: label,
        yearMonthKey,
        totalFailures,
        resueltasCount: resueltas.length,
        totalDowntimeHours: Math.round(totalHours * 10) / 10,
        mttrPromedio,
        mttrCriticas,
        metaMTTR: 6.0
      });
    }
    return months;
  }, [filteredFailures, timeframeMonthsCount]);

  // Averages for selected timeframe
  const avgTaskCompliancePct = Math.round(
    taskComplianceByMonth.reduce((acc, m) => acc + m.cumplimientoPct, 0) / (taskComplianceByMonth.length || 1)
  );

  const avgResolutionMTTR = (
    failureMTTRByMonth.reduce((acc, m) => acc + m.mttrPromedio, 0) / (failureMTTRByMonth.length || 1)
  ).toFixed(1);

  // Mantenimientos Realizados por Mes (Bar Chart)
  const completedMaintenancesByMonth = useMemo(() => {
    const months: { [key: string]: { mes: string; completados: number; totalCost: number } } = {};
    const now = new Date();
    for (let i = 11; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const label = d.toLocaleDateString('es-ES', { month: 'short' }).replace('.', '').toUpperCase();
      months[key] = { mes: label, completados: 0, totalCost: 0 };
    }

    tasks.forEach((t) => {
      if (t.status === 'completado') {
        const dateStr = t.completedDate || t.scheduledDate;
        if (dateStr) {
          const key = dateStr.substring(0, 7);
          if (months[key]) {
            months[key].completados += 1;
            months[key].totalCost += t.costEstimate || 0;
          }
        }
      }
    });

    return Object.values(months);
  }, [tasks]);

  // Estado Actual de los Equipos (Donut Chart: Operativos vs. En Falla)
  const equipmentStatusDonutData = useMemo(() => {
    let operative = 0;
    let inMaintenance = 0;
    let withFailure = 0;
    let outOfService = 0;

    if (equipmentList && equipmentList.length > 0) {
      equipmentList.forEach((e) => {
        if (e.status === 'operativo') operative++;
        else if (e.status === 'en_mantenimiento') inMaintenance++;
        else if (e.status === 'con_falla') withFailure++;
        else if (e.status === 'fuera_de_servicio') outOfService++;
      });
    } else {
      withFailure = failures.filter((f) => f.status === 'abierta' || f.status === 'en_reparacion').length;
      inMaintenance = tasks.filter((t) => t.status === 'en_proceso').length;
      operative = Math.max(12 - withFailure - inMaintenance, 8);
      outOfService = 1;
    }

    const total = operative + inMaintenance + withFailure + outOfService;

    return [
      { name: 'Operativos', value: operative, color: '#10b981', percentage: total > 0 ? Math.round((operative / total) * 100) : 0 },
      { name: 'En Mantenimiento', value: inMaintenance, color: '#f59e0b', percentage: total > 0 ? Math.round((inMaintenance / total) * 100) : 0 },
      { name: 'En Falla', value: withFailure, color: '#ef4444', percentage: total > 0 ? Math.round((withFailure / total) * 100) : 0 },
      { name: 'Fuera de Servicio', value: outOfService, color: '#64748b', percentage: total > 0 ? Math.round((outOfService / total) * 100) : 0 }
    ].filter(item => item.value > 0);
  }, [equipmentList, failures, tasks]);
  const [expandedCard, setExpandedCard] = useState<string | null>(null);

  const toggleCardExpand = (cardKey: string) => {
    setExpandedCard(expandedCard === cardKey ? null : cardKey);
  };

  const completedTasksCount = filteredTasks.filter((t) => t.status === 'completado').length;
  const totalTasksCount = filteredTasks.length || 1;
  const liveComplianceRate = Math.round((completedTasksCount / totalTasksCount) * 100);

  const activeFailures = filteredFailures.filter((f) => f.status !== 'resuelta');

  // Distribution of failures by tower dataset for Recharts
  const failuresByTowerData = useMemo(() => {
    return towers.map((tower, idx) => {
      const towerFailures = failures.filter((f) => f.towerId === tower.id);
      const criticalCount = towerFailures.filter((f) => f.priority === 'critica' || f.priority === 'alta').length;
      const mediumLowCount = towerFailures.length - criticalCount;
      const totalDowntime = towerFailures.reduce((acc, f) => acc + (f.downtimeHours || 0), 0);

      const colors = ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899', '#06b6d4'];

      return {
        name: tower.name,
        code: tower.code,
        totalFailures: towerFailures.length,
        criticalCount,
        mediumLowCount,
        totalDowntime: Math.round(totalDowntime * 10) / 10,
        color: colors[idx % colors.length]
      };
    });
  }, [towers, failures]);

  // Monthly Progress: Preventive Tasks vs Corrective Failures
  const monthlyMaintenanceComparison = useMemo(() => {
    const months = [];
    const now = new Date();
    for (let i = 11; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const year = d.getFullYear();
      const monthNum = d.getMonth();
      const monthStr = (monthNum + 1).toString().padStart(2, '0');
      const yearMonthKey = `${year}-${monthStr}`;

      const monthNames = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
      const label = `${monthNames[monthNum]} ${year.toString().slice(-2)}`;

      // Preventive tasks completed in this month
      const prevCompleted = tasks.filter((t) => {
        const dateStr = t.completedDate || t.scheduledDate;
        return dateStr && dateStr.startsWith(yearMonthKey) && t.status === 'completado';
      }).length;

      // Corrective failures reported in this month
      const corrReported = failures.filter((f) => {
        const dateStr = f.createdDate || f.startTime;
        return dateStr && dateStr.startsWith(yearMonthKey);
      }).length;

      const totalWork = prevCompleted + corrReported || 1;
      const proactiveRatio = Math.round((prevCompleted / totalWork) * 100);

      months.push({
        mes: label,
        yearMonthKey,
        'Mantenimientos Preventivos': prevCompleted,
        'Fallas Correctivas': corrReported,
        'Ratio Proactivo (%)': proactiveRatio
      });
    }
    return months;
  }, [tasks, failures]);

  // Generate last 12 months data for recharts line chart
  const monthlyData = useMemo(() => {
    const months = [];
    const now = new Date();
    // 11 months ago to current month
    for (let i = 11; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const year = d.getFullYear();
      const monthNum = d.getMonth(); // 0 - 11
      const monthStr = (monthNum + 1).toString().padStart(2, '0');
      const yearMonthKey = `${year}-${monthStr}`; // "2025-08"

      const monthNames = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
      const label = `${monthNames[monthNum]} ${year.toString().slice(-2)}`;

      // Filter failures for this month
      const monthFailures = filteredFailures.filter((f) => {
        const dateStr = f.createdDate || f.startTime;
        return dateStr && dateStr.startsWith(yearMonthKey);
      });

      const total = monthFailures.length;
      const criticas = monthFailures.filter((f) => f.priority === 'critica' || f.priority === 'alta').length;
      const resueltas = monthFailures.filter((f) => f.status === 'resuelta').length;
      const downtimeHours = Math.round(monthFailures.reduce((acc, curr) => acc + (curr.downtimeHours || 0), 0) * 10) / 10;

      months.push({
        mes: label,
        yearMonthKey,
        total,
        criticas,
        resueltas,
        downtimeHours
      });
    }
    return months;
  }, [filteredFailures]);

  const totalYearIncidents = monthlyData.reduce((acc, m) => acc + m.total, 0);
  const avgMonthlyIncidents = (totalYearIncidents / 12).toFixed(1);
  const peakMonth = useMemo(() => {
    return [...monthlyData].sort((a, b) => b.total - a.total)[0];
  }, [monthlyData]);

  // Tower-by-Tower Compliance & KPI Computation
  const towerKPIs = useMemo(() => {
    return towers.map((t) => {
      const tTasks = tasks.filter((task) => task.towerId === t.id);
      const tTasksCompleted = tTasks.filter((task) => task.status === 'completado').length;
      const taskCompliance = tTasks.length > 0 ? Math.round((tTasksCompleted / tTasks.length) * 100) : 100;

      const tFailures = failures.filter((f) => f.towerId === t.id);
      const tFailuresResolved = tFailures.filter((f) => f.status === 'resuelta').length;
      const failureResolutionPct = tFailures.length > 0 ? Math.round((tFailuresResolved / tFailures.length) * 100) : 100;
      const totalDowntime = tFailures.reduce((acc, f) => acc + (f.downtimeHours || 0), 0);

      const tVisits = visits.filter((v) => v.towerId === t.id);
      const tVisitsCompleted = tVisits.filter((v) => v.status === 'completado').length;
      const visitCompliance = tVisits.length > 0 ? Math.round((tVisitsCompleted / tVisits.length) * 100) : 100;

      const totalSpent = tTasks.reduce((acc, task) => acc + (task.costEstimate || 0), 0) +
                         tVisits.reduce((acc, visit) => acc + (visit.costEstimate || 0), 0);

      // Overall health index
      const overallCompliance = Math.round((taskCompliance * 0.5) + (failureResolutionPct * 0.3) + (visitCompliance * 0.2));

      let riskStatus: { label: string; color: string; badge: string } = {
        label: 'Óptimo (Bajo)',
        color: 'text-emerald-700 bg-emerald-50 border-emerald-200',
        badge: 'bg-emerald-500'
      };

      if (overallCompliance < 70 || tFailures.some((f) => f.priority === 'critica' && f.status !== 'resuelta')) {
        riskStatus = {
          label: 'Riesgo Crítico',
          color: 'text-red-700 bg-red-50 border-red-200',
          badge: 'bg-red-500'
        };
      } else if (overallCompliance < 85) {
        riskStatus = {
          label: 'Atención Requerida',
          color: 'text-amber-700 bg-amber-50 border-amber-200',
          badge: 'bg-amber-500'
        };
      }

      return {
        tower: t,
        totalTasks: tTasks.length,
        completedTasks: tTasksCompleted,
        taskCompliance,
        totalFailures: tFailures.length,
        resolvedFailures: tFailuresResolved,
        failureResolutionPct,
        totalDowntime,
        totalVisits: tVisits.length,
        completedVisits: tVisitsCompleted,
        visitCompliance,
        totalSpent,
        overallCompliance,
        riskStatus
      };
    });
  }, [towers, tasks, failures, visits]);

  const filteredTowerKPIs = useMemo(() => {
    return towerKPIs.filter((k) => {
      if (complianceFilter === 'OPTIMO') return k.taskCompliance >= 85;
      if (complianceFilter === 'ATENCION') return k.taskCompliance >= 70 && k.taskCompliance < 85;
      if (complianceFilter === 'CRITICO') return k.taskCompliance < 70;
      return true;
    });
  }, [towerKPIs, complianceFilter]);

  // Breakdown by group
  const groupStats: { [key: string]: { total: number; completed: number } } = {};
  filteredTasks.forEach((t) => {
    const group = t.categoryName || 'General';
    if (!groupStats[group]) {
      groupStats[group] = { total: 0, completed: 0 };
    }
    groupStats[group].total += 1;
    if (t.status === 'completado') {
      groupStats[group].completed += 1;
    }
  });

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 p-6 rounded-2xl border border-slate-800 text-white shadow-lg relative overflow-hidden">
        <div className="absolute right-0 top-0 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
          <div>
            <div className="flex items-center gap-2 text-xs text-blue-400 font-semibold mb-1">
              <Zap className="w-4 h-4 text-amber-400" />
              Mantenimiento Predictivo & Control de Activos
            </div>
            <h2 className="text-2xl font-extrabold tracking-tight">Panel de Control de Mantenimiento de Torres</h2>
            <p className="text-slate-300 text-xs mt-1 max-w-2xl leading-relaxed">
              Monitoreo en tiempo real del cumplimiento de planes preventivos, índice MTTR/MTBF, horas de inactividad por equipos y sincronización activa con ClickUp.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => onNavigateToTab('reports')}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg shadow-md transition-all flex items-center gap-2"
            >
              Generar Reporte PDF
              <ArrowUpRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* KPI Metric Cards Grid (Optimized with Touch-Expandable Cards for Mobile) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Metric 1: Compliance */}
        <div
          onClick={() => toggleCardExpand('compliance')}
          className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm relative overflow-hidden cursor-pointer hover:border-emerald-300 transition-all"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Cumplimiento Preventivo</span>
            <div className="flex items-center space-x-1">
              <div className="w-8 h-8 rounded-lg bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600">
                <CheckCircle2 className="w-4 h-4" />
              </div>
              <button type="button" className="sm:hidden text-slate-400 p-1">
                {expandedCard === 'compliance' ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-slate-900">{liveComplianceRate}%</span>
            <span className="text-xs text-emerald-600 font-semibold flex items-center gap-0.5">
              <TrendingUp className="w-3 h-3" /> +2.4%
            </span>
          </div>
          <p className="text-[11px] text-slate-500 mt-1 font-medium">
            {completedTasksCount} de {totalTasksCount} tareas completadas este mes
          </p>
          <div className="w-full bg-slate-100 h-1.5 rounded-full mt-3 overflow-hidden">
            <div
              className="bg-emerald-500 h-full rounded-full transition-all duration-500"
              style={{ width: `${liveComplianceRate}%` }}
            ></div>
          </div>

          {/* Expandable Mobile Detail */}
          {expandedCard === 'compliance' && (
            <div className="mt-4 pt-3 border-t border-slate-100 text-xs space-y-2 animate-fadeIn">
              <div className="flex justify-between text-slate-600 font-medium">
                <span>Tareas Pendientes:</span>
                <span className="font-bold text-slate-900">{filteredTasks.filter((t) => t.status === 'pendiente').length}</span>
              </div>
              <div className="flex justify-between text-slate-600 font-medium">
                <span>Tareas Atrasadas:</span>
                <span className="font-bold text-red-600">{filteredTasks.filter((t) => t.status === 'atrasado').length}</span>
              </div>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onNavigateToTab('planner');
                }}
                className="w-full mt-2 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold rounded-lg text-center"
              >
                Ver Planificador Completo →
              </button>
            </div>
          )}
        </div>

        {/* Metric 2: MTTR */}
        <div
          onClick={() => toggleCardExpand('mttr')}
          className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm relative overflow-hidden cursor-pointer hover:border-blue-300 transition-all"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">MTTR (Tiempo Reparación)</span>
            <div className="flex items-center space-x-1">
              <div className="w-8 h-8 rounded-lg bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-600">
                <Clock className="w-4 h-4" />
              </div>
              <button type="button" className="sm:hidden text-slate-400 p-1">
                {expandedCard === 'mttr' ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-slate-900">{metrics.mttrHours}h</span>
            <span className="text-xs text-slate-500 font-normal">promedio</span>
          </div>
          <p className="text-[11px] text-slate-500 mt-1 font-medium">Meta optima: &lt; 6.0 horas por falla</p>
          <div className="w-full bg-slate-100 h-1.5 rounded-full mt-3 overflow-hidden">
            <div className="bg-blue-600 h-full rounded-full" style={{ width: '70%' }}></div>
          </div>

          {/* Expandable Mobile Detail */}
          {expandedCard === 'mttr' && (
            <div className="mt-4 pt-3 border-t border-slate-100 text-xs space-y-2 animate-fadeIn">
              <div className="flex justify-between text-slate-600 font-medium">
                <span>Tiempo Respuesta Promedio:</span>
                <span className="font-bold text-slate-900">1.2 horas</span>
              </div>
              <div className="flex justify-between text-slate-600 font-medium">
                <span>Tiempo Diagnóstico IA:</span>
                <span className="font-bold text-blue-600">~15 minutos</span>
              </div>
            </div>
          )}
        </div>

        {/* Metric 3: MTBF & Downtime */}
        <div
          onClick={() => toggleCardExpand('downtime')}
          className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm relative overflow-hidden cursor-pointer hover:border-amber-300 transition-all"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Inactividad Tot. (Downtime)</span>
            <div className="flex items-center space-x-1">
              <div className="w-8 h-8 rounded-lg bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-600">
                <Activity className="w-4 h-4" />
              </div>
              <button type="button" className="sm:hidden text-slate-400 p-1">
                {expandedCard === 'downtime' ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-slate-900">{metrics.totalDowntimeHours}h</span>
            <span className="text-xs text-amber-600 font-semibold">acumuladas</span>
          </div>
          <p className="text-[11px] text-slate-500 mt-1 font-medium">MTBF: {metrics.mtbfDays} días entre incidentes</p>
          <div className="w-full bg-slate-100 h-1.5 rounded-full mt-3 overflow-hidden">
            <div className="bg-amber-500 h-full rounded-full" style={{ width: '45%' }}></div>
          </div>

          {/* Expandable Mobile Detail */}
          {expandedCard === 'downtime' && (
            <div className="mt-4 pt-3 border-t border-slate-100 text-xs space-y-2 animate-fadeIn">
              <div className="flex justify-between text-slate-600 font-medium">
                <span>Downtime Elevadores:</span>
                <span className="font-bold text-amber-700">8.5 hrs</span>
              </div>
              <div className="flex justify-between text-slate-600 font-medium">
                <span>Downtime Bombas/Agua:</span>
                <span className="font-bold text-amber-700">4.0 hrs</span>
              </div>
            </div>
          )}
        </div>

        {/* Metric 4: Active Incidents */}
        <div
          onClick={() => toggleCardExpand('failures')}
          className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm relative overflow-hidden cursor-pointer hover:border-red-300 transition-all"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Fallas Activas</span>
            <div className="flex items-center space-x-1">
              <div className="w-8 h-8 rounded-lg bg-red-50 border border-red-200 flex items-center justify-center text-red-600">
                <AlertTriangle className="w-4 h-4" />
              </div>
              <button type="button" className="sm:hidden text-slate-400 p-1">
                {expandedCard === 'failures' ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-slate-900">{activeFailures.length}</span>
            <span className="text-xs text-red-600 font-bold">
              {activeFailures.filter((f) => f.priority === 'critica').length} Críticas
            </span>
          </div>
          <p className="text-[11px] text-slate-500 mt-1 font-medium">Atención requerida por equipo técnico</p>
          <div className="w-full bg-slate-100 h-1.5 rounded-full mt-3 overflow-hidden">
            <div className="bg-red-600 h-full rounded-full" style={{ width: `${Math.min(activeFailures.length * 30, 100)}%` }}></div>
          </div>

          {/* Expandable Mobile Detail */}
          {expandedCard === 'failures' && (
            <div className="mt-4 pt-3 border-t border-slate-100 text-xs space-y-2 animate-fadeIn">
              <div className="flex justify-between text-slate-600 font-medium">
                <span>En Reparación:</span>
                <span className="font-bold text-amber-600">{activeFailures.filter((f) => f.status === 'en_reparacion').length}</span>
              </div>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onNavigateToTab('failures');
                }}
                className="w-full mt-2 py-1.5 bg-red-50 hover:bg-red-100 text-red-700 font-bold rounded-lg text-center"
              >
                Ver Registro de Fallas →
              </button>
            </div>
          )}
        </div>
      </div>

      {/* SECCIÓN DEDICADA DE GRÁFICOS INTERACTIVOS (RECHARTS): CUMPLIMIENTO MENSUAL Y TIEMPO DE RESOLUCIÓN (MTTR) */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-md space-y-6">
        {/* Section Header with Controls */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-xl bg-purple-50 text-purple-700 border border-purple-200">
                <BarChart2 className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-extrabold text-slate-900">
                    Análisis de Cumplimiento de Tareas & Tiempo de Resolución (MTTR)
                  </h3>
                  <span className="px-2.5 py-0.5 bg-emerald-50 text-emerald-700 font-extrabold text-[10px] rounded-full uppercase border border-emerald-200 flex items-center gap-1">
                    <Sparkles className="w-3 h-3 text-emerald-500" /> Recharts Interactivo
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-0.5">
                  Visualización cuantitativa del porcentaje de cumplimiento de mantenimientos preventivos y el tiempo medio de resolución de fallas en horas.
                </p>
              </div>
            </div>
          </div>

          {/* Interactive Controls Toolbar */}
          <div className="flex flex-wrap items-center gap-2">
            {/* View Mode Tabs */}
            <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200 text-xs font-bold">
              <button
                onClick={() => setRechartsViewMode('both')}
                className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                  rechartsViewMode === 'both' ? 'bg-white text-purple-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Vista Combinada
              </button>
              <button
                onClick={() => setRechartsViewMode('compliance')}
                className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                  rechartsViewMode === 'compliance' ? 'bg-white text-emerald-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Cumplimiento Tareas
              </button>
              <button
                onClick={() => setRechartsViewMode('mttr')}
                className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                  rechartsViewMode === 'mttr' ? 'bg-white text-amber-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Tiempo MTTR
              </button>
            </div>

            {/* Timeframe Selector */}
            <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200 text-xs font-bold">
              <button
                onClick={() => setRechartsTimeframe('12M')}
                className={`px-2.5 py-1.5 rounded-lg transition-all cursor-pointer ${
                  rechartsTimeframe === '12M' ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                12 Meses
              </button>
              <button
                onClick={() => setRechartsTimeframe('6M')}
                className={`px-2.5 py-1.5 rounded-lg transition-all cursor-pointer ${
                  rechartsTimeframe === '6M' ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                6 Meses
              </button>
              <button
                onClick={() => setRechartsTimeframe('3M')}
                className={`px-2.5 py-1.5 rounded-lg transition-all cursor-pointer ${
                  rechartsTimeframe === '3M' ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                3 Meses
              </button>
            </div>
          </div>
        </div>

        {/* Dynamic Metric KPI Bar */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-100 border border-emerald-200 flex items-center justify-center text-emerald-700 shrink-0">
              <Target className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">Cumplimiento Promedio</span>
              <div className="flex items-baseline gap-2">
                <span className="text-xl font-extrabold text-slate-900">{avgTaskCompliancePct}%</span>
                <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                  avgTaskCompliancePct >= 90 ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                }`}>
                  {avgTaskCompliancePct >= 90 ? 'Meta Superada (≥90%)' : 'Atención'}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-100 border border-amber-200 flex items-center justify-center text-amber-700 shrink-0">
              <Timer className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">Tiempo Medio MTTR</span>
              <div className="flex items-baseline gap-2">
                <span className="text-xl font-extrabold text-slate-900">{avgResolutionMTTR} hrs</span>
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-blue-100 text-blue-800">
                  SLA &lt; 6.0 hrs
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-100 border border-blue-200 flex items-center justify-center text-blue-700 shrink-0">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">Mantenimientos Ejecutados</span>
              <span className="text-xl font-extrabold text-slate-900">
                {taskComplianceByMonth.reduce((acc, m) => acc + m.completadas, 0)} Tareas
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-purple-100 border border-purple-200 flex items-center justify-center text-purple-700 shrink-0">
              <Activity className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">Fallas Atendidas & Resueltas</span>
              <span className="text-xl font-extrabold text-slate-900">
                {failureMTTRByMonth.reduce((acc, m) => acc + m.resueltasCount, 0)} Incidentes
              </span>
            </div>
          </div>
        </div>

        {/* Recharts Grid (Conditional Layout depending on rechartsViewMode) */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Chart 1: Cumplimiento de Tareas Mensuales */}
          {(rechartsViewMode === 'both' || rechartsViewMode === 'compliance') && (
            <div className={`bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3 ${
              rechartsViewMode === 'compliance' ? 'lg:col-span-2' : ''
            }`}>
              <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                <div>
                  <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
                    Cumplimiento de Tareas Mensuales (%)
                  </h4>
                  <p className="text-[11px] text-slate-500">
                    Proporción de mantenimientos preventivos completados vs. meta operativa del 90%.
                  </p>
                </div>
                <span className="px-2.5 py-1 bg-emerald-50 text-emerald-700 text-[10px] font-bold rounded-full border border-emerald-200">
                  {avgTaskCompliancePct}% Promedio
                </span>
              </div>

              <div className="h-72 w-full pt-2">
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={taskComplianceByMonth} margin={{ top: 15, right: 15, left: -15, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorCompliance" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                        <stop offset="95%" stopColor="#10b981" stopOpacity={0.0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                    <XAxis dataKey="mes" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={{ stroke: '#cbd5e1' }} tickLine={false} />
                    <YAxis
                      yAxisId="left"
                      domain={[0, 100]}
                      unit="%"
                      tick={{ fontSize: 11, fill: '#64748b' }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      yAxisId="right"
                      orientation="right"
                      allowDecimals={false}
                      tick={{ fontSize: 11, fill: '#64748b' }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      content={({ active, payload, label }) => {
                        if (active && payload && payload.length) {
                          const data = payload[0].payload;
                          const isSuccess = data.cumplimientoPct >= 90;
                          return (
                            <div className="bg-slate-900 text-white p-3 rounded-xl border border-slate-700 shadow-xl text-xs space-y-2">
                              <div className="flex justify-between items-center border-b border-slate-700 pb-1.5 gap-4">
                                <span className="font-extrabold text-emerald-400">{label}</span>
                                <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                  isSuccess ? 'bg-emerald-900/80 text-emerald-300' : 'bg-amber-900/80 text-amber-300'
                                }`}>
                                  {isSuccess ? 'Meta Alcanzada (≥90%)' : 'Bajo Meta'}
                                </span>
                              </div>
                              <div className="space-y-1 text-slate-300">
                                <div className="flex justify-between gap-4">
                                  <span>Cumplimiento Real:</span>
                                  <span className="font-extrabold text-white">{data.cumplimientoPct}%</span>
                                </div>
                                <div className="flex justify-between gap-4">
                                  <span>Tareas Completadas:</span>
                                  <span className="font-bold text-emerald-400">{data.completadas} de {data.totalTasks}</span>
                                </div>
                                <div className="flex justify-between gap-4">
                                  <span>Tareas Pendientes / Atrasadas:</span>
                                  <span className="font-bold text-amber-400">{data.pendientes}</span>
                                </div>
                              </div>
                            </div>
                          );
                        }
                        return null;
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                    <Bar yAxisId="right" dataKey="completadas" name="Tareas Completadas" fill="#3b82f6" radius={[4, 4, 0, 0]} barSize={18} />
                    <Bar yAxisId="right" dataKey="pendientes" name="Tareas Pendientes" fill="#f59e0b" radius={[4, 4, 0, 0]} barSize={18} />
                    <Area
                      yAxisId="left"
                      type="monotone"
                      dataKey="cumplimientoPct"
                      name="% Cumplimiento"
                      stroke="#10b981"
                      strokeWidth={3}
                      fillOpacity={1}
                      fill="url(#colorCompliance)"
                      dot={{ r: 4, fill: '#10b981', strokeWidth: 2, stroke: '#fff' }}
                      activeDot={{ r: 6 }}
                    />
                    <ReferenceLine
                      yAxisId="left"
                      y={90}
                      stroke="#059669"
                      strokeDasharray="4 4"
                      strokeWidth={2}
                      label={{ value: 'Meta Operativa 90%', position: 'top', fill: '#059669', fontSize: 10, fontWeight: 'bold' }}
                    />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {/* Chart 2: Tiempo Medio de Resolución de Fallas (MTTR) */}
          {(rechartsViewMode === 'both' || rechartsViewMode === 'mttr') && (
            <div className={`bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3 ${
              rechartsViewMode === 'mttr' ? 'lg:col-span-2' : ''
            }`}>
              <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                <div>
                  <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span>
                    Tiempo Medio de Resolución de Fallas - MTTR (Horas)
                  </h4>
                  <p className="text-[11px] text-slate-500">
                    Evolución del tiempo medio transcurrido entre el reporte de una falla y su reparación final.
                  </p>
                </div>
                <span className="px-2.5 py-1 bg-amber-50 text-amber-700 text-[10px] font-bold rounded-full border border-amber-200">
                  MTTR {avgResolutionMTTR}h Promedio
                </span>
              </div>

              <div className="h-72 w-full pt-2">
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={failureMTTRByMonth} margin={{ top: 15, right: 15, left: -15, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorMTTR" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#f59e0b" stopOpacity={0.0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                    <XAxis dataKey="mes" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={{ stroke: '#cbd5e1' }} tickLine={false} />
                    <YAxis
                      yAxisId="left"
                      unit="h"
                      tick={{ fontSize: 11, fill: '#64748b' }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      yAxisId="right"
                      orientation="right"
                      allowDecimals={false}
                      tick={{ fontSize: 11, fill: '#64748b' }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      content={({ active, payload, label }) => {
                        if (active && payload && payload.length) {
                          const data = payload[0].payload;
                          const isGoodSLA = data.mttrPromedio <= 6.0;
                          return (
                            <div className="bg-slate-900 text-white p-3 rounded-xl border border-slate-700 shadow-xl text-xs space-y-2">
                              <div className="flex justify-between items-center border-b border-slate-700 pb-1.5 gap-4">
                                <span className="font-extrabold text-amber-400">{label}</span>
                                <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                  isGoodSLA ? 'bg-emerald-900/80 text-emerald-300' : 'bg-red-900/80 text-red-300'
                                }`}>
                                  {isGoodSLA ? 'SLA Cumplido (< 6.0h)' : 'Excede SLA'}
                                </span>
                              </div>
                              <div className="space-y-1 text-slate-300">
                                <div className="flex justify-between gap-4">
                                  <span>MTTR Promedio General:</span>
                                  <span className="font-extrabold text-amber-300">{data.mttrPromedio} hrs</span>
                                </div>
                                <div className="flex justify-between gap-4">
                                  <span>MTTR Eventos Críticos:</span>
                                  <span className="font-bold text-red-400">{data.mttrCriticas} hrs</span>
                                </div>
                                <div className="flex justify-between gap-4">
                                  <span>Fallas Resueltas:</span>
                                  <span className="font-bold text-blue-400">{data.resueltasCount} de {data.totalFailures}</span>
                                </div>
                                <div className="flex justify-between gap-4 border-t border-slate-800 pt-1 text-[10px] text-slate-400">
                                  <span>Inactividad Acumulada:</span>
                                  <span className="font-bold text-white">{data.totalDowntimeHours} hrs</span>
                                </div>
                              </div>
                            </div>
                          );
                        }
                        return null;
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                    <Bar yAxisId="right" dataKey="resueltasCount" name="Fallas Resueltas" fill="#64748b" radius={[4, 4, 0, 0]} barSize={16} />
                    <Area
                      yAxisId="left"
                      type="monotone"
                      dataKey="mttrPromedio"
                      name="MTTR Promedio (hrs)"
                      stroke="#f59e0b"
                      strokeWidth={3}
                      fillOpacity={1}
                      fill="url(#colorMTTR)"
                      dot={{ r: 4, fill: '#f59e0b', strokeWidth: 2, stroke: '#fff' }}
                      activeDot={{ r: 6 }}
                    />
                    <Line
                      yAxisId="left"
                      type="monotone"
                      dataKey="mttrCriticas"
                      name="MTTR Fallas Críticas (hrs)"
                      stroke="#ef4444"
                      strokeWidth={2}
                      strokeDasharray="4 4"
                      dot={{ r: 3, fill: '#ef4444' }}
                    />
                    <ReferenceLine
                      yAxisId="left"
                      y={6.0}
                      stroke="#dc2626"
                      strokeDasharray="3 3"
                      strokeWidth={2}
                      label={{ value: 'Límite Máx. SLA 6.0h', position: 'top', fill: '#dc2626', fontSize: 10, fontWeight: 'bold' }}
                    />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}
        </div>

        {/* Tabular Monthly Data Breakdown */}
        <div className="pt-2">
          <div className="flex items-center justify-between mb-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600 flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-blue-600" />
              Desglose Numérico Mensual - Cumplimiento y Tiempos de Respuesta
            </h4>
            <span className="text-[11px] text-slate-500 font-medium">
              Mostrando {taskComplianceByMonth.length} periodos ({rechartsTimeframe})
            </span>
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-100 text-slate-700 font-bold border-b border-slate-200">
                <tr>
                  <th className="p-3">Periodo</th>
                  <th className="p-3 text-center">Tareas Programadas</th>
                  <th className="p-3 text-center">Tareas Completadas</th>
                  <th className="p-3 text-center">% Cumplimiento</th>
                  <th className="p-3 text-center">Fallas Resueltas</th>
                  <th className="p-3 text-center">Inactividad Total</th>
                  <th className="p-3 text-center">MTTR Promedio</th>
                  <th className="p-3 text-center">Estado Operativo</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium text-slate-800">
                {taskComplianceByMonth.map((m, idx) => {
                  const mttrInfo = failureMTTRByMonth[idx] || { mttrPromedio: 0, resueltasCount: 0, totalDowntimeHours: 0 };
                  const isOptimal = m.cumplimientoPct >= 90 && mttrInfo.mttrPromedio <= 6.0;
                  const isWarning = m.cumplimientoPct < 85 || mttrInfo.mttrPromedio > 8.0;

                  return (
                    <tr key={m.yearMonthKey} className="hover:bg-slate-50 transition-colors">
                      <td className="p-3 font-bold text-slate-900">{m.mes}</td>
                      <td className="p-3 text-center">{m.totalTasks}</td>
                      <td className="p-3 text-center text-emerald-700 font-bold">{m.completadas}</td>
                      <td className="p-3 text-center font-extrabold">
                        <span className={`px-2 py-0.5 rounded-full text-[11px] ${
                          m.cumplimientoPct >= 90 ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                        }`}>
                          {m.cumplimientoPct}%
                        </span>
                      </td>
                      <td className="p-3 text-center">{mttrInfo.resueltasCount}</td>
                      <td className="p-3 text-center text-amber-700 font-bold">{mttrInfo.totalDowntimeHours} hrs</td>
                      <td className="p-3 text-center font-bold text-blue-700">{mttrInfo.mttrPromedio} hrs</td>
                      <td className="p-3 text-center">
                        {isOptimal ? (
                          <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-emerald-50 text-emerald-700 border border-emerald-200">
                            Óptimo
                          </span>
                        ) : isWarning ? (
                          <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-red-50 text-red-700 border border-red-200">
                            Atención
                          </span>
                        ) : (
                          <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-amber-50 text-amber-700 border border-amber-200">
                            Aceptable
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* 12-Month Incident Workload Comparison Line Chart (Recharts) */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-blue-600" />
              <h3 className="text-sm font-bold text-slate-900">Evolución Mensual de Incidencias y Carga de Trabajo</h3>
              <span className="px-2 py-0.5 bg-blue-50 text-blue-700 font-bold text-[10px] rounded-full uppercase border border-blue-100">
                Últimos 12 Meses
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Visualización interactiva con Recharts para comparar la demanda de soporte, eventos críticos e incidencias resueltas mes a mes.
            </p>
          </div>

          {/* Line visibility toggles */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              onClick={() => setShowTotal(!showTotal)}
              className={`px-2.5 py-1 text-[11px] font-bold rounded-lg border transition-all flex items-center gap-1.5 cursor-pointer ${
                showTotal ? 'bg-blue-50 text-blue-700 border-blue-300' : 'bg-slate-50 text-slate-400 border-slate-200 line-through'
              }`}
            >
              <span className="w-2.5 h-2.5 rounded-full bg-blue-600"></span>
              Total ({totalYearIncidents})
            </button>

            <button
              onClick={() => setShowCriticas(!showCriticas)}
              className={`px-2.5 py-1 text-[11px] font-bold rounded-lg border transition-all flex items-center gap-1.5 cursor-pointer ${
                showCriticas ? 'bg-red-50 text-red-700 border-red-300' : 'bg-slate-50 text-slate-400 border-slate-200 line-through'
              }`}
            >
              <span className="w-2.5 h-2.5 rounded-full bg-red-600"></span>
              Críticas/Altas ({monthlyData.reduce((acc, m) => acc + m.criticas, 0)})
            </button>

            <button
              onClick={() => setShowResueltas(!showResueltas)}
              className={`px-2.5 py-1 text-[11px] font-bold rounded-lg border transition-all flex items-center gap-1.5 cursor-pointer ${
                showResueltas ? 'bg-emerald-50 text-emerald-700 border-emerald-300' : 'bg-slate-50 text-slate-400 border-slate-200 line-through'
              }`}
            >
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-600"></span>
              Resueltas ({monthlyData.reduce((acc, m) => acc + m.resueltas, 0)})
            </button>
          </div>
        </div>

        {/* Key Metrics Summary Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50/80 p-3 rounded-xl border border-slate-100">
          <div>
            <span className="text-[10px] font-bold uppercase text-slate-400 block">Total Registradas</span>
            <span className="text-base font-extrabold text-slate-800">{totalYearIncidents} incidencias</span>
          </div>
          <div>
            <span className="text-[10px] font-bold uppercase text-slate-400 block">Promedio Mensual</span>
            <span className="text-base font-extrabold text-blue-600">{avgMonthlyIncidents} / mes</span>
          </div>
          <div>
            <span className="text-[10px] font-bold uppercase text-slate-400 block">Mes con Mayor Carga</span>
            <span className="text-base font-extrabold text-red-600">{peakMonth?.mes || 'N/A'} ({peakMonth?.total || 0})</span>
          </div>
          <div>
            <span className="text-[10px] font-bold uppercase text-slate-400 block">Inactividad Acumulada</span>
            <span className="text-base font-extrabold text-amber-600">
              {monthlyData.reduce((acc, m) => acc + m.downtimeHours, 0).toFixed(1)} hrs
            </span>
          </div>
        </div>

        {/* Recharts Line Chart */}
        <div className="h-72 w-full pt-2">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={monthlyData} margin={{ top: 10, right: 20, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
              <XAxis dataKey="mes" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={{ stroke: '#cbd5e1' }} tickLine={false} />
              <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
              <Tooltip
                content={({ active, payload, label }) => {
                  if (active && payload && payload.length) {
                    const data = payload[0].payload;
                    return (
                      <div className="bg-slate-900 text-white p-3 rounded-xl border border-slate-700 shadow-xl text-xs space-y-1.5">
                        <p className="font-extrabold text-blue-400 border-b border-slate-700 pb-1 flex items-center justify-between gap-4">
                          <span>Mes: {label}</span>
                          <span className="text-[10px] text-slate-300 font-mono">{data.yearMonthKey}</span>
                        </p>
                        <div className="space-y-1 pt-1 font-medium">
                          <div className="flex justify-between gap-4">
                            <span className="text-slate-300">Total Incidencias:</span>
                            <span className="font-bold text-blue-300">{data.total}</span>
                          </div>
                          <div className="flex justify-between gap-4">
                            <span className="text-slate-300">Críticas / Altas:</span>
                            <span className="font-bold text-red-400">{data.criticas}</span>
                          </div>
                          <div className="flex justify-between gap-4">
                            <span className="text-slate-300">Resueltas:</span>
                            <span className="font-bold text-emerald-400">{data.resueltas}</span>
                          </div>
                          <div className="flex justify-between gap-4 text-[10px] text-slate-400 border-t border-slate-800 pt-1">
                            <span>Inactividad acumulada:</span>
                            <span className="font-bold text-amber-300">{data.downtimeHours} hrs</span>
                          </div>
                        </div>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
              {showTotal && (
                <Line
                  type="monotone"
                  dataKey="total"
                  name="Incidencias Totales"
                  stroke="#2563eb"
                  strokeWidth={3}
                  dot={{ r: 4, fill: '#2563eb', strokeWidth: 2, stroke: '#fff' }}
                  activeDot={{ r: 7 }}
                />
              )}
              {showCriticas && (
                <Line
                  type="monotone"
                  dataKey="criticas"
                  name="Críticas / Altas"
                  stroke="#dc2626"
                  strokeWidth={2}
                  strokeDasharray="4 4"
                  dot={{ r: 3, fill: '#dc2626' }}
                />
              )}
              {showResueltas && (
                <Line
                  type="monotone"
                  dataKey="resueltas"
                  name="Resueltas"
                  stroke="#16a34a"
                  strokeWidth={2}
                  dot={{ r: 3, fill: '#16a34a' }}
                />
              )}
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* RECHARTS DASHBOARD VISUAL: MANTENIMIENTOS REALIZADOS POR MES (BAR CHART) & ESTADO DE EQUIPOS (DONUT CHART) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Gráfico de Barras: Mantenimientos Realizados por Mes */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <div className="flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-blue-600" />
                <h3 className="text-sm font-bold text-slate-900">Mantenimientos Realizados por Mes</h3>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Volumen histórico de tareas de mantenimiento preventivo completadas mes a mes.
              </p>
            </div>
            <span className="px-2.5 py-1 bg-blue-50 text-blue-700 text-[10px] font-bold rounded-full border border-blue-200">
              {completedMaintenancesByMonth.reduce((acc, m) => acc + m.completados, 0)} Completados
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={completedMaintenancesByMonth} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="mes" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={{ stroke: '#cbd5e1' }} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <Tooltip
                  formatter={(val: any) => [`${val} tareas completadas`, 'Mantenimientos']}
                  contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0', fontSize: '12px', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}
                />
                <Bar dataKey="completados" name="Mantenimientos Realizados" fill="#2563eb" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Gráfico de Dona: Estado Actual de los Equipos (Operativos vs. En Falla) */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <div className="flex items-center gap-2">
                <PieChartIcon className="w-4 h-4 text-emerald-600" />
                <h3 className="text-sm font-bold text-slate-900">Estado Actual de los Equipos</h3>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Proporción en tiempo real de equipos operativos vs. en falla o mantenimiento.
              </p>
            </div>
            <span className="px-2.5 py-1 bg-emerald-50 text-emerald-700 text-[10px] font-bold rounded-full border border-emerald-200">
              {equipmentList.length || 12} Equipos Totales
            </span>
          </div>

          <div className="h-64 w-full flex flex-col sm:flex-row items-center justify-around gap-4">
            <div className="w-full sm:w-1/2 h-full relative flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={equipmentStatusDonutData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={85}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {equipmentStatusDonutData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} stroke="none" />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(val: any, name: any) => [`${val} equipos`, name]}
                    contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0', fontSize: '12px' }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-2xl font-black text-slate-800">
                  {equipmentStatusDonutData.find((d) => d.name === 'Operativos')?.percentage || 0}%
                </span>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tight">Operativo</span>
              </div>
            </div>

            {/* Legend breakdown */}
            <div className="w-full sm:w-1/2 space-y-2 text-xs">
              {equipmentStatusDonutData.map((item) => (
                <div key={item.name} className="flex items-center justify-between p-2 rounded-xl bg-slate-50 border border-slate-100">
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: item.color }}></span>
                    <span className="font-semibold text-slate-700">{item.name}</span>
                  </div>
                  <div className="text-right">
                    <span className="font-extrabold text-slate-900">{item.value}</span>
                    <span className="text-[10px] text-slate-400 font-mono ml-1">({item.percentage}%)</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* RECHARTS VISUALIZATION BLOCK: DISTRIBUCIÓN DE FALLAS Y PROGRESO PREVENTIVO VS CORRECTIVO */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Failure Distribution Bar Chart */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <div className="flex items-center gap-2">
                <PieChartIcon className="w-4 h-4 text-purple-600" />
                <h3 className="text-sm font-bold text-slate-900">Distribución de Fallas por Torre</h3>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Comparativa de eventos críticos y correctivos registrados en cada edificio del PH.
              </p>
            </div>
            <span className="px-2.5 py-1 bg-purple-50 text-purple-700 text-[10px] font-bold rounded-full border border-purple-200">
              {failures.length} Fallas Totales
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={failuresByTowerData} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip
                  formatter={(val: any) => [`${val} fallas`, '']}
                  contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0', fontSize: '12px' }}
                />
                <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />
                <Bar dataKey="criticalCount" name="Fallas Críticas / Altas" fill="#ef4444" radius={[4, 4, 0, 0]} stackId="a" />
                <Bar dataKey="mediumLowCount" name="Fallas Medias / Bajas" fill="#3b82f6" radius={[4, 4, 0, 0]} stackId="a" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* RECHARTS VISUALIZATION BLOCK 2: PREVENTIVO VS CORRECTIVO */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <div className="flex items-center gap-2">
                <Layers className="w-4 h-4 text-emerald-600" />
                <h3 className="text-sm font-bold text-slate-900">Progreso Preventivo vs. Correctivo</h3>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Relación mensual de mantenimientos preventivos completados vs. fallas correctivas atendidas.
              </p>
            </div>
            <span className="px-2.5 py-1 bg-emerald-50 text-emerald-700 text-[10px] font-bold rounded-full border border-emerald-200">
              Proactividad
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={monthlyMaintenanceComparison} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="mes" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip
                  contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0', fontSize: '12px' }}
                />
                <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />
                <Bar dataKey="Mantenimientos Preventivos" fill="#10b981" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Fallas Correctivas" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                <Line type="monotone" dataKey="Ratio Proactivo (%)" stroke="#2563eb" strokeWidth={2.5} dot={{ r: 3 }} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* DASHBOARD POR TORRE: KPIs & CUMPLIMIENTO POR CADA ÍTEM */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-3 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-2">
              <Building2 className="w-5 h-5 text-blue-600" />
              <h3 className="text-base font-bold text-slate-900">Dashboard por Torre: Cumplimiento por Ítem y KPIs</h3>
              <span className="px-2.5 py-0.5 bg-purple-50 text-purple-700 font-extrabold text-[10px] rounded-full uppercase border border-purple-200">
                {towers.length} Torres / Áreas
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Matriz comparativa y gráficos de métricas clave por edificio: Mantenimiento Preventivo, Resolución de Fallas, Control de Proveedores e Inactividad.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {/* Export KPI PDF Button */}
            <button
              onClick={() => generateTowerKPIReportPDF(filteredTowerKPIs)}
              className="px-3 py-1.5 bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs rounded-xl shadow-sm transition-all flex items-center gap-1.5 cursor-pointer"
              title="Descargar Informe PDF de KPIs por Torre"
            >
              <BarChart3 className="w-3.5 h-3.5" />
              <span>Informe KPI (PDF)</span>
            </button>

            {/* View Mode Switcher */}
            <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200 text-xs font-bold">
              <button
                onClick={() => setTowerViewMode('table')}
                className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                  towerViewMode === 'table' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Tabla
              </button>
              <button
                onClick={() => setTowerViewMode('cards')}
                className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                  towerViewMode === 'cards' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Tarjetas
              </button>
              <button
                onClick={() => setTowerViewMode('chart')}
                className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                  towerViewMode === 'chart' ? 'bg-white text-purple-600 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Gráficos KPI
              </button>
            </div>
          </div>
        </div>

        {/* FILTRO DE CUMPLIMIENTO */}
        <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-50 p-2.5 rounded-xl border border-slate-200 text-xs">
          <div className="flex items-center gap-2 font-bold text-slate-700">
            <span>Filtro de Cumplimiento:</span>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setComplianceFilter('ALL')}
                className={`px-2.5 py-1 rounded-lg font-semibold transition-all cursor-pointer ${
                  complianceFilter === 'ALL'
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                }`}
              >
                Todos ({towerKPIs.length})
              </button>
              <button
                onClick={() => setComplianceFilter('OPTIMO')}
                className={`px-2.5 py-1 rounded-lg font-semibold transition-all cursor-pointer ${
                  complianceFilter === 'OPTIMO'
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'bg-white text-emerald-700 border border-emerald-200 hover:bg-emerald-50'
                }`}
              >
                Óptimo (≥85%)
              </button>
              <button
                onClick={() => setComplianceFilter('ATENCION')}
                className={`px-2.5 py-1 rounded-lg font-semibold transition-all cursor-pointer ${
                  complianceFilter === 'ATENCION'
                    ? 'bg-amber-600 text-white shadow-sm'
                    : 'bg-white text-amber-700 border border-amber-200 hover:bg-amber-50'
                }`}
              >
                Atención (70-84%)
              </button>
              <button
                onClick={() => setComplianceFilter('CRITICO')}
                className={`px-2.5 py-1 rounded-lg font-semibold transition-all cursor-pointer ${
                  complianceFilter === 'CRITICO'
                    ? 'bg-red-600 text-white shadow-sm'
                    : 'bg-white text-red-700 border border-red-200 hover:bg-red-50'
                }`}
              >
                Crítico (&lt;70%)
              </button>
            </div>
          </div>

          <span className="text-[11px] font-medium text-slate-500">
            Mostrando <strong>{filteredTowerKPIs.length}</strong> de <strong>{towerKPIs.length}</strong> torres
          </span>
        </div>

        {/* View Mode 1: Detailed Table Comparison */}
        {towerViewMode === 'table' ? (
          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full text-left text-xs text-slate-700">
              <thead className="bg-slate-50 text-slate-900 uppercase font-bold text-[10px] border-b border-slate-200">
                <tr>
                  <th className="py-3 px-4">Torre / Área</th>
                  <th className="py-3 px-3 text-center">Cumplimiento Tareas</th>
                  <th className="py-3 px-3 text-center">Resolución Fallas</th>
                  <th className="py-3 px-3 text-center">Visitas Proveedores</th>
                  <th className="py-3 px-3 text-center">Inactividad (Downtime)</th>
                  <th className="py-3 px-3 text-right">Presupuesto Ejecutado</th>
                  <th className="py-3 px-3 text-center">Índice Salud / Riesgo</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {filteredTowerKPIs.map((kpi) => (
                  <tr key={kpi.tower.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3 px-4">
                      <div className="font-bold text-slate-900">{kpi.tower.name}</div>
                      <span className="text-[10px] text-slate-500 font-normal">
                        {kpi.tower.floors} pisos • {kpi.tower.apartments} aptos
                      </span>
                    </td>

                    {/* Ítem 1: Tareas */}
                    <td className="py-3 px-3 text-center">
                      <div className="flex flex-col items-center">
                        <span className="font-bold text-slate-900">{kpi.taskCompliance}%</span>
                        <span className="text-[10px] text-slate-400">
                          ({kpi.completedTasks}/{kpi.totalTasks})
                        </span>
                        <div className="w-16 bg-slate-100 h-1 rounded-full mt-1 overflow-hidden">
                          <div
                            className={`h-full ${kpi.taskCompliance >= 85 ? 'bg-emerald-500' : kpi.taskCompliance >= 70 ? 'bg-amber-500' : 'bg-red-500'}`}
                            style={{ width: `${kpi.taskCompliance}%` }}
                          ></div>
                        </div>
                      </div>
                    </td>

                    {/* Ítem 2: Fallas */}
                    <td className="py-3 px-3 text-center">
                      <div className="flex flex-col items-center">
                        <span className={`font-bold ${kpi.totalFailures - kpi.resolvedFailures > 0 ? 'text-red-600' : 'text-emerald-600'}`}>
                          {kpi.failureResolutionPct}%
                        </span>
                        <span className="text-[10px] text-slate-400">
                          ({kpi.resolvedFailures}/{kpi.totalFailures} resueltas)
                        </span>
                      </div>
                    </td>

                    {/* Ítem 3: Visitas */}
                    <td className="py-3 px-3 text-center">
                      <div className="flex flex-col items-center">
                        <span className="font-bold text-blue-600">{kpi.visitCompliance}%</span>
                        <span className="text-[10px] text-slate-400">
                          ({kpi.completedVisits}/{kpi.totalVisits} visitas)
                        </span>
                      </div>
                    </td>

                    {/* Ítem 4: Downtime */}
                    <td className="py-3 px-3 text-center font-semibold">
                      <span className={kpi.totalDowntime > 5 ? 'text-amber-700 font-bold' : 'text-slate-600'}>
                        {kpi.totalDowntime.toFixed(1)} hrs
                      </span>
                    </td>

                    {/* Ítem 5: Presupuesto */}
                    <td className="py-3 px-3 text-right font-bold text-slate-800">
                      ${kpi.totalSpent.toLocaleString()}
                    </td>

                    {/* Ítem 6: Estatus de Riesgo */}
                    <td className="py-3 px-3 text-center">
                      <span className={`px-2.5 py-1 text-[10px] font-bold rounded-full border inline-flex items-center gap-1.5 ${kpi.riskStatus.color}`}>
                        <span className={`w-2 h-2 rounded-full ${kpi.riskStatus.badge}`}></span>
                        {kpi.riskStatus.label}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : towerViewMode === 'cards' ? (
          /* View Mode 2: Card Grid by Tower */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredTowerKPIs.map((kpi) => (
              <div key={kpi.tower.id} className="p-4 bg-slate-50/70 rounded-xl border border-slate-200 space-y-3 hover:border-blue-300 transition-all">
                <div className="flex justify-between items-start border-b border-slate-200 pb-2">
                  <div>
                    <h4 className="font-bold text-xs text-slate-900">{kpi.tower.name}</h4>
                    <p className="text-[10px] text-slate-500">{kpi.tower.floors} Pisos • {kpi.tower.apartments} Unidades</p>
                  </div>
                  <span className={`px-2 py-0.5 text-[10px] font-bold rounded-full border ${kpi.riskStatus.color}`}>
                    {kpi.riskStatus.label}
                  </span>
                </div>

                <div className="space-y-2 text-xs">
                  <div>
                    <div className="flex justify-between text-[11px] mb-0.5">
                      <span className="text-slate-600 font-medium">1. Cumplimiento Mantenimiento</span>
                      <span className="font-bold text-slate-900">{kpi.taskCompliance}%</span>
                    </div>
                    <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
                      <div className="bg-emerald-500 h-full rounded-full" style={{ width: `${kpi.taskCompliance}%` }}></div>
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-[11px] mb-0.5">
                      <span className="text-slate-600 font-medium">2. Resolución de Fallas</span>
                      <span className="font-bold text-blue-600">{kpi.failureResolutionPct}%</span>
                    </div>
                    <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
                      <div className="bg-blue-600 h-full rounded-full" style={{ width: `${kpi.failureResolutionPct}%` }}></div>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-200/80 grid grid-cols-2 gap-2 text-[11px]">
                    <div className="bg-white p-2 rounded-lg border border-slate-200">
                      <span className="text-[10px] text-slate-400 font-bold block uppercase">Inactividad</span>
                      <span className="font-extrabold text-amber-700">{kpi.totalDowntime.toFixed(1)} hrs</span>
                    </div>
                    <div className="bg-white p-2 rounded-lg border border-slate-200">
                      <span className="text-[10px] text-slate-400 font-bold block uppercase">Presupuesto</span>
                      <span className="font-extrabold text-slate-800">${kpi.totalSpent.toLocaleString()}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          /* View Mode 3: Recharts Comparative KPI Bar Chart */
          <div className="p-4 bg-slate-50/60 rounded-xl border border-slate-200 space-y-3">
            <h4 className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
              <BarChart3 className="w-4 h-4 text-purple-600" />
              Gráfico Comparativo de Cumplimiento por Torres (%)
            </h4>

            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={filteredTowerKPIs.map((k) => ({
                    name: k.tower.name,
                    'Cumplimiento Tareas (%)': k.taskCompliance,
                    'Resolución Fallas (%)': k.failureResolutionPct,
                    'Visitas Proveedores (%)': k.visitCompliance
                  }))}
                  margin={{ top: 10, right: 20, left: -10, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} unit="%" />
                  <Tooltip
                    formatter={(val: any) => [`${val}%`, '']}
                    contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0', fontSize: '12px' }}
                  />
                  <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />
                  <Bar dataKey="Cumplimiento Tareas (%)" fill="#10b981" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Resolución Fallas (%)" fill="#2563eb" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Visitas Proveedores (%)" fill="#0284c7" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}
      </div>

      {/* Main Grid: Systems Progress + Active Incidents Table */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Systems Progress */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Wrench className="w-4 h-4 text-blue-600" />
              Estado por Categorías de Equipos
            </h3>
            <span className="text-[11px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded font-semibold">36 Sistemas</span>
          </div>

          <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
            {Object.entries(groupStats).map(([groupName, stat]) => {
              const pct = Math.round((stat.completed / stat.total) * 100);
              return (
                <div key={groupName} className="p-3 bg-slate-50 rounded-lg border border-slate-200">
                  <div className="flex justify-between items-center text-xs mb-1.5">
                    <span className="font-semibold text-slate-800 truncate pr-2">{groupName}</span>
                    <span className="text-slate-600 font-mono text-[11px] font-bold">{pct}%</span>
                  </div>
                  <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        pct === 100 ? 'bg-emerald-500' : pct > 50 ? 'bg-blue-600' : 'bg-amber-500'
                      }`}
                      style={{ width: `${pct}%` }}
                    ></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Active Failures Log Preview */}
        <div className="lg:col-span-2 bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-red-600" />
                Registro de Incidencias y Tiempo Inactivo
              </h3>
              <p className="text-xs text-slate-500">Equipos con atención prioritaria para evitar interrupción de servicios</p>
            </div>
            <button
              onClick={() => onNavigateToTab('failures')}
              className="text-xs text-blue-600 hover:underline font-bold"
            >
              Ver todas ({failures.length}) →
            </button>
          </div>

          <div className="space-y-3">
            {activeFailures.length === 0 ? (
              <div className="p-8 text-center bg-slate-50 rounded-xl border border-slate-200">
                <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto mb-2" />
                <p className="text-xs font-bold text-slate-800">¡Sin incidencias activas en este momento!</p>
                <p className="text-[11px] text-slate-500 mt-1">Todos los sistemas operan dentro de parámetros normales.</p>
              </div>
            ) : (
              activeFailures.map((failure) => (
                <div
                  key={failure.id}
                  className="p-4 bg-slate-50 rounded-xl border border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-3 hover:border-slate-300 transition-all"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span
                        className={`px-2 py-0.5 text-[10px] font-bold rounded uppercase ${
                          failure.priority === 'critica'
                            ? 'bg-red-100 text-red-700 border border-red-200'
                            : failure.priority === 'alta'
                            ? 'bg-amber-100 text-amber-700 border border-amber-200'
                            : 'bg-blue-100 text-blue-700 border border-blue-200'
                        }`}
                      >
                        {failure.priority}
                      </span>
                      <span className="text-xs font-bold text-slate-900">{failure.equipmentName}</span>
                    </div>
                    <p className="text-xs text-slate-700 font-medium">{failure.failureDescription}</p>
                    <div className="flex flex-wrap gap-x-4 text-[11px] text-slate-500 pt-0.5">
                      <span>📍 {failure.towerName} - {failure.locationDetails}</span>
                      <span>⏱️ Inactividad: <strong className="text-amber-700">{failure.downtimeHours} hrs</strong></span>
                      <span>👤 {failure.assignedTechnician}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => onNavigateToTab('failures')}
                      className="px-3 py-1.5 bg-white hover:bg-slate-100 text-slate-800 border border-slate-300 text-xs font-semibold rounded-lg transition-colors shadow-sm"
                    >
                      Diagnosticar / Resolver
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Google Drive Historical Timeline Section */}
      <GoogleDriveTimeline selectedTowerId={selectedTowerId} towers={towers} />

      {/* Supplier Visits Preview */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div>
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Users2 className="w-4 h-4 text-blue-600" />
              Próximas Visitas de Proveedores Programadas
            </h3>
            <p className="text-xs text-slate-500">Cronograma de contratistas externos y mantenimiento especializado</p>
          </div>
          <button
            onClick={() => onNavigateToTab('suppliers')}
            className="text-xs text-blue-600 hover:underline font-bold"
          >
            Ver Cronograma Completo →
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {filteredVisits.slice(0, 3).map((visit) => (
            <div key={visit.id} className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-slate-900">{visit.companyName}</span>
                <span className="px-2 py-0.5 text-[10px] font-semibold bg-blue-100 text-blue-700 rounded border border-blue-200">
                  {visit.visitDate} @ {visit.visitTime}
                </span>
              </div>
              <p className="text-xs text-slate-700 font-semibold">{visit.serviceType}</p>
              <div className="text-[11px] text-slate-500 flex justify-between items-center pt-2 border-t border-slate-200">
                <span>📍 {visit.towerName}</span>
                <button
                  onClick={() => onSendEmailNotification(visit)}
                  className="text-blue-600 hover:text-blue-700 font-bold flex items-center gap-1"
                >
                  <Send className="w-3 h-3" />
                  Notificar
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
