import React, { useState, useEffect, useCallback } from 'react';
import {
  HardDrive,
  FileText,
  FileSpreadsheet,
  Folder,
  FolderPlus,
  Upload,
  Download,
  Search,
  RefreshCw,
  ExternalLink,
  Lock,
  Inbox,
  CheckCircle,
  AlertTriangle,
  ArrowLeft,
  Calendar,
  Layers,
  ChevronRight,
  Database,
  Trash2,
  AlertOctagon,
  Eye,
  Settings,
  HelpCircle
} from 'lucide-react';
import {
  googleSignIn,
  logout,
  initAuth,
  getAccessToken
} from '../utils/googleAuth';
import { User } from 'firebase/auth';
import { EquipmentFailure, Tower, MaintenanceTask } from '../types';

interface GoogleWorkspaceViewProps {
  tasks: MaintenanceTask[];
  failures: EquipmentFailure[];
  towers: Tower[];
  onImportFailures: (newFailures: EquipmentFailure[]) => void;
}

interface DriveFile {
  id: string;
  name: string;
  mimeType: string;
  size?: string;
  createdTime?: string;
  webViewLink?: string;
}

interface FormQuestion {
  questionId: string;
  title: string;
  type: string;
}

interface FormDetails {
  formId: string;
  info: {
    title: string;
    documentTitle: string;
    description?: string;
  };
  items?: {
    itemId: string;
    title: string;
    questionItem?: {
      question: {
        questionId: string;
        required?: boolean;
        choiceQuestion?: {
          type: string;
          options: { value: string }[];
        };
      };
    };
  }[];
}

interface FormResponse {
  responseId: string;
  createTime: string;
  lastSubmittedTime: string;
  answers: {
    [questionId: string]: {
      questionId: string;
      textAnswers: {
        answers: { value: string }[];
      };
    };
  };
}

