import {
  Tower,
  User,
  MaintenanceTask,
  EquipmentFailure,
  SupplierVisit,
  GanttItem,
  ClickUpConfig,
  SystemAlert,
  PerformanceMetrics
} from '../types';

export const INITIAL_TOWERS: Tower[] = [
  {
    id: 'torre_100',
    name: 'Torre 100 - Residencial',
    code: 'T100',
    totalFloors: 25, // Piso 4 al 23 (Residencial: 120 Apts), Piso 24 (Azotea), Piso 25 (Elevadores), E1, E2, E3 (Parking)
    totalUnits: 120,
    administrator: 'Carlos Mendoza'
  },
  {
    id: 'torre_200',
    name: 'Torre 200 - Residencial',
    code: 'T200',
    totalFloors: 25,
    totalUnits: 120,
    administrator: 'Carlos Mendoza'
  },
  {
    id: 'torre_300',
    name: 'Torre 300 - Residencial',
    code: 'T300',
    totalFloors: 25,
    totalUnits: 120,
    administrator: 'Elena Rosales'
  },
  {
    id: 'torre_400',
    name: 'Torre 400 - Residencial',
    code: 'T400',
    totalFloors: 25,
    totalUnits: 120,
    administrator: 'Elena Rosales'
  },
  {
    id: 'torre_500',
    name: 'Torre 500 - Residencial',
    code: 'T500',
    totalFloors: 25,
    totalUnits: 120,
    administrator: 'Carlos Mendoza'
  },
  {
    id: 'torre_600',
    name: 'Torre 600 - Residencial',
    code: 'T600',
    totalFloors: 25,
    totalUnits: 120,
    administrator: 'Carlos Mendoza'
  },
  {
    id: 'torre_700',
    name: 'Torre 700 - Residencial',
    code: 'T700',
    totalFloors: 25,
    totalUnits: 120,
    administrator: 'Elena Rosales'
  },
  {
    id: 'torre_800',
    name: 'Torre 800 - Residencial',
    code: 'T800',
    totalFloors: 25,
    totalUnits: 120,
    administrator: 'Elena Rosales'
  },
  {
    id: 'areas_comunes',
    name: 'Áreas Comunes & Casa Club',
    code: 'AC-CLUB',
    totalFloors: 4,
    totalUnits: 1,
    administrator: 'Carlos Mendoza'
  }
];


export const INITIAL_USERS: User[] = [
  {
    id: 'usr_superadmin_23',
    name: 'Administración Total (Superadmin)',
    email: 'condadocountryclub23@gmail.com',
    role: 'admin',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    assignedTowers: ['torre_100', 'torre_200', 'torre_300', 'torre_400', 'torre_500', 'torre_600', 'torre_700', 'torre_800', 'areas_comunes'],
    phone: '+507 6890-1234',
    company: 'Administración General Condado Country Club',
    password: 'Condado2026'
  },
  {
    id: 'usr_admin_1',
    name: 'Carlos Mendoza (Superadmin)',
    email: 'condadocountryclub24@gmail.com',
    role: 'admin',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    assignedTowers: ['torre_100', 'torre_200', 'torre_300', 'torre_400', 'torre_500', 'torre_600', 'torre_700', 'torre_800', 'areas_comunes'],
    phone: '+507 6890-1234',
    company: 'Administración General Condado Country Club',
    password: 'Condado2026'
  },
  {
    id: 'usr_admin_cc',
    name: 'Administración General PH',
    email: 'admin@phcondadocountryclub.com',
    role: 'admin',
    avatar: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=150&auto=format&fit=crop&q=80',
    assignedTowers: ['torre_100', 'torre_200', 'torre_300', 'torre_400', 'torre_500', 'torre_600', 'torre_700', 'torre_800', 'areas_comunes'],
    phone: '+507 6100-0000',
    company: 'Administración Condado Country Club',
    password: 'Condado2026'
  },
  {
    id: 'usr_operaciones',
    name: 'Operaciones PH',
    email: 'Operaciones@phcondadocountryclub.com',
    role: 'admin',
    avatar: 'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?w=150&auto=format&fit=crop&q=80',
    assignedTowers: ['torre_100', 'torre_200', 'torre_300', 'torre_400', 'torre_500', 'torre_600', 'torre_700', 'torre_800', 'areas_comunes'],
    phone: '+507 6200-0000',
    company: 'Operaciones Condado Country Club',
    password: 'Condado2026'
  },
  {
    id: 'usr_t100',
    name: 'Asistente - Torre 100',
    email: 't100@phcondadocountryclub.com',
    role: 'asistente',
    avatar: 'https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?w=150&auto=format&fit=crop&q=80',
    assignedTowers: ['torre_100'],
    phone: '+507 6000-0100',
    company: 'PH Condado Country Club',
    password: 'Condado2026'
  },
  {
    id: 'usr_t200',
    name: 'Asistente - Torre 200',
    email: 't200@phcondadocountryclub.com',
    role: 'asistente',
    avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&auto=format&fit=crop&q=80',
    assignedTowers: ['torre_200'],
    phone: '+507 6000-0200',
    company: 'PH Condado Country Club',
    password: 'Condado2026'
  },
  {
    id: 'usr_t300',
    name: 'Asistente - Torre 300',
    email: 't300@phcondadocountryclub.com',
    role: 'asistente',
    avatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150&auto=format&fit=crop&q=80',
    assignedTowers: ['torre_300'],
    phone: '+507 6000-0300',
    company: 'PH Condado Country Club',
    password: 'Condado2026'
  },
  {
    id: 'usr_t380',
    name: 'Asistente - Torre 380',
    email: 't380@phcondadocountryclub.com',
    role: 'asistente',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80',
    assignedTowers: ['torre_400'],
    phone: '+507 6000-0380',
    company: 'PH Condado Country Club',
    password: 'Condado2026'
  },
  {
    id: 'usr_t500',
    name: 'Asistente - Torre 500',
    email: 't500@phcondadocountryclub.com',
    role: 'asistente',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    assignedTowers: ['torre_500'],
    phone: '+507 6000-0500',
    company: 'PH Condado Country Club',
    password: 'Condado2026'
  },
  {
    id: 'usr_t600',
    name: 'Asistente - Torre 600',
    email: 't600@phcondadocountryclub.com',
    role: 'asistente',
    avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150&auto=format&fit=crop&q=80',
    assignedTowers: ['torre_600'],
    phone: '+507 6000-0600',
    company: 'PH Condado Country Club',
    password: 'Condado2026'
  },
  {
    id: 'usr_t700',
    name: 'Asistente - Torre 700',
    email: 't700@phcondadocountryclub.com',
    role: 'asistente',
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80',
    assignedTowers: ['torre_700'],
    phone: '+507 6000-0700',
    company: 'PH Condado Country Club',
    password: 'Condado2026'
  },
  {
    id: 'usr_t800',
    name: 'Asistente - Torre 800',
    email: 't800@phcondadocountryclub.com',
    role: 'asistente',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
    assignedTowers: ['torre_800'],
    phone: '+507 6000-0800',
    company: 'PH Condado Country Club',
    password: 'Condado2026'
  }
];

