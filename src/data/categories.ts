import { SystemCategory } from '../types';

export const EQUIPMENT_CATEGORIES: SystemCategory[] = [
  // Climatización y Ventilación
  {
    key: 'aire_acondicionado',
    name: 'Sistemas de aire acondicionado (mini-splits, etc.)',
    group: 'Climatización y Ventilación',
    defaultFrequency: 'Mensual',
    iconName: 'Wind',
    description: 'Limpieza de filtros, verificación de presiones de gas refrigerante, drenajes de condensado y motores de evaporadoras.'
  },
  {
    key: 'ventilacion',
    name: 'Revisión de los sistemas de ventilación (extracción e inyección)',
    group: 'Climatización y Ventilación',
    defaultFrequency: 'Mensual',
    iconName: 'Fan',
    description: 'Mantenimiento de inyectores/extractores de sótano, balanceo de turbinas y tensión de correas.'
  },

  // Accesos y Puertas
  {
    key: 'puertas_automaticas',
    name: 'Puertas automáticas',
    group: 'Accesos y Seguridad Perimetral',
    defaultFrequency: 'Mensual',
    iconName: 'DoorClosed',
    description: 'Calibración de fotocélulas, sensores infrarrojos, rieles de deslizamiento y bandas de tracción.'
  },
  {
    key: 'barreras_vehiculares',
    name: 'Barreras vehiculares (brazos eléctricos)',
    group: 'Accesos y Seguridad Perimetral',
    defaultFrequency: 'Mensual',
    iconName: 'ShieldAlert',
    description: 'Ajuste de resortes de compensación, sensores inductivos de masa, motores electromecánicos y fotoceldas.'
  },
  {
    key: 'acceso_peatonal',
    name: 'Sistemas de acceso peatonal (torniquetes, puertas de vidrio)',
    group: 'Accesos y Seguridad Perimetral',
    defaultFrequency: 'Mensual',
    iconName: 'Users',
    description: 'Revisión de electroimanes, brazos colapsables de torniquete, tarjetas lógicas de acceso y sensores térmicos.'
  },

  // CCTV y Seguridad Electrónica
  {
    key: 'camaras_cctv',
    name: 'Cámaras de seguridad (CCTV)',
    group: 'CCTV y Vigilancia',
    defaultFrequency: 'Mensual',
    iconName: 'Camera',
    description: 'Limpieza de domos/lentes, alineación de ángulo, prueba de visión nocturna IR y cables de señal.'
  },
  {
    key: 'grabadores_dvr_nvr',
    name: 'Grabadores de video (DVR/NVR)',
    group: 'CCTV y Vigilancia',
    defaultFrequency: 'Mensual',
    iconName: 'HardDrive',
    description: 'Comprobación de discos duros en RAID, retención de días de grabación, firmware y sincronización de hora NTP.'
  },
  {
    key: 'monitores_vigilancia',
    name: 'Monitores de vigilancia',
    group: 'CCTV y Vigilancia',
    defaultFrequency: 'Trimestral',
    iconName: 'Monitor',
    description: 'Ajuste de matriz de visualización en cuarto de monitoreo, conexiones HDMI y resolución de paneles.'
  },
  {
    key: 'sensores_movimiento',
    name: 'Sensores de movimiento',
    group: 'CCTV y Vigilancia',
    defaultFrequency: 'Trimestral',
    iconName: 'Activity',
    description: 'Prueba de tamper anti-sabotaje, sensibilidad PIR y cobertura de zonas perimetrales.'
  },
  {
    key: 'intercom',
    name: 'Intercom y citofonía',
    group: 'CCTV y Vigilancia',
    defaultFrequency: 'Trimestral',
    iconName: 'PhoneCall',
    description: 'Calidad de audio bidireccional, teclado de marcación rápida desde conserjería a apartamentos y video intercom.'
  },
  {
    key: 'control_acceso_biometrico',
    name: 'Sistemas de control de acceso (biométricos, tarjetas, códigos)',
    group: 'CCTV y Vigilancia',
    defaultFrequency: 'Mensual',
    iconName: 'KeyRound',
    description: 'Calibración de lectores ópticos/faciales, enrolamiento de usuarios y verificación de cerraduras magnéticas.'
  },

  // Sistemas Contra Incendio
  {
    key: 'alarmas_incendio',
    name: 'Sistemas de alarmas contra incendio',
    group: 'Protección Contra Incendios',
    defaultFrequency: 'Mensual',
    iconName: 'Bell',
    description: 'Pruebas de estrobos, sirenas auditoras, estaciones manuales de jalado y módulo central.'
  },
  {
    key: 'detectores_humo_calor',
    name: 'Detectores de humo y calor',
    group: 'Protección Contra Incendios',
    defaultFrequency: 'Trimestral',
    iconName: 'Flame',
    description: 'Limpieza con aire comprimido, prueba con aerosol de ensayo de humo y calibración de sensibilidad.'
  },
  {
    key: 'rociadores_sprinklers',
    name: 'Rociadores automáticos (sprinklers)',
    group: 'Protección Contra Incendios',
    defaultFrequency: 'Semestral',
    iconName: 'Droplet',
    description: 'Inspección de bulbos de cuarzo, corrosión en red de tuberías de acero y válvulas de prueba de alarma.'
  },
  {
    key: 'tableros_control_incendio',
    name: 'Tableros de control de alarmas contra incendio',
    group: 'Protección Contra Incendios',
    defaultFrequency: 'Mensual',
    iconName: 'Cpu',
    description: 'Verificación de fuentes de respaldo, baterías alcalinas de gel, supervisión de bucles y tarjeta de zona.'
  },
  {
    key: 'bombas_presion_incendio',
    name: 'Bombas de presión para mangueras contra incendios',
    group: 'Protección Contra Incendios',
    defaultFrequency: 'Mensual',
    iconName: 'Gauge',
    description: 'Prueba de arranque de bomba Jockey y bomba principal diésel/eléctrica, presión PSI constante en gabinete.'
  },

  // Bombas e Hidráulica
  {
    key: 'bombas_agua_potable',
    name: 'Bombas de agua potable',
    group: 'Bombas e Hidráulica',
    defaultFrequency: 'Mensual',
    iconName: 'Droplets',
    description: 'Verificación de presostatos, variadores de frecuencia VFD, empaquetaduras y tanque hidroneumático.'
  },
  {
    key: 'bombas_aguas_residuales',
    name: 'Bombas de aguas residuales (sumergibles)',
    group: 'Bombas e Hidráulica',
    defaultFrequency: 'Mensual',
    iconName: 'Waves',
    description: 'Limpieza de triturador, flotadores de nivel alto/bajo, sellos mecánicos y pozos eyectores.'
  },
  {
    key: 'bombas_agua_pluvial',
    name: 'Bombas de agua pluvial',
    group: 'Bombas e Hidráulica',
    defaultFrequency: 'Mensual',
    iconName: 'CloudRain',
    description: 'Prueba de bombas de achique en sótanos, rejillas de aspiración y válvula de retención antes de lluvias.'
  },
  {
    key: 'bombas_piscina',
    name: 'Bombas de piscina',
    group: 'Bombas e Hidráulica',
    defaultFrequency: 'Semanal',
    iconName: 'Waves',
    description: 'Inspección de prefiltro de trampas de pelo, amperaje de motor y empaquetadura de bomba.'
  },
  {
    key: 'bombas_filtrado_piscina',
    name: 'Bombas de filtrado y tratamiento de piscinas',
    group: 'Bombas e Hidráulica',
    defaultFrequency: 'Semanal',
    iconName: 'Filter',
    description: 'Retrolavado de filtros de arena, dosificación de cloro/ácido, celda de salinidad y cloradores automáticos.'
  },

  // Elevadores
  {
    key: 'cabinas_elevadores',
    name: 'Cabinas de elevadores',
    group: 'Elevadores y Transporte Vertical',
    defaultFrequency: 'Mensual',
    iconName: 'ArrowUpDown',
    description: 'Iluminación LED de emergencia, operador de puertas, patines de nivelación y acabados interiores de cabina.'
  },
  {
    key: 'control_botoneras_elevadores',
    name: 'Sistemas de control y botoneras de elevadores',
    group: 'Elevadores y Transporte Vertical',
    defaultFrequency: 'Mensual',
    iconName: 'Sliders',
    description: 'Ajuste de botones braille, display de piso, codificadores ópticos y tarjetas microprocesadoras.'
  },
  {
    key: 'seguridad_elevadores',
    name: 'Sistemas de seguridad de elevadores',
    group: 'Elevadores y Transporte Vertical',
    defaultFrequency: 'Mensual',
    iconName: 'ShieldCheck',
    description: 'Prueba de regulador de velocidad, pesacargas, paracaídas de acuñamiento y freno electromagnético de máquina trractora.'
  },

  // Electricidad, Generadores y Energía
  {
    key: 'plantas_electricas',
    name: 'Plantas eléctricas (Generador diésel)',
    group: 'Electricidad y Generadores',
    defaultFrequency: 'Mensual',
    iconName: 'Zap',
    description: 'Nivel de diésel, refrigerante, aceite de motor, pruebas con y sin carga de interruptor de transferencia (ATS).'
  },
  {
    key: 'encendido_planta_semanal',
    name: 'ENCENDIDO DE PLANTA SEMANAL',
    group: 'Electricidad y Generadores',
    defaultFrequency: 'Semanal',
    iconName: 'Timer',
    description: 'Prueba automática de arranque en vacío por 15 minutos, verificación de voltaje de batería y parámetros diésel.'
  },
  {
    key: 'tableros_distribucion',
    name: 'Tableros de distribución de energía',
    group: 'Electricidad y Generadores',
    defaultFrequency: 'Semestral',
    iconName: 'Server',
    description: 'Termografía infrarroja para detectar puntos calientes, apriete de bornes y equilibrio de fases.'
  },
  {
    key: 'baterias_respaldo_ups',
    name: 'Baterías y sistemas de respaldo (UPS)',
    group: 'Electricidad y Generadores',
    defaultFrequency: 'Trimestral',
    iconName: 'BatteryCharging',
    description: 'Medición de impedancia/voltaje por celda, bancos de baterías de gel para CCTV, accesos y elevadores.'
  },
  {
    key: 'lamparas_areas_comunes',
    name: 'Lámparas de áreas comunes y pasillos',
    group: 'Electricidad y Generadores',
    defaultFrequency: 'Semanal',
    iconName: 'Lightbulb',
    description: 'Reemplazo de luminarias LED defectuosas, fotoceldas de encendido nocturno e iluminación de emergencia en escaleras.'
  },
  {
    key: 'tableros_electricos_principales',
    name: 'Tableros eléctricos principales y secundarios',
    group: 'Electricidad y Generadores',
    defaultFrequency: 'Semestral',
    iconName: 'Box',
    description: 'Limpieza dieléctrica, verificación de breakers principales, puesta a tierra y barras de cobre.'
  },
  {
    key: 'transformadores',
    name: 'Transformadores de potencia',
    group: 'Electricidad y Generadores',
    defaultFrequency: 'Anual',
    iconName: 'ZapOff',
    description: 'Análisis físico-químico de aceite aislante, inspección de boquillas y medición de resistencia de aislamiento.'
  },
  {
    key: 'mantenimiento_cuarto_electrico',
    name: 'Mantenimiento de cuarto eléctrico',
    group: 'Electricidad y Generadores',
    defaultFrequency: 'Mensual',
    iconName: 'Building',
    description: 'Limpieza profunda de polvo, control de humedad, extractores de aire y señalización de alto voltaje.'
  },
  {
    key: 'energia_solar',
    name: 'Sistemas de energía solar fotovoltaica',
    group: 'Electricidad y Generadores',
    defaultFrequency: 'Trimestral',
    iconName: 'Sun',
    description: 'Limpieza de módulos solares, inspección de inversores de red, conectores MC4 y generación de kWh.'
  },

  // Riego y Paisajismo
  {
    key: 'aspersores_riego',
    name: 'Aspersores de riego de jardines',
    group: 'Sistemas de Riego y Exteriores',
    defaultFrequency: 'Mensual',
    iconName: 'Sparkles',
    description: 'Limpieza de boquillas tupidas, desalineación de radio de aspersión y fugas en tuberías subterráneas.'
  },
  {
    key: 'control_riego_temporizadores',
    name: 'Sistemas de control automático de riego (temporizadores)',
    group: 'Sistemas de Riego y Exteriores',
    defaultFrequency: 'Mensual',
    iconName: 'Clock',
    description: 'Programación de ciclos de riego nocturno/matutino, sensor de lluvia y electroválvulas de solenoide.'
  },

  // Infraestructura, Azotea y Servicios
  {
    key: 'gas_sistema',
    name: 'GAS (Sistemas de gas LP / natural)',
    group: 'Infraestructura y Gas',
    defaultFrequency: 'Mensual',
    iconName: 'Flame',
    description: 'Prueba de hermeticidad con manómetro, detectores de fuga de gas combustible, reguladores de primera etapa y tanques.'
  },
  {
    key: 'pararrayos',
    name: 'Mantenimiento de Pararrayos',
    group: 'Infraestructura y Gas',
    defaultFrequency: 'Semestral',
    iconName: 'CloudLightning',
    description: 'Medición de pozo a tierra (Ohmios < 5Ω), contador de descargas y varilla captadora ionizante en punta.'
  },
  {
    key: 'mantenimiento_azotea',
    name: 'Mantenimiento de azotea e impermeabilización',
    group: 'Infraestructura y Gas',
    defaultFrequency: 'Semestral',
    iconName: 'Home',
    description: 'Inspección de bajantes pluviales, estado de manto asfáltico/membrana de azotea, sellado de grietas y limpieza.'
  },
  {
    key: 'equipos_gimnasio',
    name: 'Equipos de gimnasio',
    group: 'Especiales y Amenidades',
    defaultFrequency: 'Mensual',
    iconName: 'Dumbbell',
    description: 'Lubricación de guayas de multifuerzas, calibración de bandas de caminadoras, pedales de elípticas y tapicería.'
  }
];
