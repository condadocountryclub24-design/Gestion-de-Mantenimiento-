import * as XLSX from 'xlsx';
import { MaintenanceTask, EquipmentFailure, SupplierVisit, EquipmentItem } from '../types';

export function exportEquipmentInventoryToExcel(equipmentList: EquipmentItem[], filename = 'Inventario_Equipos_PH_Condado.xlsx') {
  const data = equipmentList.map((e) => ({
    'Código Identificador': e.code,
    'Nombre del Equipo': e.name,
    Categoría: e.categoryName,
    'Torre / Área': e.towerName,
    'Ubicación Específica': e.locationDetails,
    Estado: e.status === 'operativo' ? 'OPERATIVO' : e.status === 'en_mantenimiento' ? 'EN MANTENIMIENTO' : e.status === 'con_falla' ? 'CON FALLA' : 'FUERA DE SERVICIO',
    Marca: e.brand,
    Modelo: e.model,
    'Número de Serie': e.serialNumber || 'N/A',
    'Empresa Encargada': e.maintenanceCompany,
    'Teléfono Contacto': e.maintenanceContactPhone || 'N/A',
    'Correo Contacto': e.maintenanceContactEmail || 'N/A',
    'Fecha Instalación': e.installationDate || 'N/A',
    'Vencimiento Garantía': e.warrantyExpiration || 'N/A',
    'Bitácora Registros': e.notes ? e.notes.length : 0
  }));

  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Inventario de Equipos');
  XLSX.writeFile(workbook, filename);
}

export function exportInventoryAndFailuresToExcel(
  equipmentList: EquipmentItem[],
  failures: EquipmentFailure[],
  filename = 'Inventario_y_Registro_de_Fallas_PH_Condado.xlsx'
) {
  const inventoryData = equipmentList.map((e) => ({
    'Código Identificador': e.code,
    'Nombre del Equipo': e.name,
    Categoría: e.categoryName,
    'Torre / Área': e.towerName,
    'Ubicación Específica': e.locationDetails,
    Estado: e.status === 'operativo' ? 'OPERATIVO' : e.status === 'en_mantenimiento' ? 'EN MANTENIMIENTO' : e.status === 'con_falla' ? 'CON FALLA' : 'FUERA DE SERVICIO',
    Marca: e.brand,
    Modelo: e.model,
    'Número de Serie': e.serialNumber || 'N/A',
    'Empresa Encargada': e.maintenanceCompany,
    'Teléfono Contacto': e.maintenanceContactPhone || 'N/A',
    'Correo Contacto': e.maintenanceContactEmail || 'N/A',
    'Fecha Instalación': e.installationDate || 'N/A',
    'Vencimiento Garantía': e.warrantyExpiration || 'N/A',
    'Bitácora Registros': e.notes ? e.notes.length : 0
  }));

  const failuresData = failures.map((f) => ({
    'ID Falla': f.id,
    'Equipo Defectuoso': f.equipmentName,
    Categoría: f.categoryName,
    Torre: f.towerName,
    'Ubicación Específica': f.locationDetails,
    'Descripción del Incidente': f.failureDescription,
    ReportadoPor: f.reportedBy,
    'Fecha / Hora Inicio': f.startTime,
    'Fecha / Hora Solución': f.endTime || 'En Curso',
    'Inactividad (Horas Downtime)': f.downtimeHours,
    Prioridad: f.priority.toUpperCase(),
    Estado: f.status.toUpperCase(),
    TécnicoAsignado: f.assignedTechnician,
    'Causa Raíz Diagnostica': f.rootCause || 'Diagnóstico pendiente',
    'Plan Preventivo Recomendado': f.preventivePlan || 'Pendiente'
  }));

  const workbook = XLSX.utils.book_new();

  const worksheetInv = XLSX.utils.json_to_sheet(inventoryData);
  XLSX.utils.book_append_sheet(workbook, worksheetInv, 'Inventario_Equipos');

  const worksheetFailures = XLSX.utils.json_to_sheet(failuresData);
  XLSX.utils.book_append_sheet(workbook, worksheetFailures, 'Registro_de_Fallas');

  XLSX.writeFile(workbook, filename);
}