export const INITIAL_TASKS: MaintenanceTask[] = [
  {
    id: 'tsk_001',
    title: 'ENCENDIDO DE PLANTA SEMANAL - Prueba de Arranque y ATS',
    categoryKey: 'encendido_planta_semanal',
    categoryName: 'ENCENDIDO DE PLANTA SEMANAL',
    towerId: 'torre_100',
    towerName: 'Torre 100 - Residencial',
    frequency: 'Semanal',
    scheduledDate: '2026-07-22',
    status: 'completado',
    priority: 'alta',
    assignedTo: 'Ing. Roberto Silva',
    supplierName: 'Mantenimiento Electromecánico Interno',
    costEstimate: 150,
    clickupTaskId: 'cu_8691abx0',
    clickupStatus: 'CLOSED',
    notes: 'Generador arrancó en 4.2 segundos. Voltaje en vacío 480V/60Hz estabilizado.',
    isRecurring: true,
    recurringIntervalDays: 7,
    photos: [
      {
        id: 'p_1',
        type: 'antes',
        url: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=600&auto=format&fit=crop&q=80',
        caption: 'Tablero ATS y lectura inicial de voltaje de baterías (27.2V)',
        timestamp: '2026-07-22 08:30',
        technicianName: 'Ing. Roberto Silva'
      },
      {
        id: 'p_2',
        type: 'despues',
        url: 'https://images.unsplash.com/photo-1581092335397-9583fe92d232?w=600&auto=format&fit=crop&q=80',
        caption: 'Planta diésel encendida en marcha satisfactoria. Presión de aceite 55 PSI.',
        timestamp: '2026-07-22 08:50',
        technicianName: 'Ing. Roberto Silva'
      }
    ]
  },
  {
    id: 'tsk_002',
    title: 'Mantenimiento preventivo mensual de Bombas de Piscina y Filtrado',
    categoryKey: 'bombas_filtrado_piscina',
    categoryName: 'Bombas de filtrado de piscinas',
    towerId: 'areas_comunes',
    towerName: 'Áreas Comunes, Casa Club & Azotea',
    frequency: 'Semanal',
    scheduledDate: '2026-07-20',
    status: 'completado',
    priority: 'media',
    assignedTo: 'Téc. Fernando Ruiz',
    costEstimate: 220,
    clickupTaskId: 'cu_8691abx1',
    clickupStatus: 'COMPLETE',
    notes: 'Retrolavado de filtros de arena realizado. Cloro libre ajustado a 2.5 ppm y pH en 7.4.',
    isRecurring: true,
    recurringIntervalDays: 7,
    photos: [
      {
        id: 'p_3',
        type: 'antes',
        url: 'https://images.unsplash.com/photo-1576013551627-0cc20b96c2a7?w=600&auto=format&fit=crop&q=80',
        caption: 'Trampa de pelo de bomba 2 obstruida con hojas antes del mantenimiento.',
        timestamp: '2026-07-20 09:15',
        technicianName: 'Téc. Fernando Ruiz'
      },
      {
        id: 'p_4',
        type: 'despues',
        url: 'https://images.unsplash.com/photo-1572331165267-854da2b10ccc?w=600&auto=format&fit=crop&q=80',
        caption: 'Pre-filtro limpio e inspección de sellos hidráulicos sin fugas.',
        timestamp: '2026-07-20 10:00',
        technicianName: 'Téc. Fernando Ruiz'
      }
    ]
  },
  {
    id: 'tsk_003',
    title: 'Revisión mensual de Sistemas de Seguridad de Elevadores 1 y 2',
    categoryKey: 'seguridad_elevadores',
    categoryName: 'Sistemas de seguridad de elevadores',
    towerId: 'torre_200',
    towerName: 'Torre 200 - Residencial',
    frequency: 'Mensual',
    scheduledDate: '2026-07-25',
    status: 'en_proceso',
    priority: 'urgente',
    assignedTo: 'Mario Gómez (Otis Elevadores)',
    supplierName: 'Otis Elevadores S.A.',
    costEstimate: 850,
    clickupTaskId: 'cu_8691abx2',
    clickupStatus: 'IN PROGRESS',
    notes: 'Inspección técnica de cables de tracción, paracaídas y pesacargas.',
    isRecurring: true,
    recurringIntervalDays: 30,
    photos: [
      {
        id: 'p_5',
        type: 'antes',
        url: 'https://images.unsplash.com/photo-1528716321680-815a8cdb8cbe?w=600&auto=format&fit=crop&q=80',
        caption: 'Inspección de guayas de tracción y máquina en sala de máquinas superior.',
        timestamp: '2026-07-21 11:00',
        technicianName: 'Mario Gómez (Otis)'
      }
    ]
  },
  {
    id: 'tsk_004',
    title: 'Mantenimiento Preventivo de Cuarto Eléctrico y Termografía',
    categoryKey: 'mantenimiento_cuarto_electrico',
    categoryName: 'Mantenimiento de cuarto eléctrico',
    towerId: 'torre_300',
    towerName: 'Torre 300 - Ejecutivo & Comercial',
    frequency: 'Mensual',
    scheduledDate: '2026-07-28',
    status: 'pendiente',
    priority: 'alta',
    assignedTo: 'Ing. Roberto Silva',
    costEstimate: 400,
    clickupTaskId: 'cu_8691abx3',
    clickupStatus: 'TO DO',
    notes: 'Revisión programada con cámara termográfica Flir para detectar puntos calientes.',
    isRecurring: true,
    recurringIntervalDays: 30,
    photos: []
  },
  {
    id: 'tsk_005',
    title: 'Revisión y Limpieza de Pararrayos y Red de Pozo a Tierra',
    categoryKey: 'pararrayos',
    categoryName: 'Mantenimiento de Pararrayos',
    towerId: 'areas_comunes',
    towerName: 'Áreas Comunes, Casa Club & Azotea',
    frequency: 'Semestral',
    scheduledDate: '2026-08-05',
    status: 'pendiente',
    priority: 'media',
    assignedTo: 'ElectroProtección Panama',
    supplierName: 'ElectroProtección S.A.',
    costEstimate: 600,
    clickupTaskId: 'cu_8691abx4',
    clickupStatus: 'TO DO',
    notes: 'Medición de resistencia de puesta a tierra y verificación del contador de descargas atmosféricas.',
    isRecurring: true,
    recurringIntervalDays: 180,
    photos: []
  },
  {
    id: 'tsk_006',
    title: 'Prueba de Sistema de Detección de Humo y Alarmas contra Incendio',
    categoryKey: 'alarmas_incendio',
    categoryName: 'Sistemas de alarmas contra incendio',
    towerId: 'torre_100',
    towerName: 'Torre 100 - Residencial',
    frequency: 'Mensual',
    scheduledDate: '2026-07-15',
    status: 'completado',
    priority: 'alta',
    assignedTo: 'FireTech Panama',
    supplierName: 'FireTech Panama Inc.',
    costEstimate: 350,
    clickupTaskId: 'cu_8691abx5',
    clickupStatus: 'CLOSED',
    notes: 'Prueba en bucles 1 y 2. Todas las sirenas y luces estroboscópicas operativas.',
    isRecurring: true,
    recurringIntervalDays: 30,
    photos: [
      {
        id: 'p_6',
        type: 'antes',
        url: 'https://images.unsplash.com/photo-1599818818020-39d31fbe613d?w=600&auto=format&fit=crop&q=80',
        caption: 'Panel central de incendio Simplex en estado Normal antes de simulacro.',
        timestamp: '2026-07-15 14:00',
        technicianName: 'Téc. Carlos Ramos'
      }
    ]
  }
];

