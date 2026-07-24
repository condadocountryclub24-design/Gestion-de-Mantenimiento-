import { EquipmentItem } from '../types';

export const INITIAL_EQUIPMENT: EquipmentItem[] = [
  {
    id: 'eq_elev_t100_01',
    name: 'Elevador Principal 01',
    code: 'EQ-ELE-T100-01',
    categoryKey: 'elevadores',
    categoryName: 'Elevadores y Escaleras',
    towerId: 'torre_100',
    towerName: 'Torre 100 - Residencial',
    brand: 'Otis',
    model: 'Gen2-Regen Premium 1050kg',
    serialNumber: 'OTIS-PAN-2021-9982',
    maintenanceCompany: 'Otis Elevator Company Panamá',
    maintenanceContactPhone: '+507 300-8800',
    maintenanceContactEmail: 'soporte.panama@otis.com',
    photoUrl: 'https://images.unsplash.com/photo-1541888946425-d0fbb186a5b3?w=800&auto=format&fit=crop&q=80',
    installationDate: '2021-03-15',
    warrantyExpiration: '2026-03-15',
    status: 'operativo',
    locationDetails: 'Torre 100 — Cuarto de Máquinas (Piso 25) / Cabina Núcleo Central',
    technicalSpecs: [
      { label: 'Capacidad Nominal', value: '1,050 kg (14 Personas)' },
      { label: 'Velocidad Máxima', value: '2.5 m/s' },
      { label: 'Voltaje de Operación', value: '480V Triphasic 60Hz' },
      { label: 'Variador de Frecuencia', value: 'ReGen Drive Reversible Green' }
    ],
    notes: [
      {
        id: 'n1',
        date: '2026-06-15',
        author: 'Ing. Fernando Ruiz (Otis)',
        text: 'Inspección semestral de guayas y calibración de frenos de emergencia. Se aprobó certificación de seguridad.',
        type: 'mantenimiento'
      }
    ]
  },
  {
    id: 'eq_elev_t200_01',
    name: 'Elevador Servicio / Carga 02',
    code: 'EQ-ELE-T200-02',
    categoryKey: 'elevadores',
    categoryName: 'Elevadores y Escaleras',
    towerId: 'torre_200',
    towerName: 'Torre 200 - Residencial',
    brand: 'KONE',
    model: 'MonoSpace 500 High-Traffic',
    serialNumber: 'KONE-PTY-2022-4410',
    maintenanceCompany: 'Elevadores KONE S.A.',
    maintenanceContactPhone: '+507 269-1234',
    maintenanceContactEmail: 'servicio@kone.com.pa',
    photoUrl: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=800&auto=format&fit=crop&q=80',
    installationDate: '2022-01-10',
    warrantyExpiration: '2027-01-10',
    status: 'operativo',
    locationDetails: 'Torre 200 — Núcleo Posterior de Servicio (E1 a Piso 25)',
    technicalSpecs: [
      { label: 'Capacidad Nominal', value: '1,250 kg (Camillero / Mudanzas)' },
      { label: 'Velocidad', value: '2.0 m/s' },
      { label: 'Motor', value: 'KONE EcoDisc Flangeless' }
    ],
    notes: [
      {
        id: 'n2',
        date: '2026-05-20',
        author: 'Técnico KONE',
        text: 'Reemplazo preventivo de zapatas de cabina y lubricación de rieles principales.',
        type: 'pieza_cambiada'
      }
    ]
  },
  {
    id: 'eq_bomb_t100_01',
    name: 'Sistema de Bombas Hidroneumáticas Principal',
    code: 'EQ-BOM-T100-01',
    categoryKey: 'bombas',
    categoryName: 'Bombas y Piscinas',
    towerId: 'torre_100',
    towerName: 'Torre 100 - Residencial',
    brand: 'Grundfos',
    model: 'Hydro MPC-E 3 CR 15-3 VFD',
    serialNumber: 'GF-MPC-883921-PAN',
    maintenanceCompany: 'Bombas y Equipos Industriales S.A.',
    maintenanceContactPhone: '+507 236-9000',
    maintenanceContactEmail: 'soporte@bombasyequipos.com',
    photoUrl: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=800&auto=format&fit=crop&q=80',
    installationDate: '2020-08-20',
    warrantyExpiration: '2023-08-20',
    status: 'operativo',
    locationDetails: 'Torre 100 — Cuarto de Bombas de Agua Potable (Estacionamiento E1)',
    technicalSpecs: [
      { label: 'Caudal Máximo', value: '45 m³/h' },
      { label: 'Presión de Suministro', value: '85 PSI Constantes' },
      { label: 'Controlador VFD', value: 'CU 352 MPC Multipump System' }
    ],
    notes: [
      {
        id: 'n3',
        date: '2026-07-01',
        author: 'Pedro Sánchez',
        text: 'Cambio de sellos mecánicos en la bomba B-2. Pruebas de presión a 90 PSI exitosas.',
        type: 'reparacion'
      }
    ]
  },
  {
    id: 'eq_gen_t100_01',
    name: 'Planta Eléctrica de Emergencia 500 kVA',
    code: 'EQ-GEN-T100-01',
    categoryKey: 'electricidad',
    categoryName: 'Electricidad y Generadores',
    towerId: 'torre_100',
    towerName: 'Torre 100 - Residencial',
    brand: 'Cummins',
    model: 'C500D5e Diesel Soundproof Silent Enclosure',
    serialNumber: 'CUM-500KVA-77412',
    maintenanceCompany: 'Electromecánica Central S.A. / Cummins Panamá',
    maintenanceContactPhone: '+507 301-4500',
    maintenanceContactEmail: 'mantenimiento@electromecanica.com.pa',
    photoUrl: 'https://images.unsplash.com/photo-1617788138017-80ad40651399?w=800&auto=format&fit=crop&q=80',
    installationDate: '2019-11-05',
    warrantyExpiration: '2022-11-05',
    status: 'en_mantenimiento',
    locationDetails: 'Sótano E3 — Cuarto del Generador de Respaldo General',
    technicalSpecs: [
      { label: 'Potencia Standby', value: '500 kVA / 400 kW' },
      { label: 'Motor', value: 'Cummins QSX15-G8 Diesel 6 Cilindros' },
      { label: 'Capacidad Tanque', value: '800 Litros Diesel' },
      { label: 'Transferencia Automática', value: 'ATS ASCO Series 300 800A' }
    ],
    notes: [
      {
        id: 'n4',
        date: '2026-07-18',
        author: 'Ing. Roberto Gómez',
        text: 'En proceso de cambio de aceite multigrado 15W40, filtros de combustible separadores de agua y prueba de transferencia en carga simulada.',
        type: 'mantenimiento'
      }
    ]
  },
  {
    id: 'eq_pisc_ac_01',
    name: 'Sistema de Filtración y Cloración Piscina Adultos',
    code: 'EQ-PISC-AC-01',
    categoryKey: 'bombas',
    categoryName: 'Bombas y Piscinas',
    towerId: 'areas_comunes',
    towerName: 'Áreas Comunes & Casa Club',
    brand: 'Hayward',
    model: 'ProGrid DE6020 + Bomba TriStar 3.0 HP VSP',
    serialNumber: 'HAY-POOL-33291',
    maintenanceCompany: 'Piscinas & Acuáticos Panamá',
    maintenanceContactPhone: '+507 223-4567',
    maintenanceContactEmail: 'servicio@piscinaspanama.com',
    photoUrl: 'https://images.unsplash.com/photo-1576013551627-0cc20b96c2a7?w=800&auto=format&fit=crop&q=80',
    installationDate: '2021-06-12',
    warrantyExpiration: '2024-06-12',
    status: 'operativo',
    locationDetails: 'Cuarto de Equipos Piscina Casa Club (Bajo Terraza Principal)',
    technicalSpecs: [
      { label: 'Área de Filtración', value: '60 sq. ft. Diatomaceous Earth' },
      { label: 'Caudal Recirculación', value: '120 GPM' },
      { label: 'Dosificador Automatizado', value: 'Hayward Sense & Dispense pH/ORP' }
    ],
    notes: [
      {
        id: 'n5',
        date: '2026-07-10',
        author: 'Técnico de Piscinas',
        text: 'Lavado a contracorriente (backwash), recarga de tierra diatomea y calibración de sonda de cloro libre.',
        type: 'mantenimiento'
      }
    ]
  },
  {
    id: 'eq_incen_t300_01',
    name: 'Panel Central de Incendio y Extinción',
    code: 'EQ-INC-T300-01',
    categoryKey: 'incendio',
    categoryName: 'Sistemas Contra Incendio',
    towerId: 'torre_300',
    towerName: 'Torre 300 - Residencial',
    brand: 'Simplex / Johnson Controls',
    model: '4100ES Addressable Fire Alarm Control Panel',
    serialNumber: 'JCI-SMP-99120',
    maintenanceCompany: 'Protección Contra Incendios PTY S.A.',
    maintenanceContactPhone: '+507 263-8822',
    maintenanceContactEmail: 'incendios@pci.com.pa',
    photoUrl: 'https://images.unsplash.com/photo-1581092335397-9583fe92d232?w=800&auto=format&fit=crop&q=80',
    installationDate: '2021-09-01',
    warrantyExpiration: '2026-09-01',
    status: 'con_falla',
    locationDetails: 'Torre 300 — Lobby Principal (Oficina de Conserjería)',
    technicalSpecs: [
      { label: 'Lazas Direccionables', value: '2 Lazos IDNet (Hasta 500 Dispositivos)' },
      { label: 'Baterías de Respaldo', value: '2x 12V 33Ah Gel Deep Cycle' },
      { label: 'Integración BMS', value: 'Módulo BACnet / IP Interface' }
    ],
    notes: [
      {
        id: 'n6',
        date: '2026-07-20',
        author: 'Técnico Residente',
        text: 'Alerta de falla en Lazo 2 (Piso 14). Se sospecha sensor de humo en pasillo húmedo con cortocircuito.',
        type: 'reparacion'
      }
    ]
  },
  {
    id: 'eq_port_e1_01',
    name: 'Portón Eléctrico Acceso Vehicular Residentes',
    code: 'EQ-ACC-E1-01',
    categoryKey: 'seguridad',
    categoryName: 'Seguridad y Accesos',
    towerId: 'areas_comunes',
    towerName: 'Áreas Comunes & Casa Club',
    brand: 'BFT',
    model: 'Icaro Velox Smart AC A2000 Fast Gate Operator',
    serialNumber: 'BFT-VEL-2023-112',
    maintenanceCompany: 'Automatizaciones & Portones PTY',
    maintenanceContactPhone: '+507 392-5500',
    maintenanceContactEmail: 'info@automatizacionespty.com',
    photoUrl: 'https://images.unsplash.com/photo-1558002038-1055907df827?w=800&auto=format&fit=crop&q=80',
    installationDate: '2023-02-18',
    warrantyExpiration: '2025-02-18',
    status: 'operativo',
    locationDetails: 'Garita de Entrada Principal — Garita Estacionamientos E1',
    technicalSpecs: [
      { label: 'Velocidad de Apertura', value: '9 segundos (25m/min)' },
      { label: 'Peso Máximo Hoja', value: '2,000 kg' },
      { label: 'Lector de Etiquetas', value: 'Lector RFID Tag ZK-Teco Long Range 10m' }
    ],
    notes: [
      {
        id: 'n7',
        date: '2026-06-30',
        author: 'Soporte BFT',
        text: 'Ajuste de fotocélulas infrarrojas antiaplastamiento y reprogramación de tarjetas RFID.',
        type: 'mantenimiento'
      }
    ]
  }
];
