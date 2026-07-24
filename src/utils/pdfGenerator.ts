import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { MaintenanceTask, EquipmentFailure, SupplierVisit, Tower, PerformanceMetrics } from '../types';

export function generateStructuredDataPDF(
  tasks: MaintenanceTask[],
  failures: EquipmentFailure[],
  visits: SupplierVisit[],
  selectedTowerName: string,
  metrics: PerformanceMetrics
) {
  const doc = new jsPDF();
  const currentDate = new Date().toLocaleDateString('es-ES', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  // Header Banner
  doc.setFillColor(15, 23, 42); // Slate 900
  doc.rect(0, 0, 210, 36, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.text('INFORME CONSOLIDADO DE MANTENIMIENTO Y OPERACIONES', 14, 18);

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text(`${selectedTowerName} | Exportación Completa de Datos | ${currentDate}`, 14, 28);

  // Executive KPI Summary Box
  doc.setFillColor(248, 250, 252);
  doc.rect(14, 40, 182, 34, 'F');
  doc.setDrawColor(226, 232, 240);
  doc.rect(14, 40, 182, 34, 'S');

  doc.setTextColor(30, 41, 59);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.text('INDICADORES Y MÉTRICAS GLOBALES (KPI)', 18, 48);

  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'normal');
  doc.text(`Mantenimientos Registrados: ${tasks.length} (Completados: ${tasks.filter(t => t.status === 'completado').length})`, 18, 56);
  doc.text(`Cumplimiento Preventivo: ${metrics.complianceRate}%`, 18, 62);
  doc.text(`Tiempo Medio de Reparación (MTTR): ${metrics.mttrHours} hrs`, 18, 68);

  doc.text(`Total Incidencias: ${failures.length} (Resueltas: ${failures.filter(f => f.status === 'resuelta').length})`, 110, 56);
  doc.text(`Inactividad Total (Downtime): ${metrics.totalDowntimeHours} hrs`, 110, 62);
  doc.text(`Visitas de Proveedores: ${visits.length} programadas`, 110, 68);

  // Section 1: Maintenance Tasks Table
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text('1. Plan de Mantenimientos Preventivos y Correctivos', 14, 82);

  const taskRows = tasks.map((t) => [
    t.title,
    t.categoryName,
    t.towerName,
    t.frequency,
    t.status === 'completado' ? 'COMPLETADO' : t.status === 'en_proceso' ? 'EN PROCESO' : 'PENDIENTE',
    t.assignedTo,
    `$${t.costEstimate || 0}`
  ]);

  autoTable(doc, {
    startY: 86,
    head: [['Tarea / Servicio', 'Sistema', 'Ubicación', 'Frecuencia', 'Estado', 'Asignado a', 'Costo Est.']],
    body: taskRows.length > 0 ? taskRows : [['Sin tareas registradas', '-', '-', '-', '-', '-', '-']],
    headStyles: { fillColor: [30, 41, 59], textColor: [255, 255, 255], fontStyle: 'bold' },
    styles: { fontSize: 7.5, cellPadding: 2 },
    alternateRowStyles: { fillColor: [241, 245, 249] }
  });

  // Section 2: Equipment Failures Table
  // @ts-ignore
  let currentY = doc.lastAutoTable ? doc.lastAutoTable.finalY + 12 : 150;
  if (currentY > 240) {
    doc.addPage();
    currentY = 20;
  }

  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text('2. Registro de Fallas de Equipos e Incidencias', 14, currentY);

  const failureRows = failures.map((f) => [
    f.equipmentName,
    f.towerName,
    f.priority.toUpperCase(),
    `${f.downtimeHours || 0} hrs`,
    f.status.toUpperCase(),
    f.rootCause || 'En diagnóstico',
    f.assignedTechnician || 'Sin asignar'
  ]);

  autoTable(doc, {
    startY: currentY + 4,
    head: [['Equipo / Sistema', 'Torre / Ubicación', 'Prioridad', 'Inactividad', 'Estado', 'Causa Raíz', 'Técnico']],
    body: failureRows.length > 0 ? failureRows : [['Sin fallas registradas', '-', '-', '-', '-', '-', '-']],
    headStyles: { fillColor: [185, 28, 28], textColor: [255, 255, 255], fontStyle: 'bold' },
    styles: { fontSize: 7.5, cellPadding: 2 },
    alternateRowStyles: { fillColor: [254, 242, 242] }
  });

  // Section 3: Supplier Visits Table
  // @ts-ignore
  currentY = doc.lastAutoTable ? doc.lastAutoTable.finalY + 12 : 220;
  if (currentY > 240) {
    doc.addPage();
    currentY = 20;
  }

  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text('3. Cronograma y Control de Visitas de Proveedores', 14, currentY);

  const visitRows = visits.map((v) => [
    v.companyName || v.supplierName,
    v.serviceType,
    v.towerName,
    `${v.visitDate} (${v.visitTime})`,
    v.status.toUpperCase(),
    v.contactPhone || 'N/A',
    `${v.durationHours || 1} hrs`
  ]);

  autoTable(doc, {
    startY: currentY + 4,
    head: [['Empresa / Proveedor', 'Servicio', 'Ubicación', 'Fecha / Hora', 'Estado', 'Tel. Contacto', 'Duración Est.']],
    body: visitRows.length > 0 ? visitRows : [['Sin visitas registradas', '-', '-', '-', '-', '-', '-']],
    headStyles: { fillColor: [2, 132, 199], textColor: [255, 255, 255], fontStyle: 'bold' },
    styles: { fontSize: 7.5, cellPadding: 2 },
    alternateRowStyles: { fillColor: [240, 249, 255] }
  });

  // Footer & Signatures
  // @ts-ignore
  const sigY = doc.lastAutoTable ? Math.min(doc.lastAutoTable.finalY + 18, 265) : 240;

  doc.setLineWidth(0.5);
  doc.setDrawColor(148, 163, 184);

  doc.line(20, sigY + 12, 80, sigY + 12);
  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.text('Firma Supervisor de Operaciones', 20, sigY + 16);

  doc.line(130, sigY + 12, 190, sigY + 12);
  doc.text('Firma Recibido Administración PH', 130, sigY + 16);

  doc.save(`Reporte_Consolidado_Estructurado_${selectedTowerName.replace(/\s+/g, '_')}.pdf`);
}

export function generateTowerKPIReportPDF(
  towerKPIs: Array<{
    tower: Tower;
    totalTasks: number;
    completedTasks: number;
    taskCompliance: number;
    totalFailures: number;
    resolvedFailures: number;
    failureResolutionPct: number;
    totalDowntime: number;
    totalVisits: number;
    completedVisits: number;
    visitCompliance: number;
    totalSpent: number;
    overallCompliance: number;
    riskStatus: { label: string };
  }>,
  title: string = 'INFORME EXECUTIVE DE KPIs Y CUMPLIMIENTO POR TORRE'
) {
  const doc = new jsPDF();
  const currentDate = new Date().toLocaleDateString('es-ES', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  // Header Banner
  doc.setFillColor(15, 23, 42); // Slate 900
  doc.rect(0, 0, 210, 36, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(15);
  doc.setFont('helvetica', 'bold');
  doc.text(title, 14, 18);

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text(`Análisis de Desempeño Operativo por Edificio / Área | Fecha: ${currentDate}`, 14, 28);

  // Global KPIs Summary Box
  const avgTaskCompliance = Math.round(
    towerKPIs.reduce((acc, k) => acc + k.taskCompliance, 0) / (towerKPIs.length || 1)
  );
  const totalFailuresAll = towerKPIs.reduce((acc, k) => acc + k.totalFailures, 0);
  const totalDowntimeAll = towerKPIs.reduce((acc, k) => acc + k.totalDowntime, 0);
  const totalBudgetSpent = towerKPIs.reduce((acc, k) => acc + k.totalSpent, 0);

  doc.setFillColor(248, 250, 252);
  doc.rect(14, 42, 182, 32, 'F');
  doc.setDrawColor(226, 232, 240);
  doc.rect(14, 42, 182, 32, 'S');

  doc.setTextColor(30, 41, 59);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.text('RESUMEN DE MÉTRICAS CONSOLIDADAS DEL PH', 18, 50);

  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'normal');
  doc.text(`Promedio Cumplimiento Tareas: ${avgTaskCompliance}%`, 18, 58);
  doc.text(`Presupuesto Total Ejecutado: $${totalBudgetSpent.toLocaleString()}`, 18, 65);

  doc.text(`Total Incidencias Ocurridas: ${totalFailuresAll} fallas`, 110, 58);
  doc.text(`Inactividad Total (Downtime): ${totalDowntimeAll.toFixed(1)} horas`, 110, 65);

  // Table of Tower KPIs
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text('Desglose Detallado por Torre / Área', 14, 82);

  const kpiRows = towerKPIs.map((k) => [
    k.tower.name,
    `${k.taskCompliance}% (${k.completedTasks}/${k.totalTasks})`,
    `${k.failureResolutionPct}% (${k.resolvedFailures}/${k.totalFailures})`,
    `${k.visitCompliance}% (${k.completedVisits}/${k.totalVisits})`,
    `${k.totalDowntime.toFixed(1)} hrs`,
    `$${k.totalSpent.toLocaleString()}`,
    `${k.overallCompliance}% - ${k.riskStatus.label}`
  ]);

  autoTable(doc, {
    startY: 86,
    head: [
      [
        'Torre / Ubicación',
        'Cumplimiento Tareas',
        'Res. Fallas',
        'Visitas Prov.',
        'Downtime',
        'Inversión',
        'Índice Salud / Estatus'
      ]
    ],
    body: kpiRows,
    headStyles: { fillColor: [124, 58, 237], textColor: [255, 255, 255], fontStyle: 'bold' },
    styles: { fontSize: 7.5, cellPadding: 3 },
    alternateRowStyles: { fillColor: [245, 243, 255] }
  });

  // Footer & Signatures
  // @ts-ignore
  const sigY = doc.lastAutoTable ? Math.min(doc.lastAutoTable.finalY + 20, 260) : 230;

  doc.setLineWidth(0.5);
  doc.setDrawColor(148, 163, 184);

  doc.line(20, sigY + 12, 80, sigY + 12);
  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.text('Ing. Responsable de Operaciones', 20, sigY + 16);

  doc.line(130, sigY + 12, 190, sigY + 12);
  doc.text('Junta Directiva / Administración PH', 130, sigY + 16);

  doc.save(`Informe_KPIs_Cumplimiento_Torres.pdf`);
}

export function generateMonthlyClientReportPDF(
  tasks: MaintenanceTask[],
  failures: EquipmentFailure[],
  selectedTowerName: string,
  metrics: PerformanceMetrics
) {
  const doc = new jsPDF();
  const currentDate = new Date().toLocaleDateString('es-ES', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  // Header Banner
  doc.setFillColor(15, 23, 42); // Slate 900
  doc.rect(0, 0, 210, 36, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(18);
  doc.setFont('helvetica', 'bold');
  doc.text('REPORTE MENSUAL DE MANTENIMIENTO', 14, 18);

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(`${selectedTowerName} | Emitido: ${currentDate}`, 14, 28);

  // Executive Summary Box
  doc.setFillColor(248, 250, 252); // Slate 50
  doc.rect(14, 42, 182, 32, 'F');
  doc.setDrawColor(226, 232, 240);
  doc.rect(14, 42, 182, 32, 'S');

  doc.setTextColor(30, 41, 59);
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text('RESUMEN EJECUTIVO Y MÉTRICAS CLAVE', 18, 50);

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text(`Cumplimiento de Plan Preventivo: ${metrics.complianceRate}%`, 18, 58);
  doc.text(`Tiempo Medio de Reparación (MTTR): ${metrics.mttrHours} horas`, 18, 64);
  doc.text(`Horas Totales de Inactividad Registradas: ${metrics.totalDowntimeHours} h`, 105, 58);
  doc.text(`Presupuesto Ejecutado: $${metrics.spentMonthlyBudget.toLocaleString()} de $${metrics.totalMonthlyBudget.toLocaleString()}`, 105, 64);

  // Table 1: Completed Preventative Maintenance Tasks
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text('1. Mantenimientos Preventivos Ejecutados', 14, 82);

  const taskRows = tasks.map((t) => [
    t.title,
    t.categoryName,
    t.towerName,
    t.frequency,
    t.status.toUpperCase(),
    t.assignedTo,
    `$${t.costEstimate}`
  ]);

  autoTable(doc, {
    startY: 86,
    head: [['Tarea / Servicio', 'Sistema', 'Torre', 'Frecuencia', 'Estado', 'Responsable', 'Costo']],
    body: taskRows,
    headStyles: { fillColor: [30, 41, 59], textColor: [255, 255, 255], fontStyle: 'bold' },
    styles: { fontSize: 8, cellPadding: 2.5 },
    alternateRowStyles: { fillColor: [241, 245, 249] }
  });

  // Table 2: Equipment Failures and Downtime
  // @ts-ignore - autoTable attaches lastAutoTable to doc
  const finalY = doc.lastAutoTable ? doc.lastAutoTable.finalY + 12 : 160;

  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text('2. Registro de Incidencias y Tiempo de Inactividad (Downtime)', 14, finalY);

  const failureRows = failures.map((f) => [
    f.equipmentName,
    f.towerName,
    f.priority.toUpperCase(),
    `${f.downtimeHours} hrs`,
    f.status.toUpperCase(),
    f.rootCause || 'En diagnóstico',
    f.preventivePlan || 'N/A'
  ]);

  autoTable(doc, {
    startY: finalY + 4,
    head: [['Equipo', 'Ubicación', 'Prioridad', 'Inactividad', 'Estado', 'Causa Raíz', 'Plan Preventivo']],
    body: failureRows,
    headStyles: { fillColor: [185, 28, 28], textColor: [255, 255, 255], fontStyle: 'bold' },
    styles: { fontSize: 7.5, cellPadding: 2 },
    alternateRowStyles: { fillColor: [254, 242, 242] }
  });

  // Signatures Section
  // @ts-ignore
  const sigY = doc.lastAutoTable ? Math.min(doc.lastAutoTable.finalY + 20, 260) : 230;

  doc.setLineWidth(0.5);
  doc.setDrawColor(148, 163, 184);

  doc.line(20, sigY + 15, 80, sigY + 15);
  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.text('Firma Director de Mantenimiento', 20, sigY + 20);

  doc.line(130, sigY + 15, 190, sigY + 15);
  doc.text('Firma Recibido Junta de Condominio', 130, sigY + 20);

  // Download File
  doc.save(`Reporte_Mantenimiento_Mensual_${selectedTowerName.replace(/\s+/g, '_')}.pdf`);
}

export function generatePhotoReportPDF(tasks: MaintenanceTask[], towerName: string) {
  const doc = new jsPDF();
  let yPosition = 20;

  doc.setFillColor(15, 23, 42);
  doc.rect(0, 0, 210, 30, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.text('INFORME FOTOGRÁFICO DE MANTENIMIENTO', 14, 18);

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text(`Evidencia Fotográfica de Trabajos Realizados | ${towerName}`, 14, 25);

  yPosition = 40;

  const tasksWithPhotos = tasks.filter((t) => t.photos && t.photos.length > 0);

  if (tasksWithPhotos.length === 0) {
    doc.setTextColor(100, 116, 139);
    doc.text('No hay evidencias fotográficas cargadas para los filtros seleccionados.', 14, 50);
  } else {
    tasksWithPhotos.forEach((task, index) => {
      if (yPosition > 250) {
        doc.addPage();
        yPosition = 20;
      }

      doc.setFillColor(241, 245, 249);
      doc.rect(14, yPosition, 182, 18, 'F');

      doc.setTextColor(15, 23, 42);
      doc.setFontSize(10);
      doc.setFont('helvetica', 'bold');
      doc.text(`${index + 1}. ${task.title}`, 18, yPosition + 8);

      doc.setFontSize(8);
      doc.setFont('helvetica', 'normal');
      doc.text(`Torre: ${task.towerName} | Técnico: ${task.assignedTo} | Fecha: ${task.scheduledDate}`, 18, yPosition + 14);

      yPosition += 24;

      task.photos.forEach((p) => {
        if (yPosition > 260) {
          doc.addPage();
          yPosition = 20;
        }

        doc.setFontSize(8);
        doc.setFont('helvetica', 'bold');
        doc.text(`[${p.type.toUpperCase()}] ${p.caption}`, 18, yPosition);
        doc.setFont('helvetica', 'normal');
        doc.text(`Captura: ${p.timestamp} por ${p.technicianName}`, 18, yPosition + 4);

        yPosition += 12;
      });

      yPosition += 6;
    });
  }

  doc.save(`Informe_Fotografico_${towerName.replace(/\s+/g, '_')}.pdf`);
}

export function generateAuditReportPDF(audit: import('../types').TowerAudit) {
  const doc = new jsPDF();
  const currentDate = new Date().toLocaleDateString('es-ES', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  // Header Banner
  doc.setFillColor(30, 58, 138); // Blue 900
  doc.rect(0, 0, 210, 36, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.text('AUDITORÍA DE ASEO Y MANTENIMIENTO DE TORRES', 14, 18);

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(`${audit.towerName} | Auditor: ${audit.auditorName} | Fecha: ${audit.date}`, 14, 28);

  // Score Box
  doc.setFillColor(241, 245, 249);
  doc.rect(14, 42, 182, 30, 'F');
  doc.setDrawColor(203, 213, 225);
  doc.rect(14, 42, 182, 30, 'S');

  doc.setTextColor(15, 23, 42);
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text('CALIFICACIÓN GENERAL DE LA AUDITORÍA', 18, 50);

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(`Cumplimiento Aseo: ${audit.scoreAseo}%`, 18, 60);
  doc.text(`Cumplimiento Mantenimiento: ${audit.scoreMantenimiento}%`, 85, 60);
  doc.text(`Puntaje Total: ${audit.scoreOverall}%`, 150, 60);

  // Table of Audit Items
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text('Detalle de Inspección por Niveles (Recorrido de Áreas)', 14, 80);

  const itemRows = audit.items.map((it) => [
    it.zoneName,
    it.category.toUpperCase(),
    it.title,
    it.status === 'conforme' ? 'CONFORME' : it.status === 'observacion' ? 'OBSERVACIÓN' : 'NO CONFORME',
    it.notes || 'Sin observaciones'
  ]);

  autoTable(doc, {
    startY: 84,
    head: [['Zona / Nivel', 'Categoría', 'Punto de Control', 'Estado', 'Notas / Observaciones']],
    body: itemRows,
    headStyles: { fillColor: [30, 58, 138], textColor: [255, 255, 255], fontStyle: 'bold' },
    styles: { fontSize: 8, cellPadding: 2.5 },
    alternateRowStyles: { fillColor: [248, 250, 252] }
  });

  // Observations & Signatures
  // @ts-ignore
  const finalY = doc.lastAutoTable ? doc.lastAutoTable.finalY + 12 : 180;

  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.text('Observaciones Generales del Auditor:', 14, finalY);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text(audit.generalObservations || 'Recorrido concluido sin novedades críticas.', 14, finalY + 6);

  const sigY = Math.min(finalY + 25, 260);
  doc.setLineWidth(0.5);
  doc.setDrawColor(148, 163, 184);

  doc.line(20, sigY + 15, 80, sigY + 15);
  doc.setFontSize(8);
  doc.text('Firma Auditor / Inspector', 20, sigY + 20);

  doc.line(130, sigY + 15, 190, sigY + 15);
  doc.text('Firma Recibido Administración', 130, sigY + 20);

  doc.save(`Auditoria_Aseo_Mantenimiento_${audit.towerName.replace(/\s+/g, '_')}_${audit.date}.pdf`);
}

export function generateConsolidatedEquipmentReportPDF(
  tasks: MaintenanceTask[],
  failures: EquipmentFailure[],
  equipmentList: import('../types').EquipmentItem[],
  selectedEquipmentIds: string[] = [],
  selectedTowerName = 'Todas las Torres'
) {
  const doc = new jsPDF();
  const currentDate = new Date().toLocaleDateString('es-ES', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  const targetEquipment = selectedEquipmentIds.length > 0
    ? equipmentList.filter((e) => selectedEquipmentIds.includes(e.id))
    : equipmentList;

  const targetEquipmentNames = targetEquipment.map((e) => e.name.toLowerCase());
  const filteredTasks = selectedEquipmentIds.length > 0
    ? tasks.filter((t) => targetEquipmentNames.some((name) => t.title.toLowerCase().includes(name)))
    : tasks;

  const filteredFailures = selectedEquipmentIds.length > 0
    ? failures.filter((f) => targetEquipmentNames.some((name) => f.equipmentName.toLowerCase().includes(name)))
    : failures;

  // Header Banner
  doc.setFillColor(15, 23, 42); // Slate 900
  doc.rect(0, 0, 210, 38, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(15);
  doc.setFont('helvetica', 'bold');
  doc.text('REPORTE CONSOLIDADO OPERATIVO Y FOTOGRÁFICO', 14, 18);

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text(`PH Condado Country Club | ${selectedTowerName} | Fecha: ${currentDate}`, 14, 28);
  doc.text(`Equipos Incluidos en Reporte: ${targetEquipment.length} seleccionados`, 14, 34);

  // Executive KPI Summary Card
  doc.setFillColor(248, 250, 252);
  doc.rect(14, 44, 182, 32, 'F');
  doc.setDrawColor(226, 232, 240);
  doc.rect(14, 44, 182, 32, 'S');

  doc.setTextColor(30, 41, 59);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.text('RESUMEN CONSOLIDADO DE ESTADO Y EVIDENCIA', 18, 52);

  const completedTasksCount = filteredTasks.filter((t) => t.status === 'completado').length;
  const resolvedFailuresCount = filteredFailures.filter((f) => f.status === 'resuelta').length;
  const totalDowntime = filteredFailures.reduce((acc, f) => acc + (f.downtimeHours || 0), 0);

  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'normal');
  doc.text(`Equipos Evaluados: ${targetEquipment.length}`, 18, 60);
  doc.text(`Mantenimientos Completados: ${completedTasksCount} / ${filteredTasks.length}`, 18, 66);
  doc.text(`Fallas Resueltas: ${resolvedFailuresCount} / ${filteredFailures.length}`, 105, 60);
  doc.text(`Horas Totales Inactividad (Downtime): ${totalDowntime.toFixed(1)} hrs`, 105, 66);

  // Section 1: Inventario y Estado de Equipos
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text('1. Inventario y Estado Operativo de Equipos', 14, 84);

  const equipmentRows = targetEquipment.map((eq) => [
    eq.code,
    eq.name,
    eq.categoryName,
    eq.towerName,
    eq.status === 'operativo' ? 'OPERATIVO' : eq.status === 'en_mantenimiento' ? 'MANTENIMIENTO' : 'CON FALLA',
    eq.brand + ' ' + eq.model,
    eq.maintenanceCompany
  ]);

  autoTable(doc, {
    startY: 88,
    head: [['Código', 'Equipo', 'Categoría', 'Torre', 'Estado', 'Marca / Modelo', 'Empresa Responsable']],
    body: equipmentRows.length > 0 ? equipmentRows : [['-', 'Sin equipos seleccionados', '-', '-', '-', '-', '-']],
    headStyles: { fillColor: [30, 41, 59], textColor: [255, 255, 255], fontStyle: 'bold' },
    styles: { fontSize: 7.5, cellPadding: 2 },
    alternateRowStyles: { fillColor: [241, 245, 249] }
  });

  // Section 2: Registro de Fallas e Incidencias
  // @ts-ignore
  let currentY = doc.lastAutoTable ? doc.lastAutoTable.finalY + 10 : 140;
  if (currentY > 230) {
    doc.addPage();
    currentY = 20;
  }

  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text('2. Registro Consolidado de Fallas Atendidas e Incidencias', 14, currentY);

  const failureRows = filteredFailures.map((f) => [
    f.equipmentName,
    f.towerName,
    f.priority.toUpperCase(),
    `${f.downtimeHours || 0} hrs`,
    f.status.toUpperCase(),
    f.rootCause || 'Diagnóstico preventivo',
    f.assignedTechnician
  ]);

  autoTable(doc, {
    startY: currentY + 4,
    head: [['Equipo', 'Ubicación', 'Prioridad', 'Downtime', 'Estado', 'Causa Raíz / Solución', 'Responsable']],
    body: failureRows.length > 0 ? failureRows : [['No hay registros de fallas para los equipos seleccionados', '-', '-', '-', '-', '-', '-']],
    headStyles: { fillColor: [185, 28, 28], textColor: [255, 255, 255], fontStyle: 'bold' },
    styles: { fontSize: 7.5, cellPadding: 2 },
    alternateRowStyles: { fillColor: [254, 242, 242] }
  });

  // Section 3: Tareas Completadas
  // @ts-ignore
  currentY = doc.lastAutoTable ? doc.lastAutoTable.finalY + 10 : 200;
  if (currentY > 230) {
    doc.addPage();
    currentY = 20;
  }

  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text('3. Mantenimientos Preventivos y Correctivos Ejecutados', 14, currentY);

  const taskRows = filteredTasks.map((t) => [
    t.title,
    t.categoryName,
    t.towerName,
    t.scheduledDate,
    t.completedDate || 'Completado',
    t.assignedTo,
    `$${t.costEstimate || 0}`
  ]);

  autoTable(doc, {
    startY: currentY + 4,
    head: [['Tarea / Servicio', 'Sistema', 'Torre', 'Programado', 'Completado', 'Técnico', 'Costo']],
    body: taskRows.length > 0 ? taskRows : [['Sin tareas registradas para la selección', '-', '-', '-', '-', '-', '-']],
    headStyles: { fillColor: [16, 185, 129], textColor: [255, 255, 255], fontStyle: 'bold' },
    styles: { fontSize: 7.5, cellPadding: 2 },
    alternateRowStyles: { fillColor: [236, 253, 245] }
  });

  // Section 4: Informe Fotográfico Integrado
  // @ts-ignore
  currentY = doc.lastAutoTable ? doc.lastAutoTable.finalY + 12 : 240;
  if (currentY > 220) {
    doc.addPage();
    currentY = 20;
  }

  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text('4. Informe Fotográfico Integrado de Equipos y Mantenimientos', 14, currentY);

  let photoIndex = 1;
  filteredTasks.forEach((task) => {
    if (task.photos && task.photos.length > 0) {
      task.photos.forEach((photo) => {
        currentY += 12;
        if (currentY > 260) {
          doc.addPage();
          currentY = 25;
        }

        doc.setFillColor(241, 245, 249);
        doc.rect(14, currentY - 4, 182, 16, 'F');
        doc.setDrawColor(203, 213, 225);
        doc.rect(14, currentY - 4, 182, 16, 'S');

        doc.setFontSize(8.5);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(30, 41, 59);
        doc.text(`Registro Fotográfico #${photoIndex} — [${photo.type ? photo.type.toUpperCase() : 'EVIDENCIA'}] ${task.title}`, 18, currentY + 1);

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(7.5);
        doc.text(`Ubicación: ${task.towerName} | Técnico: ${photo.technicianName || task.assignedTo} | Capturado: ${photo.timestamp || task.completedDate || 'Reciente'}`, 18, currentY + 7);

        photoIndex++;
      });
    }
  });

  if (photoIndex === 1) {
    currentY += 8;
    doc.setFontSize(8.5);
    doc.setFont('helvetica', 'italic');
    doc.setTextColor(100, 116, 139);
    doc.text('No se encontraron registros fotográficos adjuntos en las tareas de la selección actual.', 14, currentY);
  }

  doc.save(`Reporte_Consolidado_Fallas_Tareas_Fotos_${selectedTowerName.replace(/\s+/g, '_')}.pdf`);
}