export const INITIAL_FAILURES: EquipmentFailure[] = [
  {
    id: 'fal_001',
    equipmentName: 'Bomba de Agua Potable #2 (15 HP)',
    categoryKey: 'bombas_agua_potable',
    categoryName: 'Bombas de agua potable',
    towerId: 'torre_100',
    towerName: 'Torre 100 - Residencial',
    locationDetails: 'Sótano -1 / Cuarto de Bombas Hidroneumáticas',
    failureDescription: 'Disparo recurrente de breaker por sobrecorriente en arranque de motor.',
    reportedBy: 'Seguridad Turno Noche',
    startTime: '2026-07-18 22:30',
    endTime: '2026-07-19 03:15',
    downtimeHours: 4.75,
    status: 'resuelta',
    priority: 'critica',
    assignedTechnician: 'Ing. Roberto Silva',
    rootCause: 'Fallo en contactor trifásico Schneider por desgaste de contactos.',
    preventivePlan: 'Reemplazo del contactor y adición de relevador térmico de sobrecarga digital con reporte Modbus.',
    alertSent: true,
    createdDate: '2026-07-18'
  },
  {
    id: 'fal_002',
    equipmentName: 'Barrera Vehicular de Salida (Brazo Eléctrico)',
    categoryKey: 'barreras_vehiculares',
    categoryName: 'Barreras vehiculares (brazos eléctricos)',
    towerId: 'torre_200',
    towerName: 'Torre 200 - Residencial',
    locationDetails: 'Garita de Entrada / Salida Principal',
    failureDescription: 'Brazo no desciende automáticamente tras paso de vehículo por falla en loop inductivo.',
    reportedBy: 'Agente de Garita',
    startTime: '2026-07-21 07:45',
    downtimeHours: 8.5,
    status: 'en_reparacion',
    priority: 'alta',
    assignedTechnician: 'Téc. Fernando Ruiz',
    rootCause: 'Corte de cable de detector de masa magnético en piso asfaltado por fricción.',
    preventivePlan: 'Re-encaminado y sellado epóxico de nuevo loop inductivo perimetral.',
    alertSent: true,
    createdDate: '2026-07-21'
  },
  {
    id: 'fal_003',
    equipmentName: 'Aire Acondicionado Central VRF - Salón de Eventos',
    categoryKey: 'aire_acondicionado',
    categoryName: 'Sistemas de aire acondicionado (mini-splits, etc.)',
    towerId: 'areas_comunes',
    towerName: 'Áreas Comunes, Casa Club & Azotea',
    locationDetails: 'Casa Club - Nivel Mezzanine',
    failureDescription: 'Código de error E4 en termostato principal: Baja presión de refrigerante R410A.',
    reportedBy: 'Administración Casa Club',
    startTime: '2026-07-20 15:00',
    downtimeHours: 24.0,
    status: 'abierta',
    priority: 'media',
    assignedTechnician: 'Climas & Frío S.A.',
    rootCause: 'Fuga microscópica en niple de cobre de condensadora 3.',
    preventivePlan: 'Presurización con nitrógeno seco, soldadura con plata al 15% y recarga de refrigerante.',
    alertSent: true,
    createdDate: '2026-07-20'
  },
  // Historical Failure Records for Past 12 Months
  {
    id: 'fal_hist_01',
    equipmentName: 'Ascensor Principal Torre 300 - Inversor Yaskawa',
    categoryKey: 'seguridad_elevadores',
    categoryName: 'Sistemas de seguridad de elevadores',
    towerId: 'torre_300',
    towerName: 'Torre 300 - Residencial',
    locationDetails: 'Sala de Máquinas Azotea',
    failureDescription: 'Sobrecalentamiento de variador de frecuencia por ventilador obstruido.',
    reportedBy: 'Otis Elevadores',
    startTime: '2026-06-12 10:00',
    endTime: '2026-06-12 14:00',
    downtimeHours: 4.0,
    status: 'resuelta',
    priority: 'critica',
    assignedTechnician: 'Mario Gómez',
    alertSent: true,
    createdDate: '2026-06-12'
  },
  {
    id: 'fal_hist_02',
    equipmentName: 'Planta Eléctrica Diésel 500 kVA',
    categoryKey: 'plantas_electricas',
    categoryName: 'Generadores y plantas eléctricas diésel',
    towerId: 'torre_100',
    towerName: 'Torre 100 - Residencial',
    locationDetails: 'Sótano -2',
    failureDescription: 'Filtro de combustible obstruido con sedimentos.',
    reportedBy: 'Téc. Fernando Ruiz',
    startTime: '2026-06-25 18:30',
    endTime: '2026-06-25 21:00',
    downtimeHours: 2.5,
    status: 'resuelta',
    priority: 'alta',
    assignedTechnician: 'Ing. Roberto Silva',
    alertSent: true,
    createdDate: '2026-06-25'
  },
  {
    id: 'fal_hist_03',
    equipmentName: 'Sistema de Extracción de Humo Sótano E2',
    categoryKey: 'electricidad',
    categoryName: 'Sistemas Eléctricos',
    towerId: 'torre_200',
    towerName: 'Torre 200 - Residencial',
    locationDetails: 'Sótano E2',
    failureDescription: 'Banda de transmisión de extractor partida por desgaste.',
    reportedBy: 'Seguridad',
    startTime: '2026-05-14 08:00',
    endTime: '2026-05-14 12:00',
    downtimeHours: 4.0,
    status: 'resuelta',
    priority: 'media',
    assignedTechnician: 'Téc. Fernando Ruiz',
    alertSent: false,
    createdDate: '2026-05-14'
  },
  {
    id: 'fal_hist_04',
    equipmentName: 'Bomba Jockey de Red Contra Incendio',
    categoryKey: 'alarmas_incendio',
    categoryName: 'Sistemas de alarmas contra incendio',
    towerId: 'torre_500',
    towerName: 'Torre 500 - Residencial',
    locationDetails: 'Cuarto de Bombas de Incendio',
    failureDescription: 'Pérdida de presión en sello mecánico.',
    reportedBy: 'FireTech',
    startTime: '2026-05-20 11:15',
    endTime: '2026-05-20 16:30',
    downtimeHours: 5.25,
    status: 'resuelta',
    priority: 'critica',
    assignedTechnician: 'Ing. Roberto Silva',
    alertSent: true,
    createdDate: '2026-05-20'
  },
  {
    id: 'fal_hist_05',
    equipmentName: 'Transformador Seco KVA 300',
    categoryKey: 'mantenimiento_cuarto_electrico',
    categoryName: 'Mantenimiento de cuarto eléctrico',
    towerId: 'torre_600',
    towerName: 'Torre 600 - Residencial',
    locationDetails: 'Cuarto Eléctrico Piso 1',
    failureDescription: 'Anomalía térmica detectada en termografía de bornes.',
    reportedBy: 'Ing. Roberto Silva',
    startTime: '2026-04-08 09:00',
    endTime: '2026-04-08 11:30',
    downtimeHours: 2.5,
    status: 'resuelta',
    priority: 'alta',
    assignedTechnician: 'Ing. Roberto Silva',
    alertSent: false,
    createdDate: '2026-04-08'
  },
  {
    id: 'fal_hist_06',
    equipmentName: 'Bomba Recirculadora de Calentadores Solares',
    categoryKey: 'bombas_filtrado_piscina',
    categoryName: 'Bombas de filtrado de piscinas',
    towerId: 'areas_comunes',
    towerName: 'Áreas Comunes, Casa Club & Azotea',
    locationDetails: 'Casa Club Azotea',
    failureDescription: 'Capacitor de arranque desvalorizado.',
    reportedBy: 'Mantenimiento Casa Club',
    startTime: '2026-03-18 14:00',
    endTime: '2026-03-18 16:00',
    downtimeHours: 2.0,
    status: 'resuelta',
    priority: 'baja',
    assignedTechnician: 'Téc. Fernando Ruiz',
    alertSent: false,
    createdDate: '2026-03-18'
  },
  {
    id: 'fal_hist_07',
    equipmentName: 'Control de Acceso Biométrico Entrada Garita',
    categoryKey: 'barreras_vehiculares',
    categoryName: 'Barreras vehiculares (brazos eléctricos)',
    towerId: 'torre_100',
    towerName: 'Torre 100 - Residencial',
    locationDetails: 'Garita Principal',
    failureDescription: 'Lector RFID bloqueado tras tormenta eléctrica.',
    reportedBy: 'Garita',
    startTime: '2026-02-10 19:30',
    endTime: '2026-02-10 22:00',
    downtimeHours: 2.5,
    status: 'resuelta',
    priority: 'alta',
    assignedTechnician: 'Seguridad Integral',
    alertSent: true,
    createdDate: '2026-02-10'
  },
  {
    id: 'fal_hist_08',
    equipmentName: 'Compresor VRF Salón de Gimnasio',
    categoryKey: 'aire_acondicionado',
    categoryName: 'Sistemas de aire acondicionado',
    towerId: 'areas_comunes',
    towerName: 'Áreas Comunes, Casa Club & Azotea',
    locationDetails: 'Gimnasio Nivel 2',
    failureDescription: 'Falla en tarjeta inverter por variación de voltaje.',
    reportedBy: 'Administración',
    startTime: '2026-01-22 08:30',
    endTime: '2026-01-23 12:00',
    downtimeHours: 27.5,
    status: 'resuelta',
    priority: 'critica',
    assignedTechnician: 'Climas & Frío S.A.',
    alertSent: true,
    createdDate: '2026-01-22'
  },
  {
    id: 'fal_hist_09',
    equipmentName: 'Elevador Servicio Torre 700 - Operador de Puerta',
    categoryKey: 'seguridad_elevadores',
    categoryName: 'Sistemas de seguridad de elevadores',
    towerId: 'torre_700',
    towerName: 'Torre 700 - Residencial',
    locationDetails: 'Cabina Elevador 2',
    failureDescription: 'Sensor de cortina infrarroja desalineado.',
    reportedBy: 'Residente',
    startTime: '2025-12-15 16:00',
    endTime: '2025-12-15 17:30',
    downtimeHours: 1.5,
    status: 'resuelta',
    priority: 'media',
    assignedTechnician: 'Otis Elevadores',
    alertSent: false,
    createdDate: '2025-12-15'
  },
  {
    id: 'fal_hist_10',
    equipmentName: 'Tablero de Control de Presurización de Escalas',
    categoryKey: 'alarmas_incendio',
    categoryName: 'Sistemas de alarmas contra incendio',
    towerId: 'torre_800',
    towerName: 'Torre 800 - Residencial',
    locationDetails: 'Escaleras de Emergencia Piso 12',
    failureDescription: 'Diferencial de presión fuera de rango durante prueba.',
    reportedBy: 'FireTech',
    startTime: '2025-11-05 11:00',
    endTime: '2025-11-05 14:00',
    downtimeHours: 3.0,
    status: 'resuelta',
    priority: 'alta',
    assignedTechnician: 'Ing. Roberto Silva',
    alertSent: true,
    createdDate: '2025-11-05'
  },
  {
    id: 'fal_hist_11',
    equipmentName: 'Bomba Submesible de Pozos de Aguas Servidas',
    categoryKey: 'bombas_agua_potable',
    categoryName: 'Bombas de agua potable',
    towerId: 'torre_400',
    towerName: 'Torre 400 - Residencial',
    locationDetails: 'Sótano E3 Sumidero',
    failureDescription: 'Flotador eléctrico trabado con residuos sólidos.',
    reportedBy: 'Limpieza',
    startTime: '2025-10-19 07:00',
    endTime: '2025-10-19 09:30',
    downtimeHours: 2.5,
    status: 'resuelta',
    priority: 'critica',
    assignedTechnician: 'Téc. Fernando Ruiz',
    alertSent: true,
    createdDate: '2025-10-19'
  },
  {
    id: 'fal_hist_12',
    equipmentName: 'Filtro de Sílice Piscina Adultos',
    categoryKey: 'bombas_filtrado_piscina',
    categoryName: 'Bombas de filtrado de piscinas',
    towerId: 'areas_comunes',
    towerName: 'Áreas Comunes, Casa Club & Azotea',
    locationDetails: 'Cuarto de Máquinas Piscina',
    failureDescription: 'Manómetro indicador de presión agrietado.',
    reportedBy: 'Guardavidas',
    startTime: '2025-09-12 15:00',
    endTime: '2025-09-12 16:00',
    downtimeHours: 1.0,
    status: 'resuelta',
    priority: 'baja',
    assignedTechnician: 'Téc. Fernando Ruiz',
    alertSent: false,
    createdDate: '2025-09-12'
  },
  {
    id: 'fal_hist_13',
    equipmentName: 'Luminaria de Emergencia Pasillo Central Torre 200',
    categoryKey: 'mantenimiento_cuarto_electrico',
    categoryName: 'Mantenimiento de cuarto eléctrico',
    towerId: 'torre_200',
    towerName: 'Torre 200 - Residencial',
    locationDetails: 'Piso 15 Pasillo',
    failureDescription: 'Batería interna agotada no retiene carga.',
    reportedBy: 'Conserjería',
    startTime: '2025-08-28 09:00',
    endTime: '2025-08-28 10:30',
    downtimeHours: 1.5,
    status: 'resuelta',
    priority: 'baja',
    assignedTechnician: 'Téc. Fernando Ruiz',
    alertSent: false,
    createdDate: '2025-08-28'
  }
];

