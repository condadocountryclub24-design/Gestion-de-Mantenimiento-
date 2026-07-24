import React, { useState } from 'react';
import { FileSpreadsheet, Download, FileText, CheckCircle2, Building2, Calendar, FileDown, Layers, Sparkles, Wrench, Camera, CheckSquare } from 'lucide-react';
import { MaintenanceTask, EquipmentFailure, SupplierVisit, Tower, PerformanceMetrics, EquipmentItem } from '../types';
import { generateMonthlyClientReportPDF, generatePhotoReportPDF, generateStructuredDataPDF, generateTowerKPIReportPDF, generateConsolidatedEquipmentReportPDF } from '../utils/pdfGenerator';
import {
  exportTasksToExcel,
  exportFailuresToExcel,
  exportSupplierVisitsToExcel,
  exportTasksToCSV,
  exportEquipmentInventoryToExcel,
  exportInventoryAndFailuresToExcel
} from '../utils/excelExporter';

interface ReportsViewProps {
  tasks: MaintenanceTask[];
  failures: EquipmentFailure[];
  visits: SupplierVisit[];
  towers: Tower[];
  metrics: PerformanceMetrics;
  selectedTowerId: string;
  equipmentList?: EquipmentItem[];
}

export const ReportsView: React.FC<ReportsViewProps> = ({
  tasks,
  failures,
  visits,
  towers,
  metrics,
  selectedTowerId,
  equipmentList = []
}) => {
  const [reportTowerId, setReportTowerId] = useState<string>(selectedTowerId || 'ALL');
  const [selectedEquipmentIds, setSelectedEquipmentIds] = useState<string[]>([]);

  const filteredTasks = reportTowerId === 'ALL' ? tasks : tasks.filter((t) => t.towerId === reportTowerId);
  const filteredFailures = reportTowerId === 'ALL' ? failures : failures.filter((f) => f.towerId === reportTowerId);
  const filteredVisits = reportTowerId === 'ALL' ? visits : visits.filter((v) => v.towerId === reportTowerId);
  const filteredEquipment = reportTowerId === 'ALL' ? equipmentList : equipmentList.filter((e) => e.towerId === reportTowerId);

  const towerName =
    reportTowerId === 'ALL' ? 'Todas las Torres' : towers.find((t) => t.id === reportTowerId)?.name || 'Torre';

  const handleToggleEquipment = (eqId: string) => {
    setSelectedEquipmentIds((prev) =>
      prev.includes(eqId) ? prev.filter((id) => id !== eqId) : [...prev, eqId]
    );
  };

  const handleSelectAllEquipment = () => {
    if (selectedEquipmentIds.length === filteredEquipment.length) {
      setSelectedEquipmentIds([]);
    } else {
      setSelectedEquipmentIds(filteredEquipment.map((e) => e.id));
    }
  };

  const towerKPIsData = towers.map((t) => {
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

    const overallCompliance = Math.round((taskCompliance * 0.5) + (failureResolutionPct * 0.3) + (visitCompliance * 0.2));

    let riskLabel = 'Óptimo (Bajo)';
    if (overallCompliance < 70) riskLabel = 'Riesgo Crítico';
    else if (overallCompliance < 85) riskLabel = 'Atención Requerida';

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
      riskStatus: { label: riskLabel }
    };
  });

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-2 text-slate-900">
        <div className="flex items-center gap-2">
          <FileSpreadsheet className="w-5 h-5 text-blue-600" />
          <h2 className="text-xl font-bold text-slate-900">Centro de Informes PDF, Excel y CSV</h2>
        </div>
        <p className="text-xs text-slate-500">
          Generación de reportes ejecutivos para la Junta Directiva de Propietarios y exportaciones estructuradas para auditorías.
        </p>
      </div>

      {/* Tower Selector for Reports */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center gap-3 text-slate-900">
        <Building2 className="w-4 h-4 text-blue-600" />
        <span className="text-xs font-bold text-slate-700">Seleccionar Torre / Áreas:</span>
        <select
          value={reportTowerId}
          onChange={(e) => setReportTowerId(e.target.value)}
          className="bg-white text-slate-800 text-xs rounded-lg px-3 py-1.5 border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium cursor-pointer"
        >
          <option value="ALL">Todas las Torres y Áreas Comunes</option>
          {towers.map((t) => (
            <option key={t.id} value={t.id}>
              {t.name}
            </option>
          ))}
        </select>
      </div>

      {/* Featured Full Consolidated PDF Report Card */}
      <div className="bg-slate-900 text-white p-6 rounded-2xl shadow-lg border border-slate-800 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-12 h-12 rounded-xl bg-blue-600/20 border border-blue-500/40 flex items-center justify-center text-blue-400 shrink-0">
              <Layers className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-white">Documento PDF Estructurado Consolidado</h3>
                <span className="px-2 py-0.5 bg-blue-500/20 text-blue-300 text-[10px] font-extrabold rounded-full uppercase border border-blue-500/30 flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-blue-400" />
                  Soporte Completo
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-1">
                Genera un PDF oficial con <strong>3 tablas integradas</strong> con los datos actuales de <strong>Mantenimientos ({filteredTasks.length})</strong>, <strong>Fallas ({filteredFailures.length})</strong> y <strong>Visitas de Proveedores ({filteredVisits.length})</strong> para {towerName}.
              </p>
            </div>
          </div>

          <button
            onClick={() => generateStructuredDataPDF(filteredTasks, filteredFailures, filteredVisits, towerName, metrics)}
            className="px-5 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-xs rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 shrink-0 border border-blue-400/30 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            Exportar PDF Estructurado (Tareas, Fallas y Visitas)
          </button>
        </div>
      </div>

      {/* Report Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* PDF Card 1: Client Monthly Report */}
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4 text-slate-900">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-red-50 border border-red-200 flex items-center justify-center text-red-600">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">Reporte Mensual en PDF para Clientes Finales</h3>
              <p className="text-xs text-slate-500 font-medium">Junta de Propietarios / Administración</p>
            </div>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed font-medium">
            Incluye resumen ejecutivo, % de cumplimiento preventivo por categoría, tabla de incidencias con tiempo fuera de servicio (Downtime) y firmas de entrega.
          </p>
          <button
            onClick={() =>
              generateMonthlyClientReportPDF(filteredTasks, filteredFailures, towerName, metrics)
            }
            className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg shadow-md transition-all flex items-center justify-center gap-2"
          >
            <Download className="w-4 h-4" />
            Descargar Reporte Mensual PDF
          </button>
        </div>

        {/* PDF Card 2: Photo Report */}
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4 text-slate-900">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-purple-50 border border-purple-200 flex items-center justify-center text-purple-600">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">Informe Fotográfico PDF por Torre</h3>
              <p className="text-xs text-slate-500 font-medium">Evidencia gráfica de trabajos realizados</p>
            </div>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed font-medium">
            Reporte visual con las fotos capturadas (Antes, Durante y Después), notas del técnico de mantenimiento y sellos de fecha/hora.
          </p>
          <button
            onClick={() => generatePhotoReportPDF(filteredTasks, towerName)}
            className="w-full py-2.5 bg-purple-600 hover:bg-purple-700 text-white text-xs font-semibold rounded-lg shadow-md transition-all flex items-center justify-center gap-2"
          >
            <Download className="w-4 h-4" />
            Descargar Informe Fotográfico PDF
          </button>
        </div>

        {/* PDF Card 3: Tower KPIs Report */}
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4 text-slate-900">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-600">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">Informe Ejecutivo de KPIs por Torre</h3>
              <p className="text-xs text-slate-500 font-medium">Matriz de Cumplimiento e Inactividad</p>
            </div>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed font-medium">
            Métricas por torre: % Mantenimientos preventivos, % resolución de fallas, tiempo fuera de servicio (Downtime), visitas de proveedores e índice de salud operativo.
          </p>
          <button
            onClick={() => generateTowerKPIReportPDF(towerKPIsData)}
            className="w-full py-2.5 bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold rounded-lg shadow-md transition-all flex items-center justify-center gap-2"
          >
            <Download className="w-4 h-4" />
            Descargar Informe KPIs por Torre PDF
          </button>
        </div>

        {/* PDF Card 3: Consolidated Equipment, Tasks & Photos PDF */}
        <div className="md:col-span-2 bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white p-6 rounded-2xl border border-indigo-900/50 shadow-xl space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-indigo-800/40 pb-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-purple-600/30 border border-purple-400/40 flex items-center justify-center text-purple-300 shrink-0">
                <Camera className="w-6 h-6" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-bold text-white">Reporte Consolidado de Fallas, Tareas e Informe Fotográfico de Equipos (PDF)</h3>
                  <span className="px-2.5 py-0.5 bg-purple-500/20 text-purple-300 text-[10px] font-extrabold rounded-full uppercase border border-purple-500/30">
                    Soporte Fotográfico Integrado
                  </span>
                </div>
                <p className="text-xs text-slate-300 mt-1">
                  Genera un informe completo en PDF que consolida el inventario técnico, el historial de fallas, tareas ejecutadas y el informe fotográfico con sellos de tiempo de los equipos seleccionados.
                </p>
              </div>
            </div>

            <button
              onClick={() =>
                generateConsolidatedEquipmentReportPDF(
                  filteredTasks,
                  filteredFailures,
                  filteredEquipment,
                  selectedEquipmentIds,
                  towerName
                )
              }
              className="px-5 py-3 bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 shrink-0 border border-purple-400/30 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              Generar Reporte Consolidado (PDF)
            </button>
          </div>

          {/* Equipment Selector Checkboxes */}
          {filteredEquipment.length > 0 && (
            <div className="space-y-2 bg-slate-950/60 p-4 rounded-xl border border-indigo-900/40">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-purple-200 flex items-center gap-1.5">
                  <Wrench className="w-3.5 h-3.5 text-purple-400" />
                  Filtrar Equipos a Incluir ({selectedEquipmentIds.length === 0 ? 'Todos los equipos incluidos' : `${selectedEquipmentIds.length} seleccionados`})
                </span>
                <button
                  type="button"
                  onClick={handleSelectAllEquipment}
                  className="text-[11px] font-bold text-purple-300 hover:text-purple-100 flex items-center gap-1 cursor-pointer"
                >
                  <CheckSquare className="w-3.5 h-3.5" />
                  {selectedEquipmentIds.length === filteredEquipment.length ? 'Deseleccionar Todos' : 'Seleccionar Todos'}
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2 max-h-32 overflow-y-auto pr-1">
                {filteredEquipment.map((eq) => {
                  const isChecked = selectedEquipmentIds.includes(eq.id);
                  return (
                    <button
                      key={eq.id}
                      type="button"
                      onClick={() => handleToggleEquipment(eq.id)}
                      className={`px-2.5 py-1.5 rounded-lg text-left text-[11px] font-semibold transition-all border flex items-center justify-between cursor-pointer ${
                        isChecked
                          ? 'bg-purple-600/40 text-purple-100 border-purple-400/60'
                          : 'bg-slate-900/80 text-slate-300 border-slate-800 hover:border-slate-700'
                      }`}
                    >
                      <span className="truncate">{eq.name}</span>
                      <span className="text-[9px] text-purple-300 font-mono ml-1">{eq.code}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Excel Export Card */}
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4 text-slate-900">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">Exportación de Datos a Excel (.XLSX)</h3>
              <p className="text-xs text-slate-500 font-medium">Hojas de cálculo completas y consolidadas</p>
            </div>
          </div>
          <div className="space-y-2">
            <button
              onClick={() => exportInventoryAndFailuresToExcel(filteredEquipment, filteredFailures)}
              className="w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <FileDown className="w-4 h-4 text-white" />
              Exportar Inventario de Equipos e Histórico de Fallas (.xlsx)
            </button>
            <button
              onClick={() => exportEquipmentInventoryToExcel(filteredEquipment)}
              className="w-full py-2 bg-slate-50 hover:bg-slate-100 text-slate-800 text-xs font-semibold rounded-lg border border-slate-300 transition-all flex items-center justify-center gap-2 shadow-sm"
            >
              <FileDown className="w-4 h-4 text-emerald-600" />
              Exportar Solo Inventario de Equipos (.xlsx)
            </button>
            <button
              onClick={() => exportTasksToExcel(filteredTasks)}
              className="w-full py-2 bg-slate-50 hover:bg-slate-100 text-slate-800 text-xs font-semibold rounded-lg border border-slate-300 transition-all flex items-center justify-center gap-2 shadow-sm"
            >
              <FileDown className="w-4 h-4 text-emerald-600" />
              Exportar Mantenimientos (.xlsx)
            </button>
            <button
              onClick={() => exportFailuresToExcel(filteredFailures)}
              className="w-full py-2 bg-slate-50 hover:bg-slate-100 text-slate-800 text-xs font-semibold rounded-lg border border-slate-300 transition-all flex items-center justify-center gap-2 shadow-sm"
            >
              <FileDown className="w-4 h-4 text-emerald-600" />
              Exportar Registro de Fallas (.xlsx)
            </button>
            <button
              onClick={() => exportSupplierVisitsToExcel(filteredVisits)}
              className="w-full py-2 bg-slate-50 hover:bg-slate-100 text-slate-800 text-xs font-semibold rounded-lg border border-slate-300 transition-all flex items-center justify-center gap-2 shadow-sm"
            >
              <FileDown className="w-4 h-4 text-emerald-600" />
              Exportar Visitas de Proveedores (.xlsx)
            </button>
          </div>
        </div>

        {/* CSV Export Card */}
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4 text-slate-900">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-600">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">Exportación de Datos a CSV</h3>
              <p className="text-xs text-slate-500 font-medium">Formato estándar de valores separados por coma</p>
            </div>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed font-medium">
            Descarga inmediata de los datos en plano CSV para importación rápida en sistemas ERP o base de datos.
          </p>
          <button
            onClick={() => exportTasksToCSV(filteredTasks)}
            className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg shadow-md transition-all flex items-center justify-center gap-2"
          >
            <Download className="w-4 h-4" />
            Descargar Mantenimientos en CSV
          </button>
        </div>
      </div>
    </div>
  );
};