export function exportTasksToExcel(tasks: MaintenanceTask[], filename = 'Mantenimientos_Preventivos.xlsx') {
  const data = tasks.map((t) => ({
    'ID Tarea': t.id,
    'Título de Servicio': t.title,
    'Categoría de Equipo': t.categoryName,
    'Torre / Ubicación': t.towerName,
    Frecuencia: t.frequency,
    'Fecha Programada': t.scheduledDate,
    'Fecha Completado': t.completedDate || 'N/A',
    Estado: t.status.toUpperCase(),
    Prioridad: t.priority.toUpperCase(),
    Responsable: t.assignedTo,
    Proveedor: t.supplierName || 'Interno',
    'Costo Estimado ($)': t.costEstimate,
    'ID ClickUp': t.clickupTaskId || 'No sinc.',
    'ClickUp Status': t.clickupStatus || 'N/A',
    'Fotos Adjuntas': t.photos.length,
    Notas: t.notes || ''
  }));

  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Mantenimientos');
  XLSX.writeFile(workbook, filename);
}

export function exportFailuresToExcel(failures: EquipmentFailure[], filename = 'Registro_de_Fallas.xlsx') {
  const data = failures.map((f) => ({
    'ID Falla': f.id,
    'Equipo Defectuoso': f.equipmentName,
    Categoría: f.categoryName,
    Torre: f.towerName,
    'Ubicación Específica': f.locationDetails,
    'Descripción del Incidente': f.failureDescription,
    ReportadoPor: f.reportedBy,
    'Fecha / Hora Inicio': f.startTime,
    'Fecha / Hora Fin': f.endTime || 'En Curso',
    'Inactividad (Horas)': f.downtimeHours,
    Prioridad: f.priority.toUpperCase(),
    Estado: f.status.toUpperCase(),
    TécnicoAsignado: f.assignedTechnician,
    'Causa Raíz': f.rootCause || 'Diagnóstico pendiente',
    'Plan Preventivo Recomendado': f.preventivePlan || 'Pendiente'
  }));

  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Registro de Fallas');
  XLSX.writeFile(workbook, filename);
}

export function exportSupplierVisitsToExcel(visits: SupplierVisit[], filename = 'Cronograma_Visitas_Proveedores.xlsx') {
  const data = visits.map((v) => ({
    'ID Visita': v.id,
    Proveedor: v.supplierName,
    Empresa: v.companyName,
    EmailContacto: v.contactEmail,
    Teléfono: v.contactPhone,
    'Tipo de Servicio': v.serviceType,
    Torre: v.towerName,
    'Fecha de Visita': v.visitDate,
    'Hora Estimada': v.visitTime,
    'Duración (Horas)': v.durationHours,
    Estado: v.status.toUpperCase(),
    'Notificación Correo': v.emailNotificationSent ? 'Enviado' : 'Pendiente',
    Notas: v.notes || ''
  }));

  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Cronograma Proveedores');
  XLSX.writeFile(workbook, filename);
}

export function exportTasksToCSV(tasks: MaintenanceTask[], filename = 'Mantenimientos.csv') {
  const headers = ['ID', 'Titulo', 'Categoria', 'Torre', 'Frecuencia', 'Fecha', 'Estado', 'Responsable', 'Costo'];
  const rows = tasks.map((t) => [
    t.id,
    `"${t.title.replace(/"/g, '""')}"`,
    `"${t.categoryName}"`,
    `"${t.towerName}"`,
    t.frequency,
    t.scheduledDate,
    t.status,
    `"${t.assignedTo}"`,
    t.costEstimate
  ]);

  const csvContent = [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