export const INITIAL_SUPPLIER_VISITS: SupplierVisit[] = [
  {
    id: 'vis_001',
    supplierName: 'Mario Gómez',
    companyName: 'Otis Elevadores S.A.',
    contactEmail: 'mario.gomez@otis.com',
    contactPhone: '+507 6555-8899',
    serviceType: 'Mantenimiento Preventivo de Elevadores',
    categoryKey: 'cabinas_elevadores',
    towerId: 'torre_100',
    towerName: 'Torre 100 - Residencial',
    visitDate: '2026-07-24',
    visitTime: '09:00',
    durationHours: 4,
    status: 'programada',
    notes: 'Requiere acceso a pozo y sala de máquinas superior.',
    emailNotificationSent: true
  },
  {
    id: 'vis_002',
    supplierName: 'Ing. Javier Batista',
    companyName: 'Climas & Frío S.A.',
    contactEmail: 'jbatista@climasfrio.com',
    contactPhone: '+507 6444-2211',
    serviceType: 'Reparación Fuga VRF y Recarga de Gas',
    categoryKey: 'aire_acondicionado',
    towerId: 'areas_comunes',
    towerName: 'Áreas Comunes, Casa Club & Azotea',
    visitDate: '2026-07-22',
    visitTime: '13:30',
    durationHours: 3,
    status: 'programada',
    notes: 'Visita de urgencia para salón de eventos.',
    emailNotificationSent: true
  },
  {
    id: 'vis_003',
    supplierName: 'Ing. Héctor Solís',
    companyName: 'Generadores y Plantas Diésel S.A.',
    contactEmail: 'hsolis@genpower.com',
    contactPhone: '+507 6333-9900',
    serviceType: 'Cambio de Filtros y Aceite de Planta Eléctrica',
    categoryKey: 'plantas_electricas',
    towerId: 'torre_300',
    towerName: 'Torre 300 - Ejecutivo & Comercial',
    visitDate: '2026-07-29',
    visitTime: '08:00',
    durationHours: 5,
    status: 'programada',
    notes: 'Entrega de certificado de prueba bajo carga.',
    emailNotificationSent: false
  }
];

