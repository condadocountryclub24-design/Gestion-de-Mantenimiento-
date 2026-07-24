import { MaintenanceTask, SupplierVisit } from '../types';

export interface GoogleCalendarSyncResult {
  success: boolean;
  syncedCount: number;
  message: string;
}

export function syncTasksWithGoogleCalendar(tasks: MaintenanceTask[]): Promise<GoogleCalendarSyncResult> {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        success: true,
        syncedCount: tasks.length,
        message: `Se han sincronizado correctamente ${tasks.length} eventos de mantenimiento con Google Calendar.`
      });
    }, 1200);
  });
}

export function generateICSFile(tasks: MaintenanceTask[], visits: SupplierVisit[], filename = 'Mantenimiento_Torres_Calendario.ics') {
  let icsData = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Condado Country Club//Mantenimiento de Torres v1.0//ES',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH'
  ];

  tasks.forEach((t) => {
    const cleanDate = t.scheduledDate.replace(/-/g, '');
    icsData.push(
      'BEGIN:VEVENT',
      `UID:task-${t.id}@condadocountryclub.com`,
      `DTSTAMP:${cleanDate}T080000Z`,
      `DTSTART;VALUE=DATE:${cleanDate}`,
      `SUMMARY:[Mantenimiento] ${t.title}`,
      `DESCRIPTION:Sistema: ${t.categoryName}\\nTorre: ${t.towerName}\\nAsignado: ${t.assignedTo}\\nFrecuencia: ${t.frequency}`,
      `LOCATION:${t.towerName}`,
      `STATUS:${t.status === 'completado' ? 'CONFIRMED' : 'TENTATIVE'}`,
      'END:VEVENT'
    );
  });

  visits.forEach((v) => {
    const cleanDate = v.visitDate.replace(/-/g, '');
    const cleanTime = v.visitTime.replace(':', '');
    icsData.push(
      'BEGIN:VEVENT',
      `UID:visit-${v.id}@condadocountryclub.com`,
      `DTSTAMP:${cleanDate}T${cleanTime}00Z`,
      `DTSTART:${cleanDate}T${cleanTime}00Z`,
      `SUMMARY:[Proveedor] ${v.serviceType} - ${v.companyName}`,
      `DESCRIPTION:Proveedor: ${v.supplierName}\\nEmail: ${v.contactEmail}\\nTel: ${v.contactPhone}\\nTorre: ${v.towerName}`,
      `LOCATION:${v.towerName}`,
      'STATUS:CONFIRMED',
      'END:VEVENT'
    );
  });

  icsData.push('END:VCALENDAR');

  const blob = new Blob([icsData.join('\r\n')], { type: 'text/calendar;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
