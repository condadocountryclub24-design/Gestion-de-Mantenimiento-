export type UserRole = 'admin' | 'asistente' | 'tecnico' | 'proveedor' | 'cliente';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
  assignedTowers: string[];
  phone?: string;
  company?: string;
  password?: string;
}

export interface Tower {
  id: string;
  name: string;
  code: string;
  totalFloors: number;
  totalUnits: number;
  administrator: string;
}

export type FrequencyType = 'Semanal' | 'Mensual' | 'Trimestral' | 'Semestral' | 'Anual';

export interface MaintenanceTask {
  id: string;
  title: string;
  categoryKey: string; // Key matching equipment category
  categoryName: string;
  towerId: string;
  towerName: string;
  frequency: FrequencyType;
  scheduledDate: string; // YYYY-MM-DD
  completedDate?: string;
  status: 'pendiente' | 'en_proceso' | 'completado' | 'atrasado';
  priority: 'baja' | 'media' | 'alta' | 'urgente';
  assignedTo: string; // User or Supplier
  supplierName?: string;
  costEstimate: number;
  clickupTaskId?: string;
  clickupStatus?: string;
  photos: MaintenancePhoto[];
  notes?: string;
  isRecurring: boolean;
  recurringIntervalDays?: number;
  googleCalendarEventId?: string;
}

export interface MaintenancePhoto {
  id: string;
  type: 'antes' | 'durante' | 'despues';
  url: string;
  caption: string;
  timestamp: string;
  technicianName: string;
  latitude?: number;
  longitude?: number;
}

export interface EquipmentFailure {
  id: string;
  equipmentName: string;
  categoryKey: string;
  categoryName: string;
  towerId: string;
  towerName: string;
  locationDetails: string;
  failureDescription: string;
  reportedBy: string;
  startTime: string; // ISO string or format YYYY-MM-DD HH:mm
  endTime?: string;
  downtimeHours: number;
  status: 'abierta' | 'en_reparacion' | 'resuelta';
  priority: 'critica' | 'alta' | 'media' | 'baja';
  assignedTechnician: string;
  rootCause?: string;
  preventivePlan?: string;
  alertSent: boolean;
  createdDate: string;
}

export interface SupplierVisit {
  id: string;
  supplierName: string;
  companyName: string;
  contactEmail: string;
  contactPhone: string;
  serviceType: string;
  categoryKey: string;
  towerId: string;
  towerName: string;
  visitDate: string; // YYYY-MM-DD
  visitTime: string; // HH:mm
  durationHours: number;
  status: 'programada' | 'en_sitio' | 'completada' | 'cancelada';
  notes?: string;
  emailNotificationSent: boolean;
}

export interface GanttItem {
  id: string;
  title: string;
  categoryKey: string;
  towerId: string;
  towerName: string;
  supplierName: string;
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  progress: number; // 0 to 100
  status: 'en_tiempo' | 'en_riesgo' | 'retrasado' | 'completado';
  budget: number;
  dependencies?: string[];
}

export interface ClickUpConfig {
  apiToken: string;
  workspaceId: string;
  workspaceName: string;
  spaceId: string;
  spaceName: string;
  folderId?: string;
  listId: string;
  listName: string;
  isConnected: boolean;
  autoSyncOnCreate: boolean;
  lastSyncTime?: string;
}

export interface SystemAlert {
  id: string;
  type: 'incidencia_critica' | 'mantenimiento_vencido' | 'visita_proveedor' | 'clickup_sync';
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  towerId?: string;
  severity: 'alta' | 'media' | 'info';
}

export interface SystemCategory {
  key: string;
  name: string;
  group: string; // e.g., 'Climatización y Ventilación', 'Bombas y Piscinas', 'Elevadores', 'Electricidad y Generadores', 'Seguridad y Accesos', 'Especiales'
  defaultFrequency: FrequencyType;
  iconName: string;
  description: string;
}

export interface PerformanceMetrics {
  mttrHours: number; // Mean Time To Repair
  mtbfDays: number; // Mean Time Between Failures
  totalDowntimeHours: number;
  complianceRate: number; // percentage completed
  activeIncidentsCount: number;
  totalMonthlyBudget: number;
  spentMonthlyBudget: number;
}

export type AuditZoneKey = 'estacionamientos' | 'pisos_residenciales' | 'piso_24_azotea' | 'piso_25_elevadores';
export type AuditCheckStatus = 'conforme' | 'no_conforme' | 'observacion';

export interface TowerAuditItem {
  id: string;
  zoneKey: AuditZoneKey;
  zoneName: string; // e.g. "Estacionamiento E1", "Pisos 4A - 23F", "Piso 24 Azotea", "Piso 25 Cuarto Elevadores"
  category: 'aseo' | 'mantenimiento';
  title: string;
  description: string;
  status: AuditCheckStatus;
  notes?: string;
  photoUrl?: string;
}

export interface TowerAudit {
  id: string;
  towerId: string;
  towerName: string;
  auditorName: string;
  auditorRole: string;
  date: string; // YYYY-MM-DD
  scoreAseo: number; // percentage 0-100
  scoreMantenimiento: number; // percentage 0-100
  scoreOverall: number; // percentage 0-100
  status: 'completada' | 'en_progreso' | 'pendiente';
  items: TowerAuditItem[];
  generalObservations?: string;
}

export interface EquipmentNote {
  id: string;
  date: string;
  author: string;
  text: string;
  type?: 'mantenimiento' | 'reparacion' | 'inspeccion' | 'pieza_cambiada';
}

export interface EquipmentItem {
  id: string;
  name: string;
  code: string; // e.g. "EQ-ELE-T100-01"
  categoryKey: string;
  categoryName: string;
  towerId: string;
  towerName: string;
  brand: string; // Marca (ej. Otis, Cummins, Grundfos)
  model: string; // Modelo
  serialNumber?: string; // Número de Serie
  maintenanceCompany: string; // Compañía que da el Mantenimiento
  maintenanceContactPhone?: string;
  maintenanceContactEmail?: string;
  photoUrl: string; // Fotografía del equipo
  installationDate: string; // Fecha de Instalación YYYY-MM-DD
  warrantyExpiration?: string; // Vencimiento de Garantía YYYY-MM-DD
  status: 'operativo' | 'en_mantenimiento' | 'con_falla' | 'fuera_de_servicio';
  locationDetails: string; // Ubicación exacta
  technicalSpecs?: { label: string; value: string }[];
  notes?: EquipmentNote[];
}