export const INITIAL_GANTT_ITEMS: GanttItem[] = [
  {
    id: 'gantt_1',
    title: 'Mantenimiento Semestral de Tableros Eléctricos y Transformadores',
    categoryKey: 'tableros_distribucion',
    towerId: 'torre_100',
    towerName: 'Torre 100 - Residencial',
    supplierName: 'Ingeniería Eléctrica Integral',
    startDate: '2026-07-01',
    endDate: '2026-07-15',
    progress: 100,
    status: 'completado',
    budget: 1800
  },
  {
    id: 'gantt_2',
    title: 'Overhaul y Ajuste de Cables de Elevadores Otis',
    categoryKey: 'seguridad_elevadores',
    towerId: 'torre_200',
    towerName: 'Torre 200 - Residencial',
    supplierName: 'Otis Elevadores S.A.',
    startDate: '2026-07-10',
    endDate: '2026-07-28',
    progress: 65,
    status: 'en_tiempo',
    budget: 3400
  },
  {
    id: 'gantt_3',
    title: 'Mantenimiento Preventivo de Azotea e Impermeabilización',
    categoryKey: 'mantenimiento_azotea',
    towerId: 'areas_comunes',
    towerName: 'Áreas Comunes, Casa Club & Azotea',
    supplierName: 'Impermeabilizaciones del Istmo',
    startDate: '2026-07-20',
    endDate: '2026-08-10',
    progress: 25,
    status: 'en_tiempo',
    budget: 4500
  },
  {
    id: 'gantt_4',
    title: 'Certificación Anual de Sistema Contra Incendio y Sprinklers',
    categoryKey: 'rociadores_sprinklers',
    towerId: 'torre_300',
    towerName: 'Torre 300 - Ejecutivo & Comercial',
    supplierName: 'FireTech Panama Inc.',
    startDate: '2026-08-01',
    endDate: '2026-08-18',
    progress: 0,
    status: 'en_tiempo',
    budget: 2200
  }
];