export const GoogleWorkspaceView: React.FC<GoogleWorkspaceViewProps> = ({
  tasks,
  failures,
  towers,
  onImportFailures
}) => {
  // Auth State
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);

  // Active sub-tab: 'drive', 'forms' or 'formats'
  const [subTab, setSubTab] = useState<'drive' | 'forms' | 'formats'>('drive');

  // Google Drive states
  const [files, setFiles] = useState<DriveFile[]>([]);
  const [isLoadingFiles, setIsLoadingFiles] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentFolderId, setCurrentFolderId] = useState<string>('root');
  const [folderStack, setFolderStack] = useState<{ id: string; name: string }[]>([]);
  const [isCreatingFolder, setIsCreatingFolder] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [exportMessage, setExportMessage] = useState<string | null>(null);
  const [isBackingUp, setIsBackingUp] = useState(false);

  // Google Forms states
  const [formsList, setFormsList] = useState<DriveFile[]>([]);
  const [isLoadingForms, setIsLoadingForms] = useState(false);
  const [selectedFormId, setSelectedFormId] = useState<string>('');
  const [manualFormId, setManualFormId] = useState<string>('');
  const [formDetails, setFormDetails] = useState<FormDetails | null>(null);
  const [formResponses, setFormResponses] = useState<FormResponse[]>([]);
  const [isLoadingFormDetails, setIsLoadingFormDetails] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Spreadsheet / CSV response states
  const [sheetsList, setSheetsList] = useState<DriveFile[]>([]);
  const [isLoadingSheets, setIsLoadingSheets] = useState(false);
  const [selectedSheetId, setSelectedSheetId] = useState<string>('');
  const [isLoadingSheetDetails, setIsLoadingSheetDetails] = useState(false);
  const [sheetImportError, setSheetImportError] = useState<string | null>(null);
  const [sheetImportSuccess, setSheetImportSuccess] = useState<string | null>(null);
  const [sheetImportPreview, setSheetImportPreview] = useState<Partial<EquipmentFailure>[]>([]);

  // Mapping state: mapping Form Question IDs to EquipmentFailure properties
  const [mapping, setMapping] = useState<{
    equipmentNameQuestion: string;
    descriptionQuestion: string;
    priorityQuestion: string;
    towerQuestion: string;
    locationDetailsQuestion: string;
  }>({
    equipmentNameQuestion: '',
    descriptionQuestion: '',
    priorityQuestion: '',
    towerQuestion: '',
    locationDetailsQuestion: ''
  });

  const [importPreview, setImportPreview] = useState<Partial<EquipmentFailure>[]>([]);
  const [isImporting, setIsImporting] = useState(false);
  const [importSuccessMessage, setImportSuccessMessage] = useState<string | null>(null);

  // Weekly & Monthly Formats States
  const [weeklyWeek, setWeeklyWeek] = useState<number>(29);
  const [weeklyYear, setWeeklyYear] = useState<number>(2026);
  const [weeklyElevators, setWeeklyElevators] = useState<boolean>(true);
  const [weeklyWaterPumps, setWeeklyWaterPumps] = useState<boolean>(true);
  const [weeklyGenerators, setWeeklyGenerators] = useState<boolean>(true);
  const [weeklyLighting, setWeeklyLighting] = useState<boolean>(true);
  const [weeklySecurity, setWeeklySecurity] = useState<boolean>(true);
  const [weeklyNotes, setWeeklyNotes] = useState<string>('');

  const [monthlyMonth, setMonthlyMonth] = useState<number>(7); // July
  const [monthlyYear, setMonthlyYear] = useState<number>(2026);
  const [monthlyReserves, setMonthlyReserves] = useState<boolean>(true);
  const [monthlyExtinguishers, setMonthlyExtinguishers] = useState<boolean>(true);
  const [monthlySubstation, setMonthlySubstation] = useState<boolean>(true);
  const [monthlyElevatorCert, setMonthlyElevatorCert] = useState<boolean>(true);
  const [monthlyPoolSanit, setMonthlyPoolSanit] = useState<boolean>(true);
  const [monthlyNotes, setMonthlyNotes] = useState<string>('');

  // Loaded historical archives from Google Drive
  const [historicalWeeklyFiles, setHistoricalWeeklyFiles] = useState<DriveFile[]>([]);
  const [historicalMonthlyFiles, setHistoricalMonthlyFiles] = useState<DriveFile[]>([]);
  const [isLoadingHistory, setIsLoadingHistory] = useState<boolean>(false);
  const [savingReport, setSavingReport] = useState<boolean>(false);

  // Check auth state on mount
  useEffect(() => {
    const unsubscribe = initAuth(
      (currentUser, activeToken) => {
        setUser(currentUser);
        setToken(activeToken);
        setAuthChecked(true);
      },
      () => {
        setUser(null);
        setToken(null);
        setAuthChecked(true);
      }
    );
    return () => unsubscribe();
  }, []);

  const handleLogin = async () => {
    setIsLoggingIn(true);
    try {
      const result = await googleSignIn();
      if (result) {
        setUser(result.user);
        setToken(result.accessToken);
      }
    } catch (err) {
      console.error('Google Sign-in failed:', err);
      alert('Error al iniciar sesión con Google. Verifique que las ventanas emergentes estén permitidas.');
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    if (confirm('¿Desvincular su cuenta de Google Workspace de esta aplicación?')) {
      await logout();
      setUser(null);
      setToken(null);
      setFiles([]);
      setFormsList([]);
      setFormDetails(null);
      setFormResponses([]);
      setHistoricalWeeklyFiles([]);
      setHistoricalMonthlyFiles([]);
    }
  };

  // Perform a full state backup of all localStorage states to Google Drive
  const handleSyncAndBackupToDrive = async () => {
    const accessToken = token || (await getAccessToken());
    if (!accessToken) {
      alert('Por favor inicie sesión con Google para realizar la sincronización.');
      return;
    }

    setIsBackingUp(true);
    setExportMessage(null);

    try {
      // 1. Get data from localStorage
      const tasksBackup = localStorage.getItem('mpro_tasks') ? JSON.parse(localStorage.getItem('mpro_tasks')!) : [];
      const failuresBackup = localStorage.getItem('mpro_failures') ? JSON.parse(localStorage.getItem('mpro_failures')!) : [];
      const auditsBackup = localStorage.getItem('mpro_audits') ? JSON.parse(localStorage.getItem('mpro_audits')!) : [];
      const usersBackup = localStorage.getItem('mpro_users') ? JSON.parse(localStorage.getItem('mpro_users')!) : [];
      const supplierVisitsBackup = localStorage.getItem('mpro_supplier_visits') ? JSON.parse(localStorage.getItem('mpro_supplier_visits')!) : [];
      const ganttItemsBackup = localStorage.getItem('mpro_gantt_items') ? JSON.parse(localStorage.getItem('mpro_gantt_items')!) : [];
      const clickupConfigBackup = localStorage.getItem('mpro_clickup_config') ? JSON.parse(localStorage.getItem('mpro_clickup_config')!) : [];
      const alertsBackup = localStorage.getItem('mpro_alerts') ? JSON.parse(localStorage.getItem('mpro_alerts')!) : [];

      const backupData = {
        exportedAt: new Date().toISOString(),
        createdBy: user?.email || 'Admin',
        data: {
          tasks: tasksBackup,
          failures: failuresBackup,
          audits: auditsBackup,
          users: usersBackup,
          supplierVisits: supplierVisitsBackup,
          ganttItems: ganttItemsBackup,
          clickupConfig: clickupConfigBackup,
          alerts: alertsBackup
        }
      };

      // 2. Find or create folders
      const rootFolderId = await getOrCreateFolder('Condado Country Club - Mantenimiento de Torres', 'root');
      const backupFolderId = await getOrCreateFolder('Copias de Seguridad (Backup)', rootFolderId);

      // 3. Create file in Google Drive
      const dateObj = new Date();
      const localTimeStr = `${dateObj.getFullYear()}-${String(dateObj.getMonth() + 1).padStart(2, '0')}-${String(dateObj.getDate()).padStart(2, '0')}_${String(dateObj.getHours()).padStart(2, '0')}${String(dateObj.getMinutes()).padStart(2, '0')}`;
      const fileName = `Backup_Sistema_Condado_${localTimeStr}.json`;

      const metadataRes = await fetch('https://www.googleapis.com/drive/v3/files', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          name: fileName,
          mimeType: 'application/json',
          parents: [backupFolderId]
        })
      });

      if (!metadataRes.ok) throw new Error('Error al registrar metadatos de backup en Drive');
      const fileData = await metadataRes.json();

      // 4. Upload payload
      const uploadRes = await fetch(`https://www.googleapis.com/upload/drive/v3/files/${fileData.id}?uploadType=media`, {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(backupData, null, 2)
      });

      if (!uploadRes.ok) throw new Error('Error al subir contenido del backup a Drive');

      setExportMessage(`¡Sincronización exitosa! Copia de seguridad guardada en Drive: "${fileName}"`);
      
      // Refresh current folder file list
      if (currentFolderId) {
        fetchDriveFiles(currentFolderId);
      }
      
      setTimeout(() => setExportMessage(null), 8000);
    } catch (err: any) {
      console.error('Error in handleSyncAndBackupToDrive:', err);
      alert('Error al realizar backup automático en Google Drive: ' + err.message);
    } finally {
      setIsBackingUp(false);
    }
  };

  // Helper to find or create a folder by name inside a parent folder in Google Drive
  const getOrCreateFolder = async (folderName: string, parentId: string = 'root'): Promise<string> => {
    const accessToken = token || (await getAccessToken());
    if (!accessToken) throw new Error('No se detectó el token de acceso de Google.');

    const query = `mimeType = 'application/vnd.google-apps.folder' and name = '${folderName}' and '${parentId}' in parents and trashed = false`;
    const url = `https://www.googleapis.com/drive/v3/files?q=${encodeURIComponent(query)}&fields=files(id,name)`;
    const res = await fetch(url, {
      headers: { Authorization: `Bearer ${accessToken}` }
    });

    if (res.ok) {
      const data = await res.json();
      if (data.files && data.files.length > 0) {
        return data.files[0].id;
      }
    }

    // Create if not exists
    const createRes = await fetch('https://www.googleapis.com/drive/v3/files', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        name: folderName,
        mimeType: 'application/vnd.google-apps.folder',
        parents: [parentId]
      })
    });

    if (!createRes.ok) throw new Error(`Error creando la carpeta: ${folderName}`);
    const created = await createRes.json();
    return created.id;
  };

  // Fetch historical reports already stored in Google Drive
  const fetchHistoryReportsFromDrive = useCallback(async () => {
    const accessToken = token || (await getAccessToken());
    if (!accessToken) return;

    setIsLoadingHistory(true);
    try {
      // 1. Find or create the root app folder
      const rootFolderId = await getOrCreateFolder('Condado Country Club - Mantenimiento de Torres', 'root');
      // 2. Find or create Control Histórico
      const controlFolderId = await getOrCreateFolder('Control Histórico', rootFolderId);
      // 3. Find or create Weekly and Monthly subfolders
      const weeklyFolderId = await getOrCreateFolder('Reportes Semanales', controlFolderId);
      const monthlyFolderId = await getOrCreateFolder('Reportes Mensuales', controlFolderId);

      // 4. Fetch Weekly reports
      const weeklyQuery = `'${weeklyFolderId}' in parents and trashed = false`;
      const weeklyUrl = `https://www.googleapis.com/drive/v3/files?pageSize=20&fields=files(id,name,mimeType,createdTime,webViewLink)&q=${encodeURIComponent(weeklyQuery)}&orderBy=name desc`;
      const weeklyRes = await fetch(weeklyUrl, { headers: { Authorization: `Bearer ${accessToken}` } });
      if (weeklyRes.ok) {
        const data = await weeklyRes.json();
        setHistoricalWeeklyFiles(data.files || []);
      }

      // 5. Fetch Monthly reports
      const monthlyQuery = `'${monthlyFolderId}' in parents and trashed = false`;
      const monthlyUrl = `https://www.googleapis.com/drive/v3/files?pageSize=20&fields=files(id,name,mimeType,createdTime,webViewLink)&q=${encodeURIComponent(monthlyQuery)}&orderBy=name desc`;
      const monthlyRes = await fetch(monthlyUrl, { headers: { Authorization: `Bearer ${accessToken}` } });
      if (monthlyRes.ok) {
        const data = await monthlyRes.json();
        setHistoricalMonthlyFiles(data.files || []);
      }
    } catch (err) {
      console.error('Error cargando historial de reportes:', err);
    } finally {
      setIsLoadingHistory(false);
    }
  }, [token]);

  // Sync historical archives on tab switch
  useEffect(() => {
    if (token && subTab === 'formats') {
      fetchHistoryReportsFromDrive();
    }
  }, [token, subTab, fetchHistoryReportsFromDrive]);

  // Weekly Report Generation Handler
  const handleSaveWeeklyReportToDrive = async () => {
    const accessToken = token || (await getAccessToken());
    if (!accessToken) return;

    setSavingReport(true);
    setExportMessage(null);

    try {
      // Calculate weekly tasks stats
      const startOfWeek = new Date();
      startOfWeek.setDate(startOfWeek.getDate() - 7);
      
      const weeklyTasks = tasks.filter(t => {
        if (!t.scheduledDate) return false;
        const taskDate = new Date(t.scheduledDate);
        return taskDate >= startOfWeek;
      });

      const pendingTasksCount = weeklyTasks.filter(t => t.status === 'pendiente').length;
      const completedTasksCount = weeklyTasks.filter(t => t.status === 'completado').length;
      const progressTasksCount = weeklyTasks.filter(t => t.status === 'en_progreso').length;

      const weeklyFailures = failures.filter(f => {
        if (!f.createdDate) return false;
        const failDate = new Date(f.createdDate);
        return failDate >= startOfWeek;
      });

      const newFailuresCount = weeklyFailures.length;
      const resolvedFailuresCount = weeklyFailures.filter(f => f.status === 'resuelta').length;

      // 1. Resolve folders
      const rootFolderId = await getOrCreateFolder('Condado Country Club - Mantenimiento de Torres', 'root');
      const controlFolderId = await getOrCreateFolder('Control Histórico', rootFolderId);
      const weeklyFolderId = await getOrCreateFolder('Reportes Semanales', controlFolderId);

      // 2. Generate Markdown Content
      const markdownContent = `# CONDADO COUNTRY CLUB
## FORMATO SEMANAL DE MANTENIMIENTO Y CONTROL HISTÓRICO
**Semana:** Semana ${weeklyWeek} del Año ${weeklyYear}
**Fecha de Emisión:** ${new Date().toLocaleString('es-ES')}
**Responsable:** ${user?.displayName || 'Administrador del Condominio'} (${user?.email})

### 📊 Resumen Ejecutivo del Mantenimiento (Últimos 7 días)
- **Tareas Completadas:** ${completedTasksCount}
- **Tareas En Progreso:** ${progressTasksCount}
- **Tareas Pendientes:** ${pendingTasksCount}
- **Nuevas Fallas Reportadas:** ${newFailuresCount}
- **Fallas Resueltas exitosamente:** ${resolvedFailuresCount}

### 📋 Checkpoints de Inspección de Áreas Comunes
- **[${weeklyElevators ? "X" : " "}] Elevadores y Ascensores:** ${weeklyElevators ? "Inspeccionados y operativos. No se reportan fallas mecánicas en cabinas." : "Inspección pendiente o requiere intervención técnica inmediata."}
- **[${weeklyWaterPumps ? "X" : " "}] Bombas de Agua y Presión:** ${weeklyWaterPumps ? "Presión de agua dentro de rangos normales. Sin fugas visibles en tanques de reserva." : "Presión inestable o fugas reportadas en cuarto de bombas."}
- **[${weeklyGenerators ? "X" : " "}] Planta Eléctrica de Emergencia:** ${weeklyGenerators ? "Prueba de encendido manual exitosa. Niveles de combustible y baterías verificados." : "Planta no arranca o nivel de diésel por debajo del 25%."}
- **[${weeklyLighting ? "X" : " "}] Iluminación y Luces de Emergencia:** ${weeklyLighting ? "Iluminación de pasillos de emergencia y salidas de evacuación 100% operativos." : "Luminarias fundidas en niveles residenciales o baterías agotadas."}
- **[${weeklySecurity ? "X" : " "}] Sistemas de Acceso y Portones:** ${weeklySecurity ? "Portones de estacionamiento y lectores de tarjetas en lobby operando sin retraso." : "Fallas mecánicas en portón principal o software de acceso inestable."}

### ✍️ Notas y Comentarios Adicionales del Administrador
${weeklyNotes || "Sin observaciones adicionales registradas para este periodo."}

---
*Este reporte histórico semanal fue generado de manera electrónica y archivado de forma segura en Google Drive para control de la Junta Directiva.*`;

      const fileName = `Reporte_Semanal_S${weeklyWeek}_${weeklyYear}.md`;

      // 3. Register file in Google Drive
      const metadataRes = await fetch('https://www.googleapis.com/drive/v3/files', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          name: fileName,
          mimeType: 'text/markdown',
          parents: [weeklyFolderId]
        })
      });

      if (!metadataRes.ok) throw new Error('Error al registrar metadatos del reporte semanal');
      const fileData = await metadataRes.json();

      // 4. Upload content
      const contentRes = await fetch(`https://www.googleapis.com/upload/drive/v3/files/${fileData.id}?uploadType=media`, {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'text/markdown'
        },
        body: markdownContent
      });

      if (!contentRes.ok) throw new Error('Error al cargar contenido del reporte semanal');

      setExportMessage(`¡Formato Semanal de Semana ${weeklyWeek} guardado con éxito en Google Drive!`);
      setWeeklyNotes('');
      await fetchHistoryReportsFromDrive();
      setTimeout(() => setExportMessage(null), 5000);
    } catch (err: any) {
      console.error(err);
      alert('Error al guardar reporte semanal: ' + err.message);
    } finally {
      setSavingReport(false);
    }
  };

  // Monthly Report Generation Handler
  const handleSaveMonthlyReportToDrive = async () => {
    const accessToken = token || (await getAccessToken());
    if (!accessToken) return;

    setSavingReport(true);
    setExportMessage(null);

    const monthNames = [
      'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
      'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
    ];
    const monthName = monthNames[monthlyMonth - 1];

    try {
      // Compile stats
      const totalTasks = tasks.length;
      const completedTasks = tasks.filter(t => t.status === 'completado').length;
      const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 100;

      const totalFailures = failures.length;
      const resolvedFailures = failures.filter(f => f.status === 'resuelta').length;
      const downtimeTotal = failures.reduce((acc, curr) => acc + (curr.downtimeHours || 0), 0);

      // 1. Resolve folders
      const rootFolderId = await getOrCreateFolder('Condado Country Club - Mantenimiento de Torres', 'root');
      const controlFolderId = await getOrCreateFolder('Control Histórico', rootFolderId);
      const monthlyFolderId = await getOrCreateFolder('Reportes Mensuales', controlFolderId);

      // 2. Generate Markdown Content
      const markdownContent = `# CONDADO COUNTRY CLUB
## FORMATO MENSUAL DE AUDITORÍA Y CONTROL HISTÓRICO
**Mes de Evaluación:** ${monthName} de ${monthlyYear}
**Fecha de Emisión:** ${new Date().toLocaleString('es-ES')}
**Auditor Responsable:** ${user?.displayName || 'Administrador del Condominio'} (${user?.email})

### 📈 Métricas Consolidadas de Rendimiento Técnico
- **Tasa de Completitud de Tareas:** ${completionRate}% (${completedTasks} de ${totalTasks} completadas)
- **Total de Incidencias / Fallas Reportadas:** ${totalFailures}
- **Fallas Resueltas con Éxito:** ${resolvedFailures}
- **Inactividad Acumulada de Equipos (Downtime):** ${downtimeTotal} Horas

### 🌟 Auditoría de Gestión Estratégica Mensual
- **[${monthlyReserves ? "X" : " "}] Fondo de Reserva y Presupuestos:** ${monthlyReserves ? "Conciliado y al día. Fondo de emergencia de mantenimiento disponible sin desviaciones." : "Se detectaron desfases presupuestarios o morosidad que requiere atención."}
- **[${monthlyExtinguishers ? "X" : " "}] Certificación de Extintores contra Incendios:** ${monthlyExtinguishers ? "Inspeccionados y con calcomanía de recarga vigente para todo el condominio." : "Pendiente de programar recarga anual con el proveedor certificado."}
- **[${monthlySubstation ? "X" : " "}] Mantenimiento Preventivo de Subestación Eléctrica:** ${monthlySubstation ? "Limpieza e inspección termográfica realizada por ingenieros eléctricos calificados." : "No se ha coordinado el mantenimiento preventivo de celdas de media tensión."}
- **[${monthlyElevatorCert ? "X" : " "}] Certificación y Firma Mensual de Ascensores:** ${monthlyElevatorCert ? "Firma técnica aprobada y póliza de seguro vigente en regla." : "Certificación pendiente de firma por parte del consorcio técnico de elevadores."}
- **[${monthlyPoolSanit ? "X" : " "}] Sanitización Profunda de Piscinas:** ${monthlyPoolSanit ? "Control químico diario aprobado. Parámetros de cloro y pH en niveles óptimos." : "Filtros de piscina requieren retrolavado o falta dosificación de químicos."}

### ✍️ Comentarios y Recomendaciones del Auditor
${monthlyNotes || "Sin observaciones adicionales reportadas para este mes."}

---
*Reporte de Auditoría y Control de Calidad Mensual guardado y certificado de manera histórica en Google Drive.*`;

      const fileName = `Reporte_Mensual_${monthName.toUpperCase()}_${monthlyYear}.md`;

      // 3. Register file in Google Drive
      const metadataRes = await fetch('https://www.googleapis.com/drive/v3/files', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          name: fileName,
          mimeType: 'text/markdown',
          parents: [monthlyFolderId]
        })
      });

      if (!metadataRes.ok) throw new Error('Error al registrar metadatos de auditoría mensual');
      const fileData = await metadataRes.json();

      // 4. Upload content
      const contentRes = await fetch(`https://www.googleapis.com/upload/drive/v3/files/${fileData.id}?uploadType=media`, {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'text/markdown'
        },
        body: markdownContent
      });

      if (!contentRes.ok) throw new Error('Error al cargar contenido de auditoría mensual');

      setExportMessage(`¡Formato de Auditoría Mensual de ${monthName} guardado con éxito en Google Drive!`);
      setMonthlyNotes('');
      await fetchHistoryReportsFromDrive();
      setTimeout(() => setExportMessage(null), 5000);
    } catch (err: any) {
      console.error(err);
      alert('Error al guardar reporte mensual: ' + err.message);
    } finally {
      setSavingReport(false);
    }
  };

  // Google Drive File Fetching
  const fetchDriveFiles = useCallback(async (folderId: string = 'root') => {
    const accessToken = token || (await getAccessToken());
    if (!accessToken) return;

    setIsLoadingFiles(true);
    try {
      const q = `'${folderId}' in parents and trashed = false`;
      const url = `https://www.googleapis.com/drive/v3/files?pageSize=100&fields=nextPageToken,files(id,name,mimeType,size,createdTime,webViewLink)&q=${encodeURIComponent(q)}&orderBy=folder,name`;
      
      const res = await fetch(url, {
        headers: { Authorization: `Bearer ${accessToken}` }
      });

      if (!res.ok) {
        throw new Error(`API error: ${res.statusText}`);
      }

      const data = await res.json();
      setFiles(data.files || []);
    } catch (error) {
      console.error('Error fetching files from Google Drive:', error);
    } finally {
      setIsLoadingFiles(false);
    }
  }, [token]);

  // Google Drive: Fetch Forms (list application/vnd.google-apps.form)
  const fetchGoogleForms = useCallback(async () => {
    const accessToken = token || (await getAccessToken());
    if (!accessToken) return;

    setIsLoadingForms(true);
    try {
      const q = "mimeType = 'application/vnd.google-apps.form' and trashed = false";
      const url = `https://www.googleapis.com/drive/v3/files?pageSize=50&fields=files(id,name,mimeType,createdTime)&q=${encodeURIComponent(q)}&orderBy=name`;

      const res = await fetch(url, {
        headers: { Authorization: `Bearer ${accessToken}` }
      });

      if (!res.ok) {
        throw new Error(`API error: ${res.statusText}`);
      }

      const data = await res.json();
      setFormsList(data.files || []);
    } catch (error) {
      console.error('Error fetching forms from Drive:', error);
    } finally {
      setIsLoadingForms(false);
    }
  }, [token]);

  // Fetch Spreadsheets (.spreadsheet) and CSV files (.csv) from Google Drive
  const fetchResponseSheets = useCallback(async () => {
    const accessToken = token || (await getAccessToken());
    if (!accessToken) return;

    setIsLoadingSheets(true);
    setSheetImportError(null);
    try {
      const q = "(mimeType = 'application/vnd.google-apps.spreadsheet' or mimeType = 'text/csv' or mimeType = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet') and trashed = false";
      const url = `https://www.googleapis.com/drive/v3/files?pageSize=100&fields=files(id,name,mimeType,size,createdTime,webViewLink)&q=${encodeURIComponent(q)}&orderBy=name`;

      const res = await fetch(url, {
        headers: { Authorization: `Bearer ${accessToken}` }
      });

      if (!res.ok) {
        throw new Error(`Google Drive API error: ${res.statusText}`);
      }

      const data = await res.json();
      setSheetsList(data.files || []);
    } catch (error: any) {
      console.error('Error fetching sheets/CSVs:', error);
      setSheetImportError('Error al cargar la lista de hojas de cálculo de Drive: ' + error.message);
    } finally {
      setIsLoadingSheets(false);
    }
  }, [token]);

  // Trigger file list when authenticated or folder changed
  useEffect(() => {
    if (token) {
      fetchDriveFiles(currentFolderId);
    }
  }, [token, currentFolderId, fetchDriveFiles]);

  // Trigger forms & sheets fetch when subTab is 'forms' and authenticated
  useEffect(() => {
    if (token && subTab === 'forms') {
      fetchGoogleForms();
      fetchResponseSheets();
    }
  }, [token, subTab, fetchGoogleForms, fetchResponseSheets]);

  // Navigate deeper into Google Drive
  const handleFolderClick = (id: string, name: string) => {
    setFolderStack((prev) => [...prev, { id: currentFolderId, name: folderStack.length === 0 ? 'Mi Unidad' : folderStack[folderStack.length - 1].name }]);
    setCurrentFolderId(id);
  };

  const handleBreadcrumbClick = (id: string, index: number) => {
    if (id === currentFolderId) return;
    if (id === 'root') {
      setFolderStack([]);
      setCurrentFolderId('root');
    } else {
      setFolderStack((prev) => prev.slice(0, index));
      setCurrentFolderId(id);
    }
  };

  // Google Drive: Create Maintenance Folder
  const handleCreateMaintenanceFolder = async () => {
    const accessToken = token || (await getAccessToken());
    if (!accessToken) return;

    setIsCreatingFolder(true);
    try {
      // 1. Create top level folder
      const createFolderRes = await fetch('https://www.googleapis.com/drive/v3/files', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          name: 'Condado Country Club - Mantenimiento de Torres',
          mimeType: 'application/vnd.google-apps.folder',
          parents: [currentFolderId]
        })
      });

      if (!createFolderRes.ok) throw new Error('Error al crear la carpeta principal');
      const parentFolder = await createFolderRes.json();

      // 2. Create subfolders
      const subfolders = ['Informes de Mantenimiento', 'Evidencias de Fallas', 'Auditorías de Torres'];
      for (const name of subfolders) {
        await fetch('https://www.googleapis.com/drive/v3/files', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${accessToken}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            name,
            mimeType: 'application/vnd.google-apps.folder',
            parents: [parentFolder.id]
          })
        });
      }

      setExportMessage('¡Carpeta de Estructura de Mantenimiento creada con éxito en Google Drive!');
      setTimeout(() => setExportMessage(null), 5000);
      fetchDriveFiles(currentFolderId);
    } catch (err: any) {
      console.error('Folder creation error:', err);
      alert('Error al crear la carpeta: ' + err.message);
    } finally {
      setIsCreatingFolder(false);
    }
  };

  // Google Drive: Export system data
  const handleExportDataToDrive = async (dataType: 'tasks' | 'failures') => {
    const accessToken = token || (await getAccessToken());
    if (!accessToken) return;

    setIsExporting(true);
    setExportMessage(null);
    try {
      const name = dataType === 'tasks' 
        ? `Mantenimientos_Condado_Country_Club_${new Date().toISOString().split('T')[0]}.json`
        : `Incidencias_Fallas_Condado_Country_Club_${new Date().toISOString().split('T')[0]}.json`;

      const dataPayload = dataType === 'tasks' ? tasks : failures;
      
      // 1. Create file metadata in Google Drive
      const metadataRes = await fetch('https://www.googleapis.com/drive/v3/files', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          name,
          mimeType: 'application/json',
          parents: [currentFolderId]
        })
      });

      if (!metadataRes.ok) throw new Error('Error al registrar metadatos en Google Drive');
      const fileData = await metadataRes.json();

      // 2. Patch file content
      const contentRes = await fetch(`https://www.googleapis.com/upload/drive/v3/files/${fileData.id}?uploadType=media`, {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(dataPayload, null, 2)
      });

      if (!contentRes.ok) throw new Error('Error al transmitir los datos a Google Drive');

      setExportMessage(`Archivo "${name}" exportado con éxito a Google Drive.`);
      setTimeout(() => setExportMessage(null), 5000);
      fetchDriveFiles(currentFolderId);
    } catch (err: any) {
      console.error('Export error:', err);
      alert('Error en la exportación: ' + err.message);
    } finally {
      setIsExporting(false);
    }
  };

  // Simple & robust CSV parser supporting both commas (,) and semicolons (;) as cell delimiters
  const parseCSV = (csvText: string): string[][] => {
    const lines: string[][] = [];
    let row: string[] = [];
    let insideQuote = false;
    let entry = '';

    // Detect delimiter (comma vs semicolon)
    let delimiter = ',';
    const firstLine = csvText.split('\n')[0] || '';
    const commas = (firstLine.match(/,/g) || []).length;
    const semicolons = (firstLine.match(/;/g) || []).length;
    if (semicolons > commas) {
      delimiter = ';';
    }

    for (let i = 0; i < csvText.length; i++) {
      const char = csvText[i];
      const nextChar = csvText[i + 1];

      if (char === '"') {
        if (insideQuote && nextChar === '"') {
          entry += '"';
          i++; // Skip next quote
        } else {
          insideQuote = !insideQuote;
        }
      } else if (char === delimiter && !insideQuote) {
        row.push(entry.trim());
        entry = '';
      } else if ((char === '\r' || char === '\n') && !insideQuote) {
        entry = entry.trim();
        if (char === '\r' && nextChar === '\n') {
          i++; // Skip \n
        }
        row.push(entry);
        if (row.length > 0 && (row.length > 1 || row[0] !== '')) {
          lines.push(row);
        }
        row = [];
        entry = '';
      } else {
        entry += char;
      }
    }
    if (entry !== '' || row.length > 0) {
      row.push(entry.trim());
      lines.push(row);
    }
    return lines;
  };

  // Fetch the selected Spreadsheet/CSV, convert to CSV, and parse column data
  const handleFetchAndParseSheet = async (fileId: string) => {
    if (!fileId) return;
    const accessToken = token || (await getAccessToken());
    if (!accessToken) return;

    setIsLoadingSheetDetails(true);
    setSheetImportError(null);
    setSheetImportPreview([]);

    try {
      // 1. Get metadata
      const metaRes = await fetch(`https://www.googleapis.com/drive/v3/files/${fileId}?fields=name,mimeType`, {
        headers: { Authorization: `Bearer ${accessToken}` }
      });
      if (!metaRes.ok) throw new Error(`No se pudo obtener información del archivo. Código: ${metaRes.status}`);
      const fileMeta = await metaRes.json();
      const fileName = fileMeta.name;
      const mimeType = fileMeta.mimeType;

      let csvText = '';
      if (mimeType === 'application/vnd.google-apps.spreadsheet') {
        // Export Google Sheets to CSV format
        const exportUrl = `https://www.googleapis.com/drive/v3/files/${fileId}/export?mimeType=text/csv`;
        const exportRes = await fetch(exportUrl, {
          headers: { Authorization: `Bearer ${accessToken}` }
        });
        if (!exportRes.ok) {
          throw new Error(`Error al exportar la Hoja de Google a CSV. Código: ${exportRes.status}`);
        }
        csvText = await exportRes.text();
      } else if (mimeType === 'text/csv' || mimeType.includes('csv')) {
        // Download raw CSV file
        const downloadUrl = `https://www.googleapis.com/drive/v3/files/${fileId}?alt=media`;
        const downloadRes = await fetch(downloadUrl, {
          headers: { Authorization: `Bearer ${accessToken}` }
        });
        if (!downloadRes.ok) {
          throw new Error(`Error al descargar el archivo CSV. Código: ${downloadRes.status}`);
        }
        csvText = await downloadRes.text();
      } else {
        throw new Error(`El archivo "${fileName}" no es una Hoja de Cálculo de Google ni un archivo CSV (.csv). Tipo: ${mimeType}`);
      }

      if (!csvText || csvText.trim() === '') {
        throw new Error('El archivo de respuestas está vacío o no contiene texto legible.');
      }

      // Parse rows
      const rows = parseCSV(csvText);
      if (rows.length < 2) {
        throw new Error('El archivo no posee suficientes registros (cabecera + al menos 1 fila de respuestas).');
      }

      const headersLower = rows[0].map(h => h.toLowerCase().trim());

      // Fuzzy column header index detection
      const timestampIdx = headersLower.findIndex(h => h.includes('temporal') || h.includes('timestamp') || h.includes('fecha') || h.includes('hora'));
      const emailIdx = headersLower.findIndex(h => h.includes('correo') || h.includes('email') || h.includes('dirección') || h.includes('usuario'));
      const equipmentIdx = headersLower.findIndex(h => h.includes('equipo') || h.includes('sistema') || h.includes('dispositivo') || h.includes('maquinaria') || h.includes('equipment') || h.includes('objeto') || h.includes('dañado'));
      const descriptionIdx = headersLower.findIndex(h => h.includes('descrip') || h.includes('falla') || h.includes('daño') || h.includes('problema') || h.includes('incidencia') || h.includes('description') || h.includes('detalles') || h.includes('observaci') || h.includes('comentario'));
      const priorityIdx = headersLower.findIndex(h => h.includes('prioridad') || h.includes('urgencia') || h.includes('gravedad') || h.includes('priority') || h.includes('severidad'));
      const towerIdx = headersLower.findIndex(h => h.includes('torre') || h.includes('edificio') || h.includes('tower') || h.includes('piso') || h.includes('bloque') || h.includes('dónde'));
      const locationDetailsIdx = headersLower.findIndex(h => h.includes('ubicacion') || h.includes('ubicación') || h.includes('especifico') || h.includes('específico') || h.includes('área') || h.includes('area') || h.includes('apartamento') || h.includes('apt') || h.includes('location'));

      const previewItems: Partial<EquipmentFailure>[] = [];

      for (let r = 1; r < rows.length; r++) {
        const row = rows[r];
        if (row.length === 0 || row.every(val => val === '')) continue; // skip empty rows

        let equipmentName = 'Equipo No Identificado';
        let failureDescription = 'Reporte de falla importado vía CSV/Excel';
        let priority: 'baja' | 'media' | 'alta' | 'critica' = 'media';
        let towerName = towers[0]?.name || 'Torre General';
        let towerId = towers[0]?.id || 'torre_100';
        let locationDetails = 'Fallas reportadas por formulario';
        let timestamp = new Date().toLocaleString('es-ES');
        let createdDate = new Date().toISOString().split('T')[0];
        let reportedBy = 'Residente (Vía Google Forms CSV)';

        if (equipmentIdx !== -1 && row[equipmentIdx]) {
          equipmentName = row[equipmentIdx];
        }
        if (descriptionIdx !== -1 && row[descriptionIdx]) {
          failureDescription = row[descriptionIdx];
        }
        if (locationDetailsIdx !== -1 && row[locationDetailsIdx]) {
          locationDetails = row[locationDetailsIdx];
        }
        if (emailIdx !== -1 && row[emailIdx]) {
          reportedBy = `Residente (${row[emailIdx]} - Forms CSV)`;
        }

        if (timestampIdx !== -1 && row[timestampIdx]) {
          try {
            const rawTime = row[timestampIdx];
            timestamp = rawTime;
            const parsedD = new Date(rawTime);
            if (!isNaN(parsedD.getTime())) {
              createdDate = parsedD.toISOString().split('T')[0];
            }
          } catch (e) {
            console.warn('Failed to parse date string:', row[timestampIdx]);
          }
        }

        if (priorityIdx !== -1 && row[priorityIdx]) {
          const val = row[priorityIdx].toLowerCase();
          if (val.includes('alta') || val.includes('urgente') || val.includes('high')) {
            priority = 'alta';
          } else if (val.includes('critica') || val.includes('crítica') || val.includes('urgente')) {
            priority = 'critica';
          } else if (val.includes('baja') || val.includes('low')) {
            priority = 'baja';
          } else {
            priority = 'media';
          }
        }

        if (towerIdx !== -1 && row[towerIdx]) {
          const val = row[towerIdx].toLowerCase();
          const matchedTower = towers.find(t => 
            t.name.toLowerCase().includes(val) || 
            val.includes(t.name.toLowerCase()) ||
            t.id.toLowerCase().includes(val)
          );
          if (matchedTower) {
            towerName = matchedTower.name;
            towerId = matchedTower.id;
          } else {
            const numMatch = val.replace(/\D/g, '');
            const matchedTowerByNum = towers.find(t => t.id.includes(numMatch));
            if (matchedTowerByNum && numMatch !== '') {
              towerName = matchedTowerByNum.name;
              towerId = matchedTowerByNum.id;
            } else {
              towerName = row[towerIdx]; // fallback raw string
            }
          }
        }

        previewItems.push({
          id: `failure_csv_${fileId}_${r}_${Date.now()}`,
          equipmentName,
          categoryKey: 'electricidad',
          categoryName: 'Electricidad y Climatización',
          towerId,
          towerName,
          locationDetails,
          failureDescription,
          reportedBy,
          startTime: timestamp,
          downtimeHours: 0,
          status: 'abierta',
          priority,
          assignedTechnician: 'Por asignar',
          alertSent: false,
          createdDate
        });
      }

      setSheetImportPreview(previewItems);
    } catch (err: any) {
      console.error('Error parsing sheet:', err);
      setSheetImportError(err.message || 'Error al descargar y parsear el archivo.');
    } finally {
      setIsLoadingSheetDetails(false);
    }
  };

  // Automatically find a spreadsheet/CSV in Drive matching keywords and parse it
  const handleAutoImportFromSheetOrCsv = async () => {
    const accessToken = token || (await getAccessToken());
    if (!accessToken) {
      alert('Por favor inicie sesión con Google para realizar la importación automática.');
      return;
    }

    setIsLoadingSheetDetails(true);
    setSheetImportError(null);
    setSheetImportSuccess(null);
    setSheetImportPreview([]);

    try {
      // Search Drive for file
      const q = "(mimeType = 'application/vnd.google-apps.spreadsheet' or mimeType = 'text/csv') and (name contains 'respuestas' or name contains 'responses' or name contains 'incidencias' or name contains 'fallas' or name contains 'formulario') and trashed = false";
      const url = `https://www.googleapis.com/drive/v3/files?pageSize=10&fields=files(id,name,mimeType,createdTime)&q=${encodeURIComponent(q)}&orderBy=createdTime desc`;

      const res = await fetch(url, {
        headers: { Authorization: `Bearer ${accessToken}` }
      });

      if (!res.ok) {
        throw new Error(`Error al buscar en Drive: ${res.statusText}`);
      }

      const data = await res.json();
      const candidates = data.files || [];

      if (candidates.length === 0) {
        throw new Error('No se encontraron Hojas de Respuestas de Google Forms ni archivos CSV con palabras clave en Google Drive (como "respuestas", "incidencias" o "formulario"). Puede buscar manualmente y vincular una hoja desde la sección inferior.');
      }

      // Pick the newest one
      const targetFile = candidates[0];
      await handleFetchAndParseSheet(targetFile.id);
    } catch (err: any) {
      console.error('Error in handleAutoImport:', err);
      setSheetImportError(err.message || 'Error en la importación automática.');
      setIsLoadingSheetDetails(false);
    }
  };

  // Submit and confirm parsed failures from Sheet/CSV to state
  const handleConfirmSheetImport = () => {
    if (sheetImportPreview.length === 0) return;

    try {
      const finalizedFailures: EquipmentFailure[] = sheetImportPreview.map((item) => ({
        ...item,
        id: item.id || `failure_csv_${Date.now()}_${Math.random()}`,
        equipmentName: item.equipmentName || 'Equipo No Identificado',
        categoryKey: item.categoryKey || 'otros',
        categoryName: item.categoryName || 'Otros Sistemas',
        towerId: item.towerId || 'ALL',
        towerName: item.towerName || 'General',
        locationDetails: item.locationDetails || 'Fallas importadas por CSV',
        failureDescription: item.failureDescription || '',
        reportedBy: item.reportedBy || 'Google Forms CSV',
        startTime: item.startTime || new Date().toLocaleString('es-ES'),
        downtimeHours: 0,
        status: 'abierta',
        priority: item.priority || 'media',
        assignedTechnician: item.assignedTechnician || 'Por asignar',
        alertSent: false,
        createdDate: item.createdDate || new Date().toISOString().split('T')[0]
      } as EquipmentFailure));

      onImportFailures(finalizedFailures);
      setSheetImportSuccess(`¡Importación automática completada con éxito! Se añadieron ${finalizedFailures.length} incidencias nuevas.`);
      setSheetImportPreview([]);
      setTimeout(() => setSheetImportSuccess(null), 6000);
    } catch (err: any) {
      console.error(err);
      alert('Error al importar las incidencias locales: ' + err.message);
    }
  };

  // Google Forms: Fetch Form Details & Responses
  const handleFetchFormAndResponses = async (formId: string) => {
    if (!formId) return;
    const accessToken = token || (await getAccessToken());
    if (!accessToken) return;

    setIsLoadingFormDetails(true);
    setFormError(null);
    setFormDetails(null);
    setFormResponses([]);
    setImportPreview([]);

    try {
      // 1. Fetch Form Details (schema/questions)
      const formRes = await fetch(`https://forms.googleapis.com/v1/forms/${formId}`, {
        headers: { Authorization: `Bearer ${accessToken}` }
      });

      if (!formRes.ok) {
        throw new Error(`No se pudo obtener el formulario. Código: ${formRes.status}. Verifique que el ID sea correcto y posea acceso.`);
      }

      const formDetailsJson: FormDetails = await formRes.json();
      setFormDetails(formDetailsJson);

      // 2. Fetch Form Responses
      const responsesRes = await fetch(`https://forms.googleapis.com/v1/forms/${formId}/responses`, {
        headers: { Authorization: `Bearer ${accessToken}` }
      });

      if (responsesRes.ok) {
        const responsesJson = await responsesRes.json();
        setFormResponses(responsesJson.responses || []);

        // Auto-initialize mappings if questions matches keywords
        if (formDetailsJson.items) {
          const newMapping = {
            equipmentNameQuestion: '',
            descriptionQuestion: '',
            priorityQuestion: '',
            towerQuestion: '',
            locationDetailsQuestion: ''
          };

          formDetailsJson.items.forEach((item) => {
            if (item.questionItem?.question?.questionId) {
              const titleLower = item.title.toLowerCase();
              const qId = item.questionItem.question.questionId;
              
              if (titleLower.includes('equipo') || titleLower.includes('maquinaria') || titleLower.includes('sistema')) {
                newMapping.equipmentNameQuestion = qId;
              } else if (titleLower.includes('descrip') || titleLower.includes('falla') || titleLower.includes('daño') || titleLower.includes('problema')) {
                newMapping.descriptionQuestion = qId;
              } else if (titleLower.includes('prioridad') || titleLower.includes('urgencia') || titleLower.includes('gravedad')) {
                newMapping.priorityQuestion = qId;
              } else if (titleLower.includes('torre') || titleLower.includes('piso') || titleLower.includes('edificio')) {
                newMapping.towerQuestion = qId;
              } else if (titleLower.includes('detalle') || titleLower.includes('ubicacion') || titleLower.includes('especifico')) {
                newMapping.locationDetailsQuestion = qId;
              }
            }
          });

          setMapping(newMapping);
        }
      } else {
        setFormResponses([]);
        console.warn('Form response fetch failed or form has 0 responses.');
      }
    } catch (err: any) {
      console.error(err);
      setFormError(err.message || 'Error al conectar con Google Forms API.');
    } finally {
      setIsLoadingFormDetails(false);
    }
  };

  // Preview the parsed entries before saving them
  useEffect(() => {
    if (!formDetails || formResponses.length === 0) {
      setImportPreview([]);
      return;
    }

    const previewItems: Partial<EquipmentFailure>[] = formResponses.map((resp, index) => {
      let equipmentName = 'Equipo No Identificado';
      let failureDescription = 'Sin descripción proveída.';
      let priority: 'baja' | 'media' | 'alta' | 'critica' = 'media';
      let towerName = towers[0]?.name || 'Torre A';
      let towerId = towers[0]?.id || 'torre_1';
      let locationDetails = 'Fallas reportadas por formulario';

      // Parse Equipment Name
      if (mapping.equipmentNameQuestion && resp.answers[mapping.equipmentNameQuestion]) {
        equipmentName = resp.answers[mapping.equipmentNameQuestion].textAnswers.answers[0]?.value || equipmentName;
      }

      // Parse Description
      if (mapping.descriptionQuestion && resp.answers[mapping.descriptionQuestion]) {
        failureDescription = resp.answers[mapping.descriptionQuestion].textAnswers.answers[0]?.value || failureDescription;
      }

      // Parse Location details
      if (mapping.locationDetailsQuestion && resp.answers[mapping.locationDetailsQuestion]) {
        locationDetails = resp.answers[mapping.locationDetailsQuestion].textAnswers.answers[0]?.value || locationDetails;
      }

      // Parse Priority
      if (mapping.priorityQuestion && resp.answers[mapping.priorityQuestion]) {
        const val = resp.answers[mapping.priorityQuestion].textAnswers.answers[0]?.value?.toLowerCase() || '';
        if (val.includes('alta') || val.includes('urgente') || val.includes('high')) {
          priority = 'alta';
        } else if (val.includes('critica') || val.includes('crítica') || val.includes('urgente')) {
          priority = 'critica';
        } else if (val.includes('baja') || val.includes('low')) {
          priority = 'baja';
        } else {
          priority = 'media';
        }
      }

      // Parse Tower Name Matching
      if (mapping.towerQuestion && resp.answers[mapping.towerQuestion]) {
        const value = resp.answers[mapping.towerQuestion].textAnswers.answers[0]?.value || '';
        const matchedTower = towers.find(t => 
          t.name.toLowerCase().includes(value.toLowerCase()) || 
          value.toLowerCase().includes(t.name.toLowerCase()) ||
          t.id.toLowerCase().includes(value.toLowerCase())
        );
        if (matchedTower) {
          towerName = matchedTower.name;
          towerId = matchedTower.id;
        } else {
          towerName = value; // Fallback to raw text
        }
      }

      return {
        id: `failure_form_${resp.responseId || index}`,
        equipmentName,
        categoryKey: 'electricidad', // Default system category
        categoryName: 'Electricidad y Climatización',
        towerId,
        towerName,
        locationDetails,
        failureDescription,
        reportedBy: `Residente (Vía Google Forms)`,
        startTime: new Date(resp.createTime || Date.now()).toLocaleString('es-ES'),
        downtimeHours: 0,
        status: 'abierta',
        priority,
        assignedTechnician: 'Por asignar',
        alertSent: false,
        createdDate: new Date(resp.createTime || Date.now()).toISOString().split('T')[0]
      };
    });

    setImportPreview(previewItems);
  }, [formDetails, formResponses, mapping, towers]);

  // Save imported failures to application state
  const handleImportFailuresSubmit = () => {
    if (importPreview.length === 0) return;

    const confirmed = window.confirm(
      `¿Confirmar importación de ${importPreview.length} incidencias reportadas en el formulario de Google? Esto creará registros técnicos reales.`
    );
    if (!confirmed) return;

    setIsImporting(true);
    try {
      // Complete entries as full EquipmentFailure object
      const finalizedFailures: EquipmentFailure[] = importPreview.map((item) => ({
        ...item,
        id: item.id || `failure_form_${Date.now()}_${Math.random()}`,
        equipmentName: item.equipmentName || 'Equipo No Identificado',
        categoryKey: item.categoryKey || 'otros',
        categoryName: item.categoryName || 'Otros Sistemas',
        towerId: item.towerId || 'ALL',
        towerName: item.towerName || 'General',
        locationDetails: item.locationDetails || 'Google Form Submission',
        failureDescription: item.failureDescription || '',
        reportedBy: item.reportedBy || 'Google Forms',
        startTime: item.startTime || new Date().toLocaleString('es-ES'),
        downtimeHours: 0,
        status: 'abierta',
        priority: item.priority || 'media',
        assignedTechnician: item.assignedTechnician || 'Por asignar',
        alertSent: false,
        createdDate: item.createdDate || new Date().toISOString().split('T')[0]
      } as EquipmentFailure));

      onImportFailures(finalizedFailures);
      setImportSuccessMessage(`¡Éxito! Se han importado e incorporado ${finalizedFailures.length} incidencias nuevas a la gestión de fallas.`);
      setTimeout(() => setImportSuccessMessage(null), 6000);
      setFormDetails(null);
      setFormResponses([]);
      setImportPreview([]);
    } catch (err) {
      console.error(err);
      alert('Error en la importación de incidencias.');
    } finally {
      setIsImporting(false);
    }
  };

  const getMimeTypeBadge = (mimeType: string) => {
    if (mimeType === 'application/vnd.google-apps.folder') {
      return <Folder className="w-5 h-5 text-amber-500 fill-amber-100" />;
    } else if (mimeType === 'application/vnd.google-apps.form') {
      return <Layers className="w-5 h-5 text-purple-600" />;
    } else if (mimeType.includes('spreadsheet') || mimeType === 'application/vnd.google-apps.spreadsheet') {
      return <FileSpreadsheet className="w-5 h-5 text-emerald-600" />;
    } else if (mimeType.includes('pdf')) {
      return <FileText className="w-5 h-5 text-red-600" />;
    } else {
      return <FileText className="w-5 h-5 text-blue-500" />;
    }
  };

  const getReadableSize = (bytesStr?: string) => {
    if (!bytesStr) return '—';
    const bytes = parseInt(bytesStr, 10);
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  const filteredFiles = files.filter(f => 
    f.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Top Title Banner */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 shadow-sm text-slate-900">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <HardDrive className="w-5 h-5 text-blue-600" />
            Integración de Google Workspace
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Conecte su cuenta de Google Drive para archivar reportes y Google Forms para recolectar incidencias de residentes.
          </p>
        </div>

        {authChecked && (
          <div className="flex items-center gap-3">
            {user ? (
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                <button
                  onClick={handleSyncAndBackupToDrive}
                  disabled={isBackingUp}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-lg flex items-center justify-center gap-1.5 shadow-sm transition-all disabled:opacity-50"
                  title="Sincronizar datos y realizar copia de seguridad automática en Google Drive"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isBackingUp ? 'animate-spin' : ''}`} />
                  <span>Sincronizar</span>
                </button>
                <div className="flex items-center gap-3 bg-slate-50 border border-slate-200 py-1.5 px-3 rounded-lg">
                  {user.photoURL ? (
                    <img src={user.photoURL} alt={user.displayName || ''} className="w-6 h-6 rounded-full referrer-no-referrer" referrerPolicy="no-referrer" referrer-no-referrer="true" />
                  ) : (
                    <div className="w-6 h-6 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold text-xs">
                      {user.displayName?.charAt(0) || 'U'}
                    </div>
                  )}
                  <div className="text-left">
                    <p className="text-[11px] font-bold text-slate-800 leading-tight">
                      {user.displayName || 'Usuario Google'}
                    </p>
                    <p className="text-[9px] text-slate-400 font-medium leading-none">
                      {user.email}
                    </p>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="ml-2 text-[10px] text-red-500 hover:text-red-600 font-bold hover:underline transition-all"
                  >
                    Desvincular
                  </button>
                </div>
              </div>
            ) : (
              <button
                onClick={handleLogin}
                disabled={isLoggingIn}
                className="gsi-material-button text-xs font-bold flex items-center gap-2.5 bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 rounded-lg px-4 py-2 shadow-sm transition-all cursor-pointer disabled:opacity-50"
              >
                <svg version="1.1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" className="w-4 h-4">
                  <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"></path>
                  <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"></path>
                  <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"></path>
                  <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"></path>
                </svg>
                <span>{isLoggingIn ? 'Conectando...' : 'Vincular con Google'}</span>
              </button>
            )}
          </div>
        )}
      </div>

      {!user ? (
        // Access Restriction Box
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-8 text-center max-w-2xl mx-auto space-y-4">
          <div className="w-12 h-12 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center mx-auto shadow-sm">
            <Lock className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-slate-800">Se requiere vinculación de Google Workspace</h3>
          <p className="text-xs text-slate-500 leading-relaxed max-w-md mx-auto">
            Para explorar archivos de Google Drive, exportar los informes del condominio y sincronizar incidencias directas de Google Forms, por favor vincule de forma segura su cuenta de Google. Accederemos a sus datos <strong>únicamente bajo su estricta autorización</strong>.
          </p>
          <button
            onClick={handleLogin}
            disabled={isLoggingIn}
            className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-sm hover:shadow transition-all inline-flex items-center gap-2"
          >
            <svg version="1.1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" className="w-4 h-4 fill-white">
              <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"></path>
              <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"></path>
              <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"></path>
              <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"></path>
            </svg>
            <span>{isLoggingIn ? 'Iniciando sesión...' : 'Vincular Cuenta de Google'}</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Subnavigation Menu */}
          <div className="lg:col-span-1 bg-white border border-slate-200 rounded-xl p-4 shadow-sm h-fit space-y-1">
            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider px-2 py-1">Aplicaciones</p>
            <button
              onClick={() => setSubTab('drive')}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-semibold text-left transition-all ${
                subTab === 'drive'
                  ? 'bg-blue-50 text-blue-700'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              <HardDrive className="w-4 h-4 text-blue-600" />
              <span>Google Drive Explorer</span>
            </button>
            <button
              onClick={() => {
                setSubTab('forms');
                fetchGoogleForms();
                fetchResponseSheets();
              }}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-semibold text-left transition-all ${
                subTab === 'forms'
                  ? 'bg-blue-50 text-blue-700'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              <Layers className="w-4 h-4 text-purple-600" />
              <span>Google Forms Sync</span>
            </button>
            <button
              onClick={() => {
                setSubTab('formats');
                fetchHistoryReportsFromDrive();
              }}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-semibold text-left transition-all ${
                subTab === 'formats'
                  ? 'bg-blue-50 text-blue-700'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              <Calendar className="w-4 h-4 text-emerald-600" />
              <span>Formatos e Historial</span>
            </button>

            <div className="pt-4 border-t border-slate-200 mt-4 px-2 text-[11px] text-slate-400 font-medium leading-relaxed">
              <span className="font-bold block text-slate-600 mb-1">Permisos Permitidos:</span>
              <p>• drive (lectura y escritura)</p>
              <p>• forms.body (estructura)</p>
              <p>• forms.responses (lecturas)</p>
            </div>
          </div>

          {/* Active Integration View */}
          <div className="lg:col-span-3">
            {exportMessage && (
              <div className="mb-4 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs px-4 py-3 rounded-xl flex items-center gap-2.5">
                <CheckCircle className="w-4 h-4 text-emerald-600" />
                <span className="font-semibold">{exportMessage}</span>
              </div>
            )}

            {subTab === 'drive' && (
              <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 pb-3 border-b border-slate-100">
                  <div className="flex items-center gap-2">
                    <HardDrive className="w-5 h-5 text-blue-600" />
                    <div>
                      <h3 className="text-sm font-bold text-slate-800">Mi Unidad de Google Drive</h3>
                      <p className="text-[11px] text-slate-400 font-medium">Visualice archivos, cree subcarpetas de mantenimiento y guarde registros.</p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={handleCreateMaintenanceFolder}
                      disabled={isCreatingFolder}
                      className="px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-bold rounded-lg flex items-center gap-1.5 transition-all disabled:opacity-50"
                      title="Crea una carpeta raíz con la estructura lista para Mantenimientos"
                    >
                      <FolderPlus className="w-3.5 h-3.5" />
                      <span>{isCreatingFolder ? 'Estructurando...' : 'Crear Carpetas de Condominio'}</span>
                    </button>
                    
                    <button
                      onClick={() => handleExportDataToDrive('failures')}
                      disabled={isExporting}
                      className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-lg flex items-center gap-1.5 transition-all disabled:opacity-50"
                    >
                      <Upload className="w-3.5 h-3.5 text-slate-500" />
                      <span>Exportar Fallas (.json)</span>
                    </button>

                    <button
                      onClick={() => handleExportDataToDrive('tasks')}
                      disabled={isExporting}
                      className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-lg flex items-center gap-1.5 transition-all disabled:opacity-50"
                    >
                      <Upload className="w-3.5 h-3.5 text-slate-500" />
                      <span>Exportar Tareas (.json)</span>
                    </button>
                  </div>
                </div>

                {/* Breadcrumbs */}
                <div className="flex items-center gap-1 text-xs text-slate-500 bg-slate-50 px-3 py-2 rounded-lg border border-slate-200 overflow-x-auto">
                  <button
                    onClick={() => handleBreadcrumbClick('root', 0)}
                    className="hover:text-blue-600 font-bold hover:underline shrink-0"
                  >
                    Mi Unidad
                  </button>
                  {folderStack.map((f, idx) => (
                    <React.Fragment key={f.id}>
                      <ChevronRight className="w-3.5 h-3.5 text-slate-300 shrink-0" />
                      <button
                        onClick={() => handleBreadcrumbClick(f.id, idx)}
                        className="hover:text-blue-600 font-semibold hover:underline truncate max-w-[120px] shrink-0"
                      >
                        {f.name}
                      </button>
                    </React.Fragment>
                  ))}
                </div>

                {/* Search & Refresh */}
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                    <input
                      type="text"
                      placeholder="Buscar archivos en esta carpeta..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full pl-9 pr-4 py-1.5 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-blue-600"
                    />
                  </div>
                  <button
                    onClick={() => fetchDriveFiles(currentFolderId)}
                    disabled={isLoadingFiles}
                    className="p-2 border border-slate-200 rounded-xl hover:bg-slate-50 transition-all text-slate-600"
                    title="Actualizar Archivos"
                  >
                    <RefreshCw className={`w-4 h-4 ${isLoadingFiles ? 'animate-spin text-blue-600' : ''}`} />
                  </button>
                </div>

                {/* File list */}
                <div className="border border-slate-200 rounded-xl overflow-hidden">
                  <table className="w-full text-xs text-left text-slate-600">
                    <thead className="bg-slate-50 border-b border-slate-200 text-[10px] font-bold text-slate-400 uppercase">
                      <tr>
                        <th className="px-4 py-2.5">Nombre del Archivo / Carpeta</th>
                        <th className="px-4 py-2.5">Tipo</th>
                        <th className="px-4 py-2.5">Tamaño</th>
                        <th className="px-4 py-2.5 text-right">Acciones</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 bg-white">
                      {isLoadingFiles ? (
                        <tr>
                          <td colSpan={4} className="text-center py-8">
                            <RefreshCw className="w-6 h-6 animate-spin text-blue-600 mx-auto mb-2" />
                            <p className="text-slate-400">Descargando lista de archivos de Google Drive...</p>
                          </td>
                        </tr>
                      ) : filteredFiles.length === 0 ? (
                        <tr>
                          <td colSpan={4} className="text-center py-8 text-slate-400 font-medium">
                            No se encontraron archivos ni carpetas en esta ubicación.
                          </td>
                        </tr>
                      ) : (
                        filteredFiles.map((file) => {
                          const isFolder = file.mimeType === 'application/vnd.google-apps.folder';
                          return (
                            <tr key={file.id} className="hover:bg-slate-50 transition-colors">
                              <td className="px-4 py-3 font-semibold text-slate-800">
                                {isFolder ? (
                                  <button
                                    onClick={() => handleFolderClick(file.id, file.name)}
                                    className="flex items-center gap-2 hover:text-blue-600 hover:underline text-left text-xs font-bold"
                                  >
                                    {getMimeTypeBadge(file.mimeType)}
                                    <span>{file.name}</span>
                                  </button>
                                ) : (
                                  <div className="flex items-center gap-2">
                                    {getMimeTypeBadge(file.mimeType)}
                                    <span>{file.name}</span>
                                  </div>
                                )}
                              </td>
                              <td className="px-4 py-3 text-slate-500 font-medium">
                                {isFolder ? 'Carpeta' : file.mimeType.split('/').pop()?.toUpperCase() || 'Archivo'}
                              </td>
                              <td className="px-4 py-3 text-slate-500">
                                {getReadableSize(file.size)}
                              </td>
                              <td className="px-4 py-3 text-right">
                                {file.webViewLink && (
                                  <a
                                    href={file.webViewLink}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="text-blue-600 hover:text-blue-700 inline-flex items-center gap-1 font-bold hover:underline"
                                  >
                                    <span>Ver</span>
                                    <ExternalLink className="w-3 h-3" />
                                  </a>
                                )}
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {subTab === 'forms' && (
              <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
                <div className="pb-3 border-b border-slate-100">
                  <div className="flex items-center gap-2">
                    <Layers className="w-5 h-5 text-purple-600" />
                    <div>
                      <h3 className="text-sm font-bold text-slate-800">Importador de Incidencias desde Google Forms</h3>
                      <p className="text-[11px] text-slate-400 font-medium">
                        Lea reportes que los residentes envían por un Google Form y conviértalos al instante en incidencias de mantenimiento válidas.
                      </p>
                    </div>
                  </div>
                </div>

                {importSuccessMessage && (
                  <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs px-4 py-3 rounded-xl flex items-center gap-2.5">
                    <CheckCircle className="w-4 h-4 text-emerald-600" />
                    <span className="font-semibold">{importSuccessMessage}</span>
                  </div>
                )}

                {/* Form Selector */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Seleccionar formulario de su Drive:</label>
                    <div className="flex gap-2">
                      <select
                        value={selectedFormId}
                        onChange={(e) => {
                          setSelectedFormId(e.target.value);
                          if (e.target.value) handleFetchFormAndResponses(e.target.value);
                        }}
                        className="w-full px-3 py-1.5 border border-slate-200 rounded-xl text-xs font-semibold focus:ring-1 focus:ring-blue-600"
                      >
                        <option value="">-- Seleccionar Formulario --</option>
                        {isLoadingForms ? (
                          <option disabled>Buscando formularios...</option>
                        ) : formsList.length === 0 ? (
                          <option disabled>No se hallaron formularios en Drive</option>
                        ) : (
                          formsList.map(form => (
                            <option key={form.id} value={form.id}>{form.name}</option>
                          ))
                        )}
                      </select>
                      <button
                        onClick={fetchGoogleForms}
                        disabled={isLoadingForms}
                        className="p-1.5 border border-slate-200 rounded-xl hover:bg-slate-50 text-slate-600 transition-all shrink-0"
                        title="Actualizar lista de formularios"
                      >
                        <RefreshCw className={`w-4 h-4 ${isLoadingForms ? 'animate-spin' : ''}`} />
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">O pegue el ID del Google Form directamente:</label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="Ej: 1FAIpQLSf... o ID de Edición"
                        value={manualFormId}
                        onChange={(e) => setManualFormId(e.target.value)}
                        className="w-full px-3 py-1.5 border border-slate-200 rounded-xl text-xs font-semibold placeholder:text-slate-300 focus:outline-none focus:ring-1 focus:ring-blue-600"
                      />
                      <button
                        onClick={() => handleFetchFormAndResponses(manualFormId)}
                        disabled={isLoadingFormDetails || !manualFormId}
                        className="px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl transition-all disabled:opacity-50 shrink-0"
                      >
                        Cargar Formulario
                      </button>
                    </div>
                  </div>
                </div>

                {formError && (
                  <div className="bg-red-50 border border-red-200 text-red-800 text-xs px-4 py-3 rounded-xl flex items-start gap-2.5">
                    <AlertTriangle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold">Error al cargar formulario</p>
                      <p className="font-medium text-[11px] mt-0.5">{formError}</p>
                      <p className="text-[10px] text-slate-400 mt-2">
                        Nota: Asegúrese de estar utilizando el ID de edición del formulario (el que está en la barra de direcciones de Google Forms, no la url pública de envío), y que su cuenta de Google posea permisos de edición sobre este.
                      </p>
                    </div>
                  </div>
                )}

                {isLoadingFormDetails && (
                  <div className="text-center py-12 bg-slate-50 border border-dashed border-slate-200 rounded-xl">
                    <RefreshCw className="w-8 h-8 animate-spin text-purple-600 mx-auto mb-2" />
                    <p className="text-xs text-slate-500 font-semibold">Conectando con Google Forms...</p>
                    <p className="text-[10px] text-slate-400">Descargando metadatos y respuestas del servidor de Google</p>
                  </div>
                )}

                {formDetails && (
                  <div className="border border-slate-200 rounded-xl p-4 bg-slate-50 space-y-4">
                    {/* Header info */}
                    <div className="flex justify-between items-start">
                      <div>
                        <span className="px-2 py-0.5 bg-purple-100 text-purple-800 font-bold text-[10px] rounded-full uppercase">Formulario Activo</span>
                        <h4 className="text-sm font-bold text-slate-800 mt-1">{formDetails.info.title}</h4>
                        {formDetails.info.description && (
                          <p className="text-[11px] text-slate-500 mt-0.5">{formDetails.info.description}</p>
                        )}
                        <p className="text-[11px] text-purple-600 font-bold mt-1">
                          Respuestas halladas en Google: {formResponses.length}
                        </p>
                      </div>

                      <div className="bg-white border border-slate-200 rounded-lg p-2 text-right">
                        <span className="text-[9px] text-slate-400 font-bold block">ID DEL FORMULARIO</span>
                        <code className="text-[10px] text-slate-600 font-semibold">{formDetails.formId}</code>
                      </div>
                    </div>

                    {formResponses.length === 0 ? (
                      <div className="bg-amber-50 border border-amber-200 text-amber-800 text-xs px-4 py-3 rounded-xl flex items-center gap-2">
                        <Inbox className="w-4 h-4 text-amber-600" />
                        <span className="font-semibold">Este formulario existe pero aún no cuenta con respuestas registradas en Google.</span>
                      </div>
                    ) : (
                      <>
                        {/* Dynamic Field Mapping section */}
                        <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
                          <h5 className="text-xs font-bold text-slate-800 flex items-center gap-1.5 border-b border-slate-100 pb-2">
                            <Settings className="w-4 h-4 text-slate-500" />
                            Mapeo de Campos del Formulario a Ficha de Incidencia
                          </h5>
                          <p className="text-[10px] text-slate-500">
                            Asocie cada columna del formulario de Google con la información correspondiente de nuestro registro de fallas. El sistema detectó las siguientes preguntas:
                          </p>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                            <div className="space-y-1">
                              <label className="text-[10px] font-bold text-slate-600">Nombre del Equipo / Sistema:</label>
                              <select
                                value={mapping.equipmentNameQuestion}
                                onChange={(e) => setMapping(prev => ({ ...prev, equipmentNameQuestion: e.target.value }))}
                                className="w-full px-2 py-1.5 border border-slate-200 rounded-lg text-xs font-semibold focus:ring-1 focus:ring-blue-600"
                              >
                                <option value="">-- Ignorar o elegir --</option>
                                {formDetails.items?.filter(i => i.questionItem).map(item => (
                                  <option key={item.itemId} value={item.questionItem?.question?.questionId}>{item.title}</option>
                                ))}
                              </select>
                            </div>

                            <div className="space-y-1">
                              <label className="text-[10px] font-bold text-slate-600">Ubicación / Piso / Torre:</label>
                              <select
                                value={mapping.towerQuestion}
                                onChange={(e) => setMapping(prev => ({ ...prev, towerQuestion: e.target.value }))}
                                className="w-full px-2 py-1.5 border border-slate-200 rounded-lg text-xs font-semibold focus:ring-1 focus:ring-blue-600"
                              >
                                <option value="">-- Ignorar o elegir --</option>
                                {formDetails.items?.filter(i => i.questionItem).map(item => (
                                  <option key={item.itemId} value={item.questionItem?.question?.questionId}>{item.title}</option>
                                ))}
                              </select>
                            </div>

                            <div className="space-y-1">
                              <label className="text-[10px] font-bold text-slate-600">Detalles de Ubicación / Notas:</label>
                              <select
                                value={mapping.locationDetailsQuestion}
                                onChange={(e) => setMapping(prev => ({ ...prev, locationDetailsQuestion: e.target.value }))}
                                className="w-full px-2 py-1.5 border border-slate-200 rounded-lg text-xs font-semibold focus:ring-1 focus:ring-blue-600"
                              >
                                <option value="">-- Ignorar o elegir --</option>
                                {formDetails.items?.filter(i => i.questionItem).map(item => (
                                  <option key={item.itemId} value={item.questionItem?.question?.questionId}>{item.title}</option>
                                ))}
                              </select>
                            </div>

                            <div className="space-y-1">
                              <label className="text-[10px] font-bold text-slate-600">Descripción Detallada de la Falla:</label>
                              <select
                                value={mapping.descriptionQuestion}
                                onChange={(e) => setMapping(prev => ({ ...prev, descriptionQuestion: e.target.value }))}
                                className="w-full px-2 py-1.5 border border-slate-200 rounded-lg text-xs font-semibold focus:ring-1 focus:ring-blue-600"
                              >
                                <option value="">-- Ignorar o elegir --</option>
                                {formDetails.items?.filter(i => i.questionItem).map(item => (
                                  <option key={item.itemId} value={item.questionItem?.question?.questionId}>{item.title}</option>
                                ))}
                              </select>
                            </div>

                            <div className="space-y-1 md:col-span-2">
                              <label className="text-[10px] font-bold text-slate-600">Nivel de Prioridad / Urgencia:</label>
                              <select
                                value={mapping.priorityQuestion}
                                onChange={(e) => setMapping(prev => ({ ...prev, priorityQuestion: e.target.value }))}
                                className="w-full px-2 py-1.5 border border-slate-200 rounded-lg text-xs font-semibold focus:ring-1 focus:ring-blue-600"
                              >
                                <option value="">-- Ignorar o elegir --</option>
                                {formDetails.items?.filter(i => i.questionItem).map(item => (
                                  <option key={item.itemId} value={item.questionItem?.question?.questionId}>{item.title}</option>
                                ))}
                              </select>
                            </div>
                          </div>
                        </div>

                        {/* Import Preview list */}
                        <div className="space-y-2">
                          <div className="flex justify-between items-center">
                            <span className="text-xs font-bold text-slate-800 block">Vista Previa de Incidencias a Importar ({importPreview.length})</span>
                            <button
                              onClick={handleImportFailuresSubmit}
                              disabled={isImporting || importPreview.length === 0}
                              className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 transition-all shadow-sm"
                            >
                              <Database className="w-4 h-4" />
                              <span>Sincronizar e Importar Incidencias</span>
                            </button>
                          </div>

                          <div className="border border-slate-200 rounded-xl overflow-hidden max-h-[300px] overflow-y-auto">
                            <table className="w-full text-xs text-left text-slate-600">
                              <thead className="bg-slate-50 text-[10px] font-bold text-slate-400 uppercase">
                                <tr>
                                  <th className="px-3 py-2">Equipo</th>
                                  <th className="px-3 py-2">Ubicación / Torre</th>
                                  <th className="px-3 py-2">Falla Reportada</th>
                                  <th className="px-3 py-2">Prioridad</th>
                                  <th className="px-3 py-2">Fecha Reporte</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-slate-100 bg-white">
                                {importPreview.map((item, idx) => (
                                  <tr key={item.id || idx} className="hover:bg-slate-50">
                                    <td className="px-3 py-2.5 font-bold text-slate-800">
                                      {item.equipmentName}
                                    </td>
                                    <td className="px-3 py-2.5 font-medium text-slate-600">
                                      {item.towerName} <br />
                                      <span className="text-[10px] text-slate-400 font-medium">{item.locationDetails}</span>
                                    </td>
                                    <td className="px-3 py-2.5 text-slate-500 max-w-xs truncate" title={item.failureDescription}>
                                      {item.failureDescription}
                                    </td>
                                    <td className="px-3 py-2.5">
                                      <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase ${
                                        item.priority === 'critica'
                                          ? 'bg-red-100 text-red-800'
                                          : item.priority === 'alta'
                                          ? 'bg-orange-100 text-orange-800'
                                          : 'bg-blue-100 text-blue-800'
                                      }`}>
                                        {item.priority}
                                      </span>
                                    </td>
                                    <td className="px-3 py-2.5 text-slate-400 font-semibold text-[10px]">
                                      {item.createdDate}
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      </>
                    )}
                  </div>
                )}

                {/* --- Excel/CSV Respuestas de Google Forms direct importer --- */}
                <hr className="border-slate-200/60 my-6" />

                <div className="space-y-4">
                  <div className="flex items-center gap-2">
                    <FileSpreadsheet className="w-5 h-5 text-emerald-600" />
                    <div>
                      <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wide">Importación de Respuestas desde Google Sheets / CSV</h4>
                      <p className="text-[11px] text-slate-400 font-medium">
                        Lea respuestas recopiladas en hojas de cálculo vinculadas a Google Forms o archivos CSV descargados en su Unidad de Drive.
                      </p>
                    </div>
                  </div>

                  {sheetImportSuccess && (
                    <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs px-4 py-3 rounded-xl flex items-center gap-2.5">
                      <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span className="font-semibold">{sheetImportSuccess}</span>
                    </div>
                  )}

                  {sheetImportError && (
                    <div className="bg-amber-50 border border-amber-200 text-amber-800 text-xs px-4 py-3 rounded-xl flex items-start gap-2.5">
                      <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                      <div>
                        <p className="font-bold">Información de Sincronización</p>
                        <p className="font-medium text-[11px] mt-0.5">{sheetImportError}</p>
                      </div>
                    </div>
                  )}

                  {/* Actions Bar */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-50/50 p-4 border border-slate-100 rounded-xl">
                    <div className="space-y-2">
                      <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Importación Automatizada de un solo clic:</span>
                      <button
                        onClick={handleAutoImportFromSheetOrCsv}
                        disabled={isLoadingSheetDetails}
                        className="w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 transition-all shadow-sm cursor-pointer disabled:opacity-50"
                      >
                        {isLoadingSheetDetails ? (
                          <>
                            <RefreshCw className="w-4 h-4 animate-spin" />
                            <span>Buscando y Parseando...</span>
                          </>
                        ) : (
                          <>
                            <RefreshCw className="w-4 h-4" />
                            <span>Sincronizar Últimas Respuestas (Drive Auto)</span>
                          </>
                        )}
                      </button>
                      <p className="text-[10px] text-slate-400 leading-normal">
                        Busca en su Drive la hoja de respuestas más reciente con palabras clave como "respuestas" o "incidencias", la analiza y extrae las columnas de fallas de manera inteligente.
                      </p>
                    </div>

                    <div className="space-y-2 border-t md:border-t-0 md:border-l border-slate-200/60 pt-4 md:pt-0 md:pl-4">
                      <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">O seleccione un archivo de Drive manualmente:</span>
                      <div className="flex gap-2">
                        <select
                          value={selectedSheetId}
                          onChange={(e) => setSelectedSheetId(e.target.value)}
                          className="w-full px-3 py-1.5 border border-slate-200 bg-white rounded-xl text-xs font-semibold focus:ring-1 focus:ring-blue-600"
                        >
                          <option value="">-- Seleccionar Hoja o CSV --</option>
                          {isLoadingSheets ? (
                            <option disabled>Buscando archivos...</option>
                          ) : sheetsList.length === 0 ? (
                            <option disabled>No se encontraron archivos .spreadsheet o .csv</option>
                          ) : (
                            sheetsList.map(sheet => (
                              <option key={sheet.id} value={sheet.id}>{sheet.name} ({sheet.mimeType === 'text/csv' ? 'CSV' : 'Google Sheet'})</option>
                            ))
                          )}
                        </select>
                        <button
                          onClick={fetchResponseSheets}
                          disabled={isLoadingSheets}
                          className="p-1.5 border border-slate-200 rounded-xl hover:bg-slate-50 text-slate-600 transition-all shrink-0 cursor-pointer"
                          title="Actualizar lista de archivos"
                        >
                          <RefreshCw className={`w-4 h-4 ${isLoadingSheets ? 'animate-spin' : ''}`} />
                        </button>
                      </div>

                      <button
                        onClick={() => handleFetchAndParseSheet(selectedSheetId)}
                        disabled={isLoadingSheetDetails || !selectedSheetId}
                        className="w-full py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl transition-all disabled:opacity-50 cursor-pointer"
                      >
                        Analizar Archivo Seleccionado
                      </button>
                    </div>
                  </div>

                  {isLoadingSheetDetails && (
                    <div className="text-center py-10 bg-slate-50 border border-dashed border-slate-200 rounded-xl">
                      <RefreshCw className="w-7 h-7 animate-spin text-emerald-600 mx-auto mb-2" />
                      <p className="text-xs text-slate-500 font-semibold">Conectando y analizando Hoja de Cálculo...</p>
                      <p className="text-[10px] text-slate-400">Descargando celdas y mapeando columnas de incidencias</p>
                    </div>
                  )}

                  {/* Sheet parsed preview list */}
                  {sheetImportPreview.length > 0 && (
                    <div className="space-y-3 bg-slate-50/50 p-4 border border-slate-100 rounded-xl">
                      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                        <div>
                          <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 font-bold text-[10px] rounded-full uppercase">Mapeo Exitoso</span>
                          <h5 className="text-xs font-bold text-slate-800 mt-1">Vista Previa de Incidencias Detectadas ({sheetImportPreview.length})</h5>
                        </div>
                        <button
                          onClick={handleConfirmSheetImport}
                          className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 transition-all shadow-sm cursor-pointer shrink-0"
                        >
                          <Database className="w-4 h-4" />
                          <span>Guardar Incidencias Importadas</span>
                        </button>
                      </div>

                      <div className="border border-slate-200 rounded-xl overflow-hidden max-h-[300px] overflow-y-auto bg-white">
                        <table className="w-full text-xs text-left text-slate-600">
                          <thead className="bg-slate-50 text-[10px] font-bold text-slate-400 uppercase border-b border-slate-200">
                            <tr>
                              <th className="px-3 py-2">Equipo / Sistema</th>
                              <th className="px-3 py-2">Torre / Ubicación</th>
                              <th className="px-3 py-2">Falla Reportada</th>
                              <th className="px-3 py-2">Prioridad</th>
                              <th className="px-3 py-2">Fecha</th>
                              <th className="px-3 py-2">Reportado Por</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {sheetImportPreview.map((item, idx) => (
                              <tr key={item.id || idx} className="hover:bg-slate-50/50">
                                <td className="px-3 py-2.5 font-bold text-slate-800">
                                  {item.equipmentName}
                                </td>
                                <td className="px-3 py-2.5 font-medium text-slate-600">
                                  {item.towerName} <br />
                                  <span className="text-[10px] text-slate-400 font-medium">{item.locationDetails}</span>
                                </td>
                                <td className="px-3 py-2.5 text-slate-500 max-w-xs truncate" title={item.failureDescription}>
                                  {item.failureDescription}
                                </td>
                                <td className="px-3 py-2.5">
                                  <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase ${
                                    item.priority === 'critica'
                                      ? 'bg-red-100 text-red-800'
                                      : item.priority === 'alta'
                                      ? 'bg-orange-100 text-orange-800'
                                      : 'bg-blue-100 text-blue-800'
                                  }`}>
                                    {item.priority}
                                  </span>
                                </td>
                                <td className="px-3 py-2.5 text-slate-400 font-semibold text-[10px]">
                                  {item.createdDate}
                                </td>
                                <td className="px-3 py-2.5 text-slate-500 text-[11px] truncate" title={item.reportedBy}>
                                  {item.reportedBy}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {subTab === 'formats' && (
              <div className="space-y-6">
                {/* Intro Banner */}
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-1.5">
                  <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                    <Calendar className="w-4 h-4 text-emerald-600" />
                    Formatos de Control Histórico y Auditoría
                  </h3>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    Genere plantillas estructuradas de inspección y auditoría técnica de manera semanal o mensual. 
                    Al guardar un reporte, el sistema compilará de forma automática las métricas de tareas e incidencias activas 
                    en el periodo y lo archivará como un documento permanente (.md) en su Google Drive.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Weekly Format Card */}
                  <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
                    <div className="border-b border-slate-100 pb-2 flex justify-between items-center">
                      <span className="px-2.5 py-0.5 bg-blue-50 text-blue-700 font-bold text-[10px] rounded-full uppercase">
                        Formato Semanal
                      </span>
                      <span className="text-[11px] text-slate-400 font-medium">Control de Áreas Comunes</span>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-500 block uppercase">Semana de Reporte</label>
                        <input
                          type="number"
                          min="1"
                          max="53"
                          value={weeklyWeek}
                          onChange={(e) => setWeeklyWeek(parseInt(e.target.value) || 1)}
                          className="w-full px-3 py-1.5 border border-slate-200 rounded-xl text-xs font-semibold focus:ring-1 focus:ring-blue-600"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-500 block uppercase">Año</label>
                        <input
                          type="number"
                          value={weeklyYear}
                          onChange={(e) => setWeeklyYear(parseInt(e.target.value) || 2026)}
                          className="w-full px-3 py-1.5 border border-slate-200 rounded-xl text-xs font-semibold focus:ring-1 focus:ring-blue-600"
                        />
                      </div>
                    </div>

                    <div className="space-y-2.5">
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Checkpoints de Inspección Semanal</p>
                      
                      <label className="flex items-start gap-3 p-2 bg-slate-50 border border-slate-100 rounded-lg hover:bg-slate-100/50 cursor-pointer transition-all">
                        <input
                          type="checkbox"
                          checked={weeklyElevators}
                          onChange={(e) => setWeeklyElevators(e.target.checked)}
                          className="mt-0.5 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                        />
                        <div>
                          <p className="text-xs font-bold text-slate-700">Elevadores y Ascensores</p>
                          <p className="text-[10px] text-slate-400 font-medium">Inspección de cuartos de máquinas, botoneras y nivelación de cabinas.</p>
                        </div>
                      </label>

                      <label className="flex items-start gap-3 p-2 bg-slate-50 border border-slate-100 rounded-lg hover:bg-slate-100/50 cursor-pointer transition-all">
                        <input
                          type="checkbox"
                          checked={weeklyWaterPumps}
                          onChange={(e) => setWeeklyWaterPumps(e.target.checked)}
                          className="mt-0.5 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                        />
                        <div>
                          <p className="text-xs font-bold text-slate-700">Sistemas Hidroneumáticos y Bombas</p>
                          <p className="text-[10px] text-slate-400 font-medium">Lectura de presión en PSI, inspección de fugas en sellos y tanques de reserva.</p>
                        </div>
                      </label>

                      <label className="flex items-start gap-3 p-2 bg-slate-50 border border-slate-100 rounded-lg hover:bg-slate-100/50 cursor-pointer transition-all">
                        <input
                          type="checkbox"
                          checked={weeklyGenerators}
                          onChange={(e) => setWeeklyGenerators(e.target.checked)}
                          className="mt-0.5 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                        />
                        <div>
                          <p className="text-xs font-bold text-slate-700">Planta Eléctrica de Emergencia</p>
                          <p className="text-[10px] text-slate-400 font-medium">Prueba de arranque en vacío, nivel de combustible y carga de baterías.</p>
                        </div>
                      </label>

                      <label className="flex items-start gap-3 p-2 bg-slate-50 border border-slate-100 rounded-lg hover:bg-slate-100/50 cursor-pointer transition-all">
                        <input
                          type="checkbox"
                          checked={weeklyLighting}
                          onChange={(e) => setWeeklyLighting(e.target.checked)}
                          className="mt-0.5 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                        />
                        <div>
                          <p className="text-xs font-bold text-slate-700">Luminarias de Emergencia y Pasillos</p>
                          <p className="text-[10px] text-slate-400 font-medium">Inspección de lámparas en escaleras de evacuación y pasillos comunes.</p>
                        </div>
                      </label>

                      <label className="flex items-start gap-3 p-2 bg-slate-50 border border-slate-100 rounded-lg hover:bg-slate-100/50 cursor-pointer transition-all">
                        <input
                          type="checkbox"
                          checked={weeklySecurity}
                          onChange={(e) => setWeeklySecurity(e.target.checked)}
                          className="mt-0.5 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                        />
                        <div>
                          <p className="text-xs font-bold text-slate-700">Portones, Accesos y Cámaras</p>
                          <p className="text-[10px] text-slate-400 font-medium">Ajustes mecánicos de portones vehiculares y alineación de videovigilancia.</p>
                        </div>
                      </label>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-500 block uppercase">Notas de la Inspección Semanal</label>
                      <textarea
                        rows={3}
                        placeholder="Ej: Portón de Torre B requiere engrase. Todos los elevadores operan normalmente..."
                        value={weeklyNotes}
                        onChange={(e) => setWeeklyNotes(e.target.value)}
                        className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs placeholder:text-slate-300 focus:outline-none focus:ring-1 focus:ring-blue-600 bg-white text-slate-800"
                      />
                    </div>

                    <button
                      onClick={handleSaveWeeklyReportToDrive}
                      disabled={savingReport}
                      className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 shadow-sm transition-all disabled:opacity-50 cursor-pointer"
                    >
                      {savingReport ? (
                        <>
                          <RefreshCw className="w-4 h-4 animate-spin" />
                          <span>Guardando Reporte en Drive...</span>
                        </>
                      ) : (
                        <>
                          <Upload className="w-4 h-4" />
                          <span>Archivar Reporte Semanal en Google Drive</span>
                        </>
                      )}
                    </button>
                  </div>

                  {/* Monthly Format Card */}
                  <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
                    <div className="border-b border-slate-100 pb-2 flex justify-between items-center">
                      <span className="px-2.5 py-0.5 bg-emerald-50 text-emerald-700 font-bold text-[10px] rounded-full uppercase">
                        Formato Mensual
                      </span>
                      <span className="text-[11px] text-slate-400 font-medium">Auditoría Técnica Estratégica</span>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-500 block uppercase">Mes de Evaluación</label>
                        <select
                          value={monthlyMonth}
                          onChange={(e) => setMonthlyMonth(parseInt(e.target.value) || 1)}
                          className="w-full px-3 py-1.5 border border-slate-200 rounded-xl text-xs font-semibold focus:ring-1 focus:ring-blue-600 bg-white"
                        >
                          <option value="1">Enero</option>
                          <option value="2">Febrero</option>
                          <option value="3">Marzo</option>
                          <option value="4">Abril</option>
                          <option value="5">Mayo</option>
                          <option value="6">Junio</option>
                          <option value="7">Julio</option>
                          <option value="8">Agosto</option>
                          <option value="9">Septiembre</option>
                          <option value="10">Octubre</option>
                          <option value="11">Noviembre</option>
                          <option value="12">Diciembre</option>
                        </select>
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-500 block uppercase">Año</label>
                        <input
                          type="number"
                          value={monthlyYear}
                          onChange={(e) => setMonthlyYear(parseInt(e.target.value) || 2026)}
                          className="w-full px-3 py-1.5 border border-slate-200 rounded-xl text-xs font-semibold focus:ring-1 focus:ring-blue-600"
                        />
                      </div>
                    </div>

                    <div className="space-y-2.5">
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Auditoría y Certificaciones Mensuales</p>
                      
                      <label className="flex items-start gap-3 p-2 bg-slate-50 border border-slate-100 rounded-lg hover:bg-slate-100/50 cursor-pointer transition-all">
                        <input
                          type="checkbox"
                          checked={monthlyReserves}
                          onChange={(e) => setMonthlyReserves(e.target.checked)}
                          className="mt-0.5 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                        />
                        <div>
                          <p className="text-xs font-bold text-slate-700">Conciliación de Fondo de Reserva</p>
                          <p className="text-[10px] text-slate-400 font-medium">Revisión de aportes, cuotas de mantenimiento y reservas para mejoras edilicias.</p>
                        </div>
                      </label>

                      <label className="flex items-start gap-3 p-2 bg-slate-50 border border-slate-100 rounded-lg hover:bg-slate-100/50 cursor-pointer transition-all">
                        <input
                          type="checkbox"
                          checked={monthlyExtinguishers}
                          onChange={(e) => setMonthlyExtinguishers(e.target.checked)}
                          className="mt-0.5 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                        />
                        <div>
                          <p className="text-xs font-bold text-slate-700">Certificación de Extintores contra Incendios</p>
                          <p className="text-[10px] text-slate-400 font-medium">Inspección física de presión y fecha de recarga de extintores en todos los pisos.</p>
                        </div>
                      </label>

                      <label className="flex items-start gap-3 p-2 bg-slate-50 border border-slate-100 rounded-lg hover:bg-slate-100/50 cursor-pointer transition-all">
                        <input
                          type="checkbox"
                          checked={monthlySubstation}
                          onChange={(e) => setMonthlySubstation(e.target.checked)}
                          className="mt-0.5 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                        />
                        <div>
                          <p className="text-xs font-bold text-slate-700">Inspección de Subestación Eléctrica</p>
                          <p className="text-[10px] text-slate-400 font-medium">Revisión termográfica de transformadores y celdas de media tensión.</p>
                        </div>
                      </label>

                      <label className="flex items-start gap-3 p-2 bg-slate-50 border border-slate-100 rounded-lg hover:bg-slate-100/50 cursor-pointer transition-all">
                        <input
                          type="checkbox"
                          checked={monthlyElevatorCert}
                          onChange={(e) => setMonthlyElevatorCert(e.target.checked)}
                          className="mt-0.5 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                        />
                        <div>
                          <p className="text-xs font-bold text-slate-700">Certificación Mensual de Elevadores</p>
                          <p className="text-[10px] text-slate-400 font-medium">Suscripción de pólizas de seguridad y firmas de conformidad con la empresa técnica.</p>
                        </div>
                      </label>

                      <label className="flex items-start gap-3 p-2 bg-slate-50 border border-slate-100 rounded-lg hover:bg-slate-100/50 cursor-pointer transition-all">
                        <input
                          type="checkbox"
                          checked={monthlyPoolSanit}
                          onChange={(e) => setMonthlyPoolSanit(e.target.checked)}
                          className="mt-0.5 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                        />
                        <div>
                          <p className="text-xs font-bold text-slate-700">Sanitización y Cloro en Piscinas</p>
                          <p className="text-[10px] text-slate-400 font-medium">Mantenimiento de filtros, niveles químicos del agua y lavado de bordes.</p>
                        </div>
                      </label>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-500 block uppercase">Comentarios Ejecutivos de Auditoría</label>
                      <textarea
                        rows={3}
                        placeholder="Ej: Subestación inspeccionada de manera conforme. El fondo de reserva cuenta con el presupuesto programado..."
                        value={monthlyNotes}
                        onChange={(e) => setMonthlyNotes(e.target.value)}
                        className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs placeholder:text-slate-300 focus:outline-none focus:ring-1 focus:ring-blue-600 bg-white text-slate-800"
                      />
                    </div>

                    <button
                      onClick={handleSaveMonthlyReportToDrive}
                      disabled={savingReport}
                      className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 shadow-sm transition-all disabled:opacity-50 cursor-pointer"
                    >
                      {savingReport ? (
                        <>
                          <RefreshCw className="w-4 h-4 animate-spin" />
                          <span>Guardando Reporte en Drive...</span>
                        </>
                      ) : (
                        <>
                          <Upload className="w-4 h-4" />
                          <span>Archivar Reporte de Auditoría Mensual</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* Historical Archives List (Powered by Google Drive) */}
                <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
                  <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                    <div className="flex items-center gap-2">
                      <Database className="w-5 h-5 text-slate-700" />
                      <div>
                        <h4 className="text-sm font-bold text-slate-800">Control Histórico Registrado en Google Drive</h4>
                        <p className="text-[11px] text-slate-400 font-medium">Documentos oficiales de auditoría guardados de manera duradera.</p>
                      </div>
                    </div>
                    <button
                      onClick={fetchHistoryReportsFromDrive}
                      disabled={isLoadingHistory}
                      className="p-1.5 border border-slate-200 rounded-xl hover:bg-slate-50 text-slate-600 transition-all shrink-0 cursor-pointer"
                      title="Actualizar Archivos de Control Histórico"
                    >
                      <RefreshCw className={`w-4 h-4 ${isLoadingHistory ? 'animate-spin' : ''}`} />
                    </button>
                  </div>

                  {isLoadingHistory ? (
                    <div className="text-center py-12">
                      <RefreshCw className="w-7 h-7 animate-spin text-blue-600 mx-auto mb-2" />
                      <p className="text-xs text-slate-400 font-semibold">Cargando reportes guardados en Drive...</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {/* Weekly reports column */}
                      <div className="space-y-3">
                        <span className="text-xs font-bold text-slate-800 flex items-center gap-2 px-1">
                          <span className="w-2.5 h-2.5 bg-blue-500 rounded-full"></span>
                          Reportes Semanales ({historicalWeeklyFiles.length})
                        </span>
                        
                        <div className="border border-slate-100 rounded-xl divide-y divide-slate-100 overflow-hidden max-h-[250px] overflow-y-auto bg-slate-50/20">
                          {historicalWeeklyFiles.length === 0 ? (
                            <p className="p-4 text-center text-xs text-slate-400 font-semibold bg-slate-50/50">
                              No hay reportes semanales archivados aún.
                            </p>
                          ) : (
                            historicalWeeklyFiles.map(file => (
                              <div key={file.id} className="flex justify-between items-center p-3 hover:bg-slate-50/50 transition-colors bg-white">
                                <div className="space-y-0.5 truncate pr-2">
                                  <p className="text-xs font-bold text-slate-700 truncate" title={file.name}>{file.name}</p>
                                  <p className="text-[10px] text-slate-400 font-semibold">
                                    Creado: {new Date(file.createdTime || '').toLocaleString('es-ES', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                                  </p>
                                </div>
                                {file.webViewLink && (
                                  <a
                                    href={file.webViewLink}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="px-3 py-1 border border-blue-200 text-blue-700 hover:bg-blue-50 text-[10px] font-bold rounded-lg shrink-0 flex items-center gap-1 transition-all cursor-pointer"
                                  >
                                    <span>Ver</span>
                                    <ExternalLink className="w-3 h-3" />
                                  </a>
                                )}
                              </div>
                            ))
                          )}
                        </div>
                      </div>

                      {/* Monthly reports column */}
                      <div className="space-y-3">
                        <span className="text-xs font-bold text-slate-800 flex items-center gap-2 px-1">
                          <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full"></span>
                          Reportes Mensuales ({historicalMonthlyFiles.length})
                        </span>
                        
                        <div className="border border-slate-100 rounded-xl divide-y divide-slate-100 overflow-hidden max-h-[250px] overflow-y-auto bg-slate-50/20">
                          {historicalMonthlyFiles.length === 0 ? (
                            <p className="p-4 text-center text-xs text-slate-400 font-semibold bg-slate-50/50">
                              No hay reportes de auditoría mensual archivados aún.
                            </p>
                          ) : (
                            historicalMonthlyFiles.map(file => (
                              <div key={file.id} className="flex justify-between items-center p-3 hover:bg-slate-50/50 transition-colors bg-white">
                                <div className="space-y-0.5 truncate pr-2">
                                  <p className="text-xs font-bold text-slate-700 truncate" title={file.name}>{file.name}</p>
                                  <p className="text-[10px] text-slate-400 font-semibold">
                                    Creado: {new Date(file.createdTime || '').toLocaleString('es-ES', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                                  </p>
                                </div>
                                {file.webViewLink && (
                                  <a
                                    href={file.webViewLink}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="px-3 py-1 border border-emerald-200 text-emerald-700 hover:bg-emerald-50 text-[10px] font-bold rounded-lg shrink-0 flex items-center gap-1 transition-all cursor-pointer"
                                  >
                                    <span>Ver</span>
                                    <ExternalLink className="w-3 h-3" />
                                  </a>
                                )}
                              </div>
                            ))
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