export const INITIAL_CLICKUP_CONFIG: ClickUpConfig = {
  apiToken: 'pk_101125071_FUFRWPBRRWI8WZ9N4J1CPAHJ10BL2DJE',
  workspaceId: 'ws_9012381',
  workspaceName: 'Condado Country Club - Mantenimiento',
  spaceId: 'sp_88123',
  spaceName: 'Torres y Equipos CCC',
  folderId: 'fld_9921',
  listId: 'lst_102938',
  listName: 'Plan Mensual de Mantenimiento',
  isConnected: true,
  autoSyncOnCreate: true,
  lastSyncTime: '2026-07-21 15:30'
};

export const INITIAL_SYSTEM_ALERTS: SystemAlert[] = [
  {
    id: 'alt_1',
    type: 'incidencia_critica',
    title: 'Falla Crítica de Bomba Potable #2',
    message: 'Se registró disparo de sobrecorriente en Torre 100. Equipo técnico atendiendo.',
    timestamp: '2026-07-18 22:32',
    read: false,
    towerId: 'torre_100',
    severity: 'alta'
  },
  {
    id: 'alt_2',
    type: 'visita_proveedor',
    title: 'Visita Programada de Climas & Frío S.A.',
    message: 'Técnico agendado para mañana 13:30 hrs en Casa Club.',
    timestamp: '2026-07-21 10:00',
    read: false,
    towerId: 'areas_comunes',
    severity: 'media'
  },
  {
    id: 'alt_3',
    type: 'clickup_sync',
    title: 'Sincronización ClickUp Exitosa',
    message: 'Se crearon y actualizaron 6 tareas en la lista "Plan Mensual de Mantenimiento".',
    timestamp: '2026-07-21 15:30',
    read: true,
    severity: 'info'
  }
];

export const INITIAL_METRICS: PerformanceMetrics = {
  mttrHours: 4.2, // Tiempo Medio de Reparación
  mtbfDays: 28.5, // Tiempo Medio Entre Fallas
  totalDowntimeHours: 37.25,
  complianceRate: 94.2, // % de Mantenimiento Preventivo Cumplido
  activeIncidentsCount: 2,
  totalMonthlyBudget: 12500,
  spentMonthlyBudget: 8970
};

export const INITIAL_AUDITS: import('../types').TowerAudit[] = [
  {
    id: 'aud_001',
    towerId: 'torre_100',
    towerName: 'Torre 100 - Residencial',
    auditorName: 'Carlos Mendoza',
    auditorRole: 'Administrador de Condominio',
    date: '2026-07-20',
    scoreAseo: 92,
    scoreMantenimiento: 88,
    scoreOverall: 90,
    status: 'completada',
    generalObservations: 'Excelente estado general en áreas residenciales y azotea. Se requiere atención menor en pintura de zócalos de nivel E2.',
    items: [
      {
        id: 'aud_item_1',
        zoneKey: 'estacionamientos',
        zoneName: 'Estacionamientos (E1, E2, E3)',
        category: 'aseo',
        title: 'Aseo general de losas, rampas y áreas de contenedores',
        description: 'Limpieza profunda de huellas de neumáticos, barrido de rampas y desinfección de depósitos.',
        status: 'conforme',
        notes: 'Pisos en E1 y E3 impeclables. E2 con leve manchas en rampa.'
      },
      {
        id: 'aud_item_2',
        zoneKey: 'estacionamientos',
        zoneName: 'Estacionamientos (E1, E2, E3)',
        category: 'mantenimiento',
        title: 'Luminarias, extractores de monóxido y bombas de achique',
        description: 'Verificación de iluminación led, funcionamiento de extractores e inspección de pozos de achique.',
        status: 'conforme',
        notes: '3 bombeos probados manualmente. Extractores operando bajo timer automatizado.'
      },
      {
        id: 'aud_item_3',
        zoneKey: 'pisos_residenciales',
        zoneName: 'Pisos Residenciales (Piso 4A al 23F - 120 Apts)',
        category: 'aseo',
        title: 'Limpieza de pasillos, ductos de basura y puertas de acceso',
        description: 'Mapeado de pisos, pulido de puertas de elevadores y limpieza de tolvas de ductos de basura.',
        status: 'conforme',
        notes: 'Recorrido completo en los 20 pisos residenciales (4A a 23F). Excelente aroma e higiene.'
      },
      {
        id: 'aud_item_4',
        zoneKey: 'pisos_residenciales',
        zoneName: 'Pisos Residenciales (Piso 4A al 23F - 120 Apts)',
        category: 'mantenimiento',
        title: 'Luces de emergencia, gabinetes de incendio y señalética',
        description: 'Prueba de baterías de lámparas de emergencia y presión en mangueras de gabinetes contra incendio.',
        status: 'observacion',
        notes: 'Lámpara de emergencia en piso 14B presenta baja autonomía. Reemplazar batería.'
      },
      {
        id: 'aud_item_5',
        zoneKey: 'piso_24_azotea',
        zoneName: 'Piso 24 - Azotea (Roof Deck)',
        category: 'aseo',
        title: 'Limpieza de canaletas, desfogues y ausencia de escombros',
        description: 'Inspección física de la azotea en busca de desprendimientos o acumulación de hojas/agua.',
        status: 'conforme',
        notes: 'Totalmente despejado y limpio. Desagües probados con agua.'
      },
      {
        id: 'aud_item_6',
        zoneKey: 'piso_24_azotea',
        zoneName: 'Piso 24 - Azotea (Roof Deck)',
        category: 'mantenimiento',
        title: 'Estado de manto impermeabilizante y tanques de reserva',
        description: 'Chequeo de fisuras en manto asfaltico/silicona y estanqueidad de tapas de tanques de agua.',
        status: 'conforme',
        notes: 'Manto impermeabilizante en óptimo estado sin abombamientos.'
      },
      {
        id: 'aud_item_7',
        zoneKey: 'piso_25_elevadores',
        zoneName: 'Piso 25 - Cuarto de Elevadores',
        category: 'aseo',
        title: 'Aseo y orden en sala de máquinas',
        description: 'Ausencia de polvo acumulado, basura o materiales inflamables en el área del cuarto técnico.',
        status: 'conforme',
        notes: 'Cuarto cerrado bajo llave y libre de polvo.'
      },
      {
        id: 'aud_item_8',
        zoneKey: 'piso_25_elevadores',
        zoneName: 'Piso 25 - Cuarto de Elevadores',
        category: 'mantenimiento',
        title: 'Climatización, iluminación de emergencia y nivel de aceite',
        description: 'Revisión de aire acondicionado dedicado de máquinas de elevadores y detección de fugas hidráulicas.',
        status: 'conforme',
        notes: 'Temperatura ambiente 21°C constante. Motores de tracción sin fugas.'
      }
    ]
  },
  {
    id: 'aud_002',
    towerId: 'torre_200',
    towerName: 'Torre 200 - Residencial',
    auditorName: 'Ing. Roberto Silva',
    auditorRole: 'Técnico de Infraestructura',
    date: '2026-07-19',
    scoreAseo: 85,
    scoreMantenimiento: 78,
    scoreOverall: 81.5,
    status: 'completada',
    generalObservations: 'Se detectó foco de baja iluminación en E3 y necesidad de retoque de pintura en puerta de piso 25.',
    items: [
      {
        id: 'aud_item_201',
        zoneKey: 'estacionamientos',
        zoneName: 'Estacionamientos (E1, E2, E3)',
        category: 'aseo',
        title: 'Aseo general de losas, rampas y áreas de contenedores',
        description: 'Barrido y baldeado de rampas de E1 a E3.',
        status: 'conforme',
        notes: 'Limpieza correcta en zonas transitadas.'
      },
      {
        id: 'aud_item_202',
        zoneKey: 'estacionamientos',
        zoneName: 'Estacionamientos (E1, E2, E3)',
        category: 'mantenimiento',
        title: 'Luminarias, extractores de monóxido y bombas de achique',
        description: 'Prueba de luminarias y sensores.',
        status: 'no_conforme',
        notes: '2 tubos led quemados en pasillo de estacionamiento E3.'
      },
      {
        id: 'aud_item_203',
        zoneKey: 'pisos_residenciales',
        zoneName: 'Pisos Residenciales (Piso 4A al 23F - 120 Apts)',
        category: 'aseo',
        title: 'Limpieza de pasillos, ductos de basura y puertas de acceso',
        description: 'Recorrido de pisos 4A a 23F.',
        status: 'conforme',
        notes: 'Ductos de basura limpios y desinfectados.'
      },
      {
        id: 'aud_item_204',
        zoneKey: 'piso_25_elevadores',
        zoneName: 'Piso 25 - Cuarto de Elevadores',
        category: 'mantenimiento',
        title: 'Climatización y ventilación de máquinas de tracción',
        description: 'Inspección de cuarto técnico.',
        status: 'observacion',
        notes: 'Termostato de AC requiere ajuste de calibración.'
      }
    ]
  }
];

