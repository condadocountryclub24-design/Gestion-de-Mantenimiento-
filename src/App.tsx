import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { Sidebar, ActiveTab } from './components/Sidebar';
import { DashboardView } from './components/DashboardView';
import { MaintenancePlannerView } from './components/MaintenancePlannerView';
import { AuditsView } from './components/AuditsView';
import { PhotoReportView } from './components/PhotoReportView';

import { FailureRegisterView } from './components/FailureRegisterView';
import { SupplierScheduleView } from './components/SupplierScheduleView';
import { GanttChartView } from './components/GanttChartView';
import { ClickUpIntegrationView } from './components/ClickUpIntegrationView';
import { ReportsView } from './components/ReportsView';
import { UserManagementView } from './components/UserManagementView';
import { GoogleWorkspaceView } from './components/GoogleWorkspaceView';
import { EquipmentInventoryView } from './components/EquipmentInventoryView';

import { CameraModal } from './components/CameraModal';
import { NewTaskModal } from './components/NewTaskModal';
import { NewFailureModal } from './components/NewFailureModal';
import { NewSupplierVisitModal } from './components/NewSupplierVisitModal';
import { QRCodeModal } from './components/QRCodeModal';
import { EquipmentModal } from './components/EquipmentModal';
import { UserRegistrationModal } from './components/UserRegistrationModal';
import { BackupDriveModal } from './components/BackupDriveModal';
import { FirebaseAuthModal } from './components/FirebaseAuthModal';
import { OfflineSyncBadge } from './components/OfflineSyncBadge';
import { enqueueOfflineAction, PendingOfflineAction } from './utils/offlineSync';

import { listenAuthState } from './lib/authService';
import {
  subscribeCollection,
  saveDocument,
  deleteDocument,
  clearCollection
} from './lib/firestoreService';

import { Trash2, Sparkles, RefreshCw } from 'lucide-react';

import {
  INITIAL_TOWERS,
  INITIAL_USERS,
  INITIAL_TASKS,
  INITIAL_FAILURES,
  INITIAL_SUPPLIER_VISITS,
  INITIAL_GANTT_ITEMS,
  INITIAL_CLICKUP_CONFIG,
  INITIAL_SYSTEM_ALERTS,
  INITIAL_METRICS,
  INITIAL_AUDITS
} from './data/initialData';

import { INITIAL_EQUIPMENT } from './data/initialEquipment';

import {
  Tower,
  User,
  MaintenanceTask,
  EquipmentFailure,
  SupplierVisit,
  GanttItem,
  ClickUpConfig,
  SystemAlert,
  PerformanceMetrics,
  MaintenancePhoto,
  UserRole,
  TowerAudit,
  EquipmentItem,
  EquipmentNote
} from './types';


import { syncTasksWithGoogleCalendar } from './utils/googleCalendar';

export default function App() {
  const [towers] = useState<Tower[]>(INITIAL_TOWERS);
  const [users, setUsers] = useState<User[]>(() => {
    const saved = localStorage.getItem('mpro_users');
    if (saved) {
      try {
        const parsed: User[] = JSON.parse(saved);
        const cleaned = parsed.filter(
          (u) => !['usr_tec_1', 'usr_tec_2', 'usr_prov_1', 'usr_client_1'].includes(u.id)
        );
        if (cleaned.length > 0) return cleaned;
      } catch {
        // fallback
      }
    }
    return INITIAL_USERS;
  });
  const [currentUser, setCurrentUser] = useState<User>(() => {
    const saved = localStorage.getItem('mpro_current_user');
    if (saved) {
      try {
        const parsed: User = JSON.parse(saved);
        if (!['usr_tec_1', 'usr_tec_2', 'usr_prov_1', 'usr_client_1'].includes(parsed.id)) {
          return parsed;
        }
      } catch {
        // fallback
      }
    }
    return INITIAL_USERS[0] || null;
  });
  const [selectedTowerId, setSelectedTowerId] = useState<string>(() => {
    return localStorage.getItem('mpro_selected_tower_id') || 'ALL';
  });
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');

  const [tasks, setTasks] = useState<MaintenanceTask[]>(() => {
    const saved = localStorage.getItem('mpro_tasks');
    return saved ? JSON.parse(saved) : INITIAL_TASKS;
  });
  const [failures, setFailures] = useState<EquipmentFailure[]>(() => {
    const saved = localStorage.getItem('mpro_failures');
    return saved ? JSON.parse(saved) : INITIAL_FAILURES;
  });
  const [supplierVisits, setSupplierVisits] = useState<SupplierVisit[]>(() => {
    const saved = localStorage.getItem('mpro_supplier_visits');
    return saved ? JSON.parse(saved) : INITIAL_SUPPLIER_VISITS;
  });
  const [ganttItems, setGanttItems] = useState<GanttItem[]>(() => {
    const saved = localStorage.getItem('mpro_gantt_items');
    return saved ? JSON.parse(saved) : INITIAL_GANTT_ITEMS;
  });
  const [clickupConfig, setClickupConfig] = useState<ClickUpConfig>(() => {
    const saved = localStorage.getItem('mpro_clickup_config');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (!parsed.apiToken || parsed.apiToken.includes('MOCK_CLICKUP_TOKEN')) {
          return { ...parsed, apiToken: 'pk_101125071_FUFRWPBRRWI8WZ9N4J1CPAHJ10BL2DJE', isConnected: true };
        }
        return parsed;
      } catch {
        // fallback
      }
    }
    return INITIAL_CLICKUP_CONFIG;
  });
  const [alerts, setAlerts] = useState<SystemAlert[]>(() => {
    const saved = localStorage.getItem('mpro_alerts');
    return saved ? JSON.parse(saved) : INITIAL_SYSTEM_ALERTS;
  });
  const [metrics, setMetrics] = useState<PerformanceMetrics>(INITIAL_METRICS);
  const [audits, setAudits] = useState<TowerAudit[]>(() => {
    const saved = localStorage.getItem('mpro_audits');
    return saved ? JSON.parse(saved) : INITIAL_AUDITS;
  });
  const [equipmentList, setEquipmentList] = useState<EquipmentItem[]>(() => {
    const saved = localStorage.getItem('mpro_equipment_inventory');
    return saved ? JSON.parse(saved) : INITIAL_EQUIPMENT;
  });

  // Sync to localStorage
  useEffect(() => {
    localStorage.setItem('mpro_users', JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('mpro_current_user', JSON.stringify(currentUser));
    }
  }, [currentUser]);

  useEffect(() => {
    localStorage.setItem('mpro_selected_tower_id', selectedTowerId);
  }, [selectedTowerId]);

  useEffect(() => {
    localStorage.setItem('mpro_tasks', JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    localStorage.setItem('mpro_failures', JSON.stringify(failures));
  }, [failures]);

  useEffect(() => {
    localStorage.setItem('mpro_supplier_visits', JSON.stringify(supplierVisits));
  }, [supplierVisits]);

  useEffect(() => {
    localStorage.setItem('mpro_gantt_items', JSON.stringify(ganttItems));
  }, [ganttItems]);

  useEffect(() => {
    localStorage.setItem('mpro_clickup_config', JSON.stringify(clickupConfig));
  }, [clickupConfig]);

  useEffect(() => {
    localStorage.setItem('mpro_alerts', JSON.stringify(alerts));
  }, [alerts]);

  useEffect(() => {
    localStorage.setItem('mpro_audits', JSON.stringify(audits));
  }, [audits]);

  useEffect(() => {
    localStorage.setItem('mpro_equipment_inventory', JSON.stringify(equipmentList));
  }, [equipmentList]);

  // Modals & QR State
  const [showNewTaskModal, setShowNewTaskModal] = useState(false);
  const [showNewFailureModal, setShowNewFailureModal] = useState(false);
  const [showNewSupplierVisitModal, setShowNewSupplierVisitModal] = useState(false);
  const [showQRModal, setShowQRModal] = useState(false);
  const [showEquipmentModal, setShowEquipmentModal] = useState(false);
  const [showRegisterModal, setShowRegisterModal] = useState(false);
  const [showBackupModal, setShowBackupModal] = useState(false);
  const [showFirebaseAuthModal, setShowFirebaseAuthModal] = useState(false);
  const [equipmentToEdit, setEquipmentToEdit] = useState<EquipmentItem | null>(null);

  // Firebase Auth State Listener
  // undefined = verificando sesión, null = sin sesión, string = uid de Firebase
  const [authUid, setAuthUid] = useState<string | null | undefined>(undefined);
  useEffect(() => {
    const unsubAuth = listenAuthState((appUser, fbUser) => {
      setAuthUid(fbUser ? fbUser.uid : null);
      if (appUser) {
        setCurrentUser(appUser);
      }
    });
    return () => unsubAuth();
  }, []);

  // Real-time Firestore Subscriptions (solo con sesión iniciada; las reglas lo exigen)
  useEffect(() => {
    if (!authUid) return;
    const unsubUsers = subscribeCollection<User>('users', (data) => {
      if (data && data.length > 0) setUsers(data);
    });
    const unsubTasks = subscribeCollection<MaintenanceTask>('tasks', (data) => {
      if (data && data.length > 0) setTasks(data);
    });
    const unsubFailures = subscribeCollection<EquipmentFailure>('failures', (data) => {
      if (data && data.length > 0) setFailures(data);
    });
    const unsubVisits = subscribeCollection<SupplierVisit>('supplierVisits', (data) => {
      if (data && data.length > 0) setSupplierVisits(data);
    });
    const unsubAudits = subscribeCollection<TowerAudit>('audits', (data) => {
      if (data && data.length > 0) setAudits(data);
    });
    const unsubEquipment = subscribeCollection<EquipmentItem>('equipmentList', (data) => {
      if (data && data.length > 0) setEquipmentList(data);
    });
    const unsubGantt = subscribeCollection<GanttItem>('ganttItems', (data) => {
      if (data && data.length > 0) setGanttItems(data);
    });

    return () => {
      unsubUsers();
      unsubTasks();
      unsubFailures();
      unsubVisits();
      unsubAudits();
      unsubEquipment();
      unsubGantt();
    };
  }, [authUid]);

  // Visible Towers based on Role & Assigned Towers
  const visibleTowers = React.useMemo(() => {
    if (!currentUser) return towers;
    if (
      currentUser.role === 'admin' &&
      (!currentUser.assignedTowers ||
        currentUser.assignedTowers.length === 0 ||
        currentUser.assignedTowers.includes('ALL'))
    ) {
      return towers;
    }
    if (
      currentUser.assignedTowers &&
      currentUser.assignedTowers.length > 0 &&
      !currentUser.assignedTowers.includes('ALL')
    ) {
      const assigned = towers.filter((t) => currentUser.assignedTowers?.includes(t.id));
      return assigned.length > 0 ? assigned : towers;
    }
    return towers;
  }, [towers, currentUser]);

  // Adjust selected tower if current selection is not visible to the logged-in user
  useEffect(() => {
    const allowedIds = visibleTowers.map((t) => t.id);
    if (selectedTowerId !== 'ALL' && !allowedIds.includes(selectedTowerId)) {
      if (allowedIds.length > 0) {
        setSelectedTowerId(allowedIds[0]);
      } else {
        setSelectedTowerId('ALL');
      }
    }
  }, [visibleTowers, selectedTowerId]);

  // Filter items according to visible towers and selected tower
  const allowedTowerIds = React.useMemo(() => visibleTowers.map((t) => t.id), [visibleTowers]);

  const filteredTasks = React.useMemo(() => {
    return tasks.filter((t) => {
      if (!allowedTowerIds.includes(t.towerId)) return false;
      if (selectedTowerId === 'ALL') return true;
      return t.towerId === selectedTowerId;
    });
  }, [tasks, allowedTowerIds, selectedTowerId]);

  const filteredFailures = React.useMemo(() => {
    return failures.filter((f) => {
      if (!allowedTowerIds.includes(f.towerId)) return false;
      if (selectedTowerId === 'ALL') return true;
      return f.towerId === selectedTowerId;
    });
  }, [failures, allowedTowerIds, selectedTowerId]);

  const filteredEquipmentList = React.useMemo(() => {
    return equipmentList.filter((e) => {
      if (!allowedTowerIds.includes(e.towerId)) return false;
      if (selectedTowerId === 'ALL') return true;
      return e.towerId === selectedTowerId;
    });
  }, [equipmentList, allowedTowerIds, selectedTowerId]);

  const filteredSupplierVisits = React.useMemo(() => {
    return supplierVisits.filter((v) => {
      if (!allowedTowerIds.includes(v.towerId)) return false;
      if (selectedTowerId === 'ALL') return true;
      return v.towerId === selectedTowerId;
    });
  }, [supplierVisits, allowedTowerIds, selectedTowerId]);

  const filteredAudits = React.useMemo(() => {
    return audits.filter((a) => {
      if (!allowedTowerIds.includes(a.towerId)) return false;
      if (selectedTowerId === 'ALL') return true;
      return a.towerId === selectedTowerId;
    });
  }, [audits, allowedTowerIds, selectedTowerId]);

  const handleRestoreBackup = (data: {
    tasks?: MaintenanceTask[];
    failures?: EquipmentFailure[];
    supplierVisits?: SupplierVisit[];
    audits?: TowerAudit[];
    equipmentList?: EquipmentItem[];
    ganttItems?: GanttItem[];
    users?: User[];
  }) => {
    if (data.tasks) setTasks(data.tasks);
    if (data.failures) setFailures(data.failures);
    if (data.supplierVisits) setSupplierVisits(data.supplierVisits);
    if (data.audits) setAudits(data.audits);
    if (data.equipmentList) setEquipmentList(data.equipmentList);
    if (data.ganttItems) setGanttItems(data.ganttItems);
    if (data.users) setUsers(data.users);
  };

  const handleRegisterUser = (newUser: User) => {
    setUsers((prev) => {
      const exists = prev.some((u) => u.email === newUser.email);
      if (exists) {
        return prev.map((u) => (u.email === newUser.email ? newUser : u));
      }
      return [...prev, newUser];
    });
    setCurrentUser(newUser);
    setShowRegisterModal(false);

    saveDocument('users', newUser).catch(console.error);

    const alertItem: SystemAlert = {
      id: `alt_reg_${Date.now()}`,
      type: 'visita_proveedor',
      title: 'Registro de Usuario Exitoso',
      message: `Bienvenido(a) ${newUser.name}. Registro completado y sesión activa.`,
      timestamp: new Date().toLocaleString('es-ES'),
      read: false,
      severity: 'info'
    };
    setAlerts((prev) => [alertItem, ...prev]);
  };

  const [qrPrefillFailure, setQrPrefillFailure] = useState<{ towerId: string; categoryKey: string; equipmentName: string } | null>(null);
  const [supplierVisitDefaultDate, setSupplierVisitDefaultDate] = useState<string | undefined>(undefined);
  const [photoCaptureTask, setPhotoCaptureTask] = useState<MaintenanceTask | null>(null);

  // Equipment Handlers
  const handleSaveEquipment = (equipment: EquipmentItem) => {
    setEquipmentList((prev) => {
      const exists = prev.some((e) => e.id === equipment.id);
      if (exists) {
        return prev.map((e) => (e.id === equipment.id ? equipment : e));
      }
      return [equipment, ...prev];
    });
    saveDocument('equipmentList', equipment).catch(console.error);
  };

  const handleDeleteEquipment = (equipmentId: string) => {
    if (confirm('¿Desea eliminar este equipo del inventario del PH?')) {
      setEquipmentList((prev) => prev.filter((e) => e.id !== equipmentId));
      deleteDocument('equipmentList', equipmentId).catch(console.error);
    }
  };

  const handleAddEquipmentNote = (equipmentId: string, note: EquipmentNote) => {
    setEquipmentList((prev) =>
      prev.map((e) => {
        if (e.id === equipmentId) {
          return {
            ...e,
            notes: [note, ...(e.notes || [])]
          };
        }
        return e;
      })
    );
  };

  const handleBulkImportEquipment = (newItems: EquipmentItem[]) => {
    setEquipmentList((prev) => [...newItems, ...prev]);
  };


  const [isSyncingClickUp, setIsSyncingClickUp] = useState(false);
  const [isAiDiagnosing, setIsAiDiagnosing] = useState(false);

  // Background Sync Processor
  const handleOfflineSyncAction = async (action: PendingOfflineAction): Promise<boolean> => {
    try {
      if (action.type === 'CREATE_FAILURE') {
        setFailures((prev) => [action.payload, ...prev]);
        return true;
      }
      if (action.type === 'COMPLETE_TASK') {
        setTasks((prev) =>
          prev.map((t) => (t.id === action.payload.taskId ? { ...t, status: 'completado', completedDate: action.payload.completedDate } : t))
        );
        return true;
      }
      if (action.type === 'ADD_TASK') {
        setTasks((prev) => [action.payload, ...prev]);
        return true;
      }
      if (action.type === 'ADD_SUPPLIER_VISIT') {
        setSupplierVisits((prev) => [action.payload, ...prev]);
        return true;
      }
      return true;
    } catch (err) {
      console.error('Error executing sync action:', err);
      return false;
    }
  };

  // CLEANUP / CLEAR ALL DEMO DATA
  const handleClearAllDemoData = () => {
    if (confirm('¿Vaciar todo el sistema para comenzar desde cero con sus propios datos? Esta acción eliminará los ejemplos cargados.')) {
      setTasks([]);
      setFailures([]);
      setSupplierVisits([]);
      setGanttItems([]);
      setAudits([]);
      setEquipmentList([]);
      localStorage.removeItem('mpro_equipment_inventory');
      setAlerts([

        {
          id: `alt_clean_${Date.now()}`,
          type: 'clickup_sync',
          title: 'Sistema Vacío Listo para Uso',
          message: 'Se borraron todos los registros de prueba. Puede comenzar a ingresar sus datos reales.',
          timestamp: new Date().toLocaleString('es-ES'),
          read: false,
          severity: 'info'
        }
      ]);
    }
  };

  // AUDITS HANDLERS
  const handleSaveAudit = (newAudit: TowerAudit) => {
    setAudits((prev) => [newAudit, ...prev]);
    saveDocument('audits', newAudit).catch(console.error);

    const auditAlert: SystemAlert = {
      id: `alt_${Date.now()}`,
      type: 'clickup_sync',
      title: `Auditoría Registrada: ${newAudit.towerName}`,
      message: `Auditoría realizada por ${newAudit.auditorName}. Calificación general: ${newAudit.scoreOverall}%.`,
      timestamp: new Date().toLocaleString('es-ES'),
      read: false,
      severity: 'info'
    };
    setAlerts((prev) => [auditAlert, ...prev]);
  };

  // TASKS CRUD HANDLERS
  const handleUpdateTaskStatus = (taskId: string, newStatus: MaintenanceTask['status']) => {
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id === taskId) {
          const updated = { ...t, status: newStatus };
          saveDocument('tasks', updated).catch(console.error);
          return updated;
        }
        return t;
      })
    );
  };

  const handleUpdateTask = (updatedTask: MaintenanceTask) => {
    setTasks((prev) => prev.map((t) => (t.id === updatedTask.id ? updatedTask : t)));
    saveDocument('tasks', updatedTask).catch(console.error);
  };

  const handleDeleteTask = (taskId: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== taskId));
    deleteDocument('tasks', taskId).catch(console.error);
  };

  const handleSavePhotoForTask = (photo: MaintenancePhoto) => {
    if (!photoCaptureTask) return;
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id === photoCaptureTask.id) {
          const updated = { ...t, photos: [...t.photos, photo] };
          saveDocument('tasks', updated).catch(console.error);
          return updated;
        }
        return t;
      })
    );
    setPhotoCaptureTask(null);
  };

  const handleSaveTask = (newTask: MaintenanceTask) => {
    setTasks((prev) => [newTask, ...prev]);
    saveDocument('tasks', newTask).catch(console.error);

    if (!navigator.onLine) {
      enqueueOfflineAction({
        type: 'ADD_TASK',
        payload: newTask,
        description: `Tarea registrada offline: ${newTask.title}`
      });
    }

    const newAlert: SystemAlert = {
      id: `alt_${Date.now()}`,
      type: 'clickup_sync',
      title: `Nueva Tarea Creada: ${newTask.title}`,
      message: `Asignada a ${newTask.assignedTo} para ${newTask.towerName}.`,
      timestamp: new Date().toLocaleString('es-ES'),
      read: false,
      severity: 'info'
    };
    setAlerts((prev) => [newAlert, ...prev]);
  };

  // FAILURES CRUD HANDLERS
  const handleSaveFailure = (newFailure: EquipmentFailure) => {
    setFailures((prev) => [newFailure, ...prev]);
    saveDocument('failures', newFailure).catch(console.error);

    if (!navigator.onLine) {
      enqueueOfflineAction({
        type: 'CREATE_FAILURE',
        payload: newFailure,
        description: `Falla registrada offline: ${newFailure.equipmentName}`
      });
    }

    const criticalAlert: SystemAlert = {
      id: `alt_${Date.now()}`,
      type: 'incidencia_critica',
      title: `¡ALERTA TÉCNICA! ${newFailure.equipmentName}`,
      message: `Inactividad iniciada en ${newFailure.towerName}. Prioridad: ${newFailure.priority.toUpperCase()}.`,
      timestamp: new Date().toLocaleString('es-ES'),
      read: false,
      severity: newFailure.priority === 'critica' ? 'alta' : 'media'
    };
    setAlerts((prev) => [criticalAlert, ...prev]);

    if (navigator.onLine) {
      fetch('/api/notifications/send-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          recipientEmail: currentUser.email,
          recipientName: currentUser.name,
          subject: `[ALERTA INCIDENCIA] ${newFailure.equipmentName} - ${newFailure.towerName}`,
          body: `Se ha registrado una nueva falla técnica: ${newFailure.failureDescription}`
        })
      }).catch(console.error);
    }
  };

  const handleUpdateFailureStatus = (
    failureId: string,
    status: EquipmentFailure['status'],
    resolutionDetails?: { rootCause?: string; preventivePlan?: string }
  ) => {
    setFailures((prev) =>
      prev.map((f) => {
        if (f.id === failureId) {
          const updated = {
            ...f,
            status,
            rootCause: resolutionDetails?.rootCause || f.rootCause,
            preventivePlan: resolutionDetails?.preventivePlan || f.preventivePlan,
            endTime: status === 'resuelta' ? new Date().toLocaleString('es-ES') : f.endTime
          };
          saveDocument('failures', updated).catch(console.error);
          return updated;
        }
        return f;
      })
    );
  };

  const handleUpdateFailure = (updatedFailure: EquipmentFailure) => {
    setFailures((prev) => prev.map((f) => (f.id === updatedFailure.id ? updatedFailure : f)));
    saveDocument('failures', updatedFailure).catch(console.error);
  };

  const handleDeleteFailure = (failureId: string) => {
    setFailures((prev) => prev.filter((f) => f.id !== failureId));
    deleteDocument('failures', failureId).catch(console.error);
  };

  const handleDiagnoseWithAI = async (failure: EquipmentFailure) => {
    setIsAiDiagnosing(true);
    try {
      const response = await fetch('/api/gemini/diagnose-failure', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          equipmentName: failure.equipmentName,
          categoryName: failure.categoryName,
          failureDescription: failure.failureDescription,
          towerName: failure.towerName
        })
      });
      const result = await response.json();
      if (result.success && result.data) {
        setFailures((prev) =>
          prev.map((f) =>
            f.id === failure.id
              ? {
                  ...f,
                  rootCause: result.data.rootCause || f.rootCause,
                  preventivePlan: result.data.preventivePlan || f.preventivePlan
                }
              : f
          )
        );
      }
    } catch (error) {
      console.error('Error in AI Diagnosis:', error);
    } finally {
      setIsAiDiagnosing(false);
    }
  };

  // SUPPLIER VISITS CRUD HANDLERS
  const handleSaveSupplierVisit = (newVisit: SupplierVisit) => {
    setSupplierVisits((prev) => [newVisit, ...prev]);
    saveDocument('supplierVisits', newVisit).catch(console.error);
  };

  const handleUpdateSupplierVisit = (updatedVisit: SupplierVisit) => {
    setSupplierVisits((prev) => prev.map((v) => (v.id === updatedVisit.id ? updatedVisit : v)));
    saveDocument('supplierVisits', updatedVisit).catch(console.error);
  };

  const handleDeleteSupplierVisit = (visitId: string) => {
    setSupplierVisits((prev) => prev.filter((v) => v.id !== visitId));
    deleteDocument('supplierVisits', visitId).catch(console.error);
  };

  const handleSendEmailNotification = async (visit: SupplierVisit) => {
    try {
      await fetch('/api/notifications/send-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          recipientEmail: visit.contactEmail,
          recipientName: visit.supplierName,
          subject: `[CONFIRMACIÓN DE VISITA] ${visit.serviceType} - ${visit.towerName}`,
          body: `Estimado(a) ${visit.supplierName},\n\nConfirmamos su visita de servicio para el ${visit.visitDate} a las ${visit.visitTime} en ${visit.towerName}.`
        })
      });

      setSupplierVisits((prev) =>
        prev.map((v) => {
          if (v.id === visit.id) {
            const updated = { ...v, emailNotificationSent: true };
            saveDocument('supplierVisits', updated).catch(console.error);
            return updated;
          }
          return v;
        })
      );

      const alertItem: SystemAlert = {
        id: `alt_${Date.now()}`,
        type: 'visita_proveedor',
        title: 'Notificación por Correo Enviada',
        message: `Correo despachado a ${visit.supplierName} (${visit.companyName}).`,
        timestamp: new Date().toLocaleString('es-ES'),
        read: false,
        severity: 'info'
      };
      setAlerts((prev) => [alertItem, ...prev]);
    } catch (err) {
      console.error('Email send error:', err);
    }
  };

  // GANTT CRUD HANDLERS
  const handleAddGanttItem = (newItem: GanttItem) => {
    setGanttItems((prev) => [newItem, ...prev]);
    saveDocument('ganttItems', newItem).catch(console.error);
  };

  const handleUpdateGanttItem = (updatedItem: GanttItem) => {
    setGanttItems((prev) => prev.map((g) => (g.id === updatedItem.id ? updatedItem : g)));
    saveDocument('ganttItems', updatedItem).catch(console.error);
  };

  const handleDeleteGanttItem = (itemId: string) => {
    setGanttItems((prev) => prev.filter((g) => g.id !== itemId));
    deleteDocument('ganttItems', itemId).catch(console.error);
  };

  const handleUpdateGanttProgress = (itemId: string, newProgress: number) => {
    setGanttItems((prev) =>
      prev.map((item) => {
        if (item.id === itemId) {
          const status =
            newProgress === 100
              ? 'completado'
              : newProgress > 40
              ? 'en_tiempo'
              : 'en_riesgo';
          const updated = { ...item, progress: newProgress, status };
          saveDocument('ganttItems', updated).catch(console.error);
          return updated;
        }
        return item;
      })
    );
  };

  // USERS CRUD HANDLERS
  const handleAddUser = (newUser: User) => {
    setUsers((prev) => [...prev, newUser]);
    saveDocument('users', newUser).catch(console.error);
  };

  const handleUpdateUser = (updatedUser: User) => {
    setUsers((prev) => prev.map((u) => (u.id === updatedUser.id ? updatedUser : u)));
    saveDocument('users', updatedUser).catch(console.error);
    if (currentUser.id === updatedUser.id) {
      setCurrentUser(updatedUser);
    }
  };

  const handleDeleteUser = (userId: string) => {
    if (users.length <= 1) {
      alert('Debe existir al menos un usuario registrado en la plataforma.');
      return;
    }
    setUsers((prev) => prev.filter((u) => u.id !== userId));
    deleteDocument('users', userId).catch(console.error);
    if (currentUser.id === userId) {
      setCurrentUser(users.find((u) => u.id !== userId) || users[0]);
    }
  };

  const handleUpdateUserRole = (userId: string, newRole: UserRole) => {
    setUsers((prev) =>
      prev.map((u) => {
        if (u.id === userId) {
          const updated = { ...u, role: newRole };
          saveDocument('users', updated).catch(console.error);
          return updated;
        }
        return u;
      })
    );
    if (currentUser.id === userId) {
      setCurrentUser((prev) => ({ ...prev, role: newRole }));
    }
  };

  // RECURRING AUTOMATION
  const handleAutomateRecurringTasks = () => {
    const newAutomatedTasks: MaintenanceTask[] = tasks.map((t, idx) => ({
      ...t,
      id: `tsk_auto_${Date.now()}_${idx}`,
      status: 'pendiente',
      scheduledDate: '2026-08-15',
      photos: []
    }));

    setTasks((prev) => [...newAutomatedTasks, ...prev]);

    const syncAlert: SystemAlert = {
      id: `alt_${Date.now()}`,
      type: 'clickup_sync',
      title: 'Automatización de Calendario Recurrente Exitosa',
      message: `Se crearon ${newAutomatedTasks.length} nuevas tareas preventivas para el próximo mes.`,
      timestamp: new Date().toLocaleString('es-ES'),
      read: false,
      severity: 'info'
    };
    setAlerts((prev) => [syncAlert, ...prev]);
  };

  const handleSyncClickUp = async () => {
    setIsSyncingClickUp(true);
    try {
      const response = await fetch('/api/clickup/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tasks,
          clickupToken: clickupConfig.apiToken,
          listId: clickupConfig.listId
        })
      });
      const data = await response.json();
      if (data.success) {
        setClickupConfig((prev) => ({
          ...prev,
          lastSyncTime: new Date().toLocaleString('es-ES')
        }));
      }
    } catch (err) {
      console.error('ClickUp Sync error:', err);
    } finally {
      setIsSyncingClickUp(false);
    }
  };

  const handleSyncGoogleCalendar = async () => {
    const result = await syncTasksWithGoogleCalendar(tasks);
    if (result.success) {
      const calAlert: SystemAlert = {
        id: `alt_${Date.now()}`,
        type: 'clickup_sync',
        title: 'Google Calendar Sincronizado',
        message: result.message,
        timestamp: new Date().toLocaleString('es-ES'),
        read: false,
        severity: 'info'
      };
      setAlerts((prev) => [calAlert, ...prev]);
    }
  };

  const handleMarkAlertRead = (id: string) => {
    setAlerts((prev) => prev.map((a) => (a.id === id ? { ...a, read: true } : a)));
  };

  const activeFailuresCount = failures.filter((f) => f.status !== 'resuelta').length;

  // Acceso obligatorio: sin sesión de Firebase no se muestra la app
  if (authUid === undefined) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 text-slate-300 text-sm">
        Verificando sesión…
      </div>
    );
  }
  if (authUid === null) {
    return (
      <div className="min-h-screen bg-slate-950">
        <FirebaseAuthModal
          towers={towers}
          users={users}
          currentUser={null}
          onClose={() => {}}
          onAuthSuccess={(user) => {
            setCurrentUser(user);
          }}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 flex flex-col font-sans selection:bg-blue-600 selection:text-white">
      {/* Top Navbar */}
      <Navbar
        towers={visibleTowers}
        selectedTowerId={selectedTowerId}
        onSelectTower={setSelectedTowerId}
        currentUser={currentUser}
        users={users}
        onSwitchUser={setCurrentUser}
        alerts={alerts}
        onMarkAlertRead={handleMarkAlertRead}
        clickupConfig={clickupConfig}
        onOpenNewFailure={() => {
          setQrPrefillFailure(null);
          setShowNewFailureModal(true);
        }}
        onOpenNewTask={() => setShowNewTaskModal(true)}
        onSyncClickUp={handleSyncClickUp}
        isSyncingClickUp={isSyncingClickUp}
        onOpenQRModal={() => setShowQRModal(true)}
        onOpenRegisterModal={() => setShowRegisterModal(true)}
        onOpenBackupModal={() => setShowBackupModal(true)}
        onOpenFirebaseAuthModal={() => setShowFirebaseAuthModal(true)}
      />

      {/* Subheader Toolbar with "Limpiar Sistema / Comenzar de Cero" Button */}
      <div className="bg-slate-100 border-b border-slate-200 px-4 py-2 flex justify-between items-center text-xs">
        <div className="flex items-center gap-2 text-slate-600 font-medium">
          <Sparkles className="w-3.5 h-3.5 text-blue-600" />
          <span>Modo de Configuración Activo - Condado Country Club</span>
        </div>

        <button
          onClick={handleClearAllDemoData}
          className="px-3 py-1 bg-white hover:bg-red-50 text-red-600 hover:text-red-700 text-xs font-bold rounded-lg border border-red-200 shadow-sm flex items-center gap-1.5 transition-all cursor-pointer"
          title="Borra todos los ejemplos para iniciar el sistema limpio"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>Vaciar Ejemplos / Iniciar Limpio</span>
        </button>
      </div>

      {/* Main Content Layout */}
      <div className="flex-1 flex flex-col md:flex-row max-w-7xl w-full mx-auto">
        <Sidebar
          activeTab={activeTab}
          onTabChange={setActiveTab}
          userRole={currentUser.role}
          activeFailuresCount={activeFailuresCount}
        />

        <main className="flex-1 p-4 sm:p-6 overflow-y-auto">
          {activeTab === 'dashboard' && (
            <DashboardView
              tasks={filteredTasks}
              failures={filteredFailures}
              visits={filteredSupplierVisits}
              metrics={metrics}
              towers={visibleTowers}
              selectedTowerId={selectedTowerId}
              equipmentList={filteredEquipmentList}
              onNavigateToTab={setActiveTab}
              onSendEmailNotification={handleSendEmailNotification}
            />
          )}

          {activeTab === 'planner' && (
            <MaintenancePlannerView
              tasks={filteredTasks}
              towers={visibleTowers}
              selectedTowerId={selectedTowerId}
              userRole={currentUser.role}
              onOpenNewTask={() => setShowNewTaskModal(true)}
              onUpdateTaskStatus={handleUpdateTaskStatus}
              onUpdateTask={handleUpdateTask}
              onDeleteTask={handleDeleteTask}
              onOpenPhotoCapture={(t) => setPhotoCaptureTask(t)}
              onAutomateRecurringTasks={handleAutomateRecurringTasks}
              onSyncGoogleCalendar={handleSyncGoogleCalendar}
            />
          )}

          {activeTab === 'inventory' && (
            <EquipmentInventoryView
              equipmentList={filteredEquipmentList}
              towers={visibleTowers}
              tasks={filteredTasks}
              failures={filteredFailures}
              visits={filteredSupplierVisits}
              selectedTowerId={selectedTowerId}
              onAddEquipment={() => {
                setEquipmentToEdit(null);
                setShowEquipmentModal(true);
              }}
              onEditEquipment={(equipment) => {
                setEquipmentToEdit(equipment);
                setShowEquipmentModal(true);
              }}
              onDeleteEquipment={handleDeleteEquipment}
              onAddEquipmentNote={handleAddEquipmentNote}
              onOpenNewFailureForEquipment={(towerId, categoryKey, equipmentName) => {
                setQrPrefillFailure({ towerId, categoryKey, equipmentName });
                setShowNewFailureModal(true);
              }}
              onOpenNewTaskForEquipment={() => {
                setShowNewTaskModal(true);
              }}
              onOpenQRModalForEquipment={() => {
                setShowQRModal(true);
              }}
              onBulkImportEquipment={handleBulkImportEquipment}
            />
          )}


          {activeTab === 'audits' && (
            <AuditsView
              audits={filteredAudits}
              towers={visibleTowers}
              selectedTowerId={selectedTowerId}
              onSaveAudit={handleSaveAudit}
            />
          )}

          {activeTab === 'photos' && (
            <PhotoReportView
              tasks={filteredTasks}
              towers={visibleTowers}
              selectedTowerId={selectedTowerId}
              onOpenPhotoCaptureForTask={(t) => setPhotoCaptureTask(t)}
            />
          )}

          {activeTab === 'failures' && (
            <FailureRegisterView
              failures={filteredFailures}
              towers={visibleTowers}
              selectedTowerId={selectedTowerId}
              userRole={currentUser.role}
              onOpenNewFailure={() => setShowNewFailureModal(true)}
              onUpdateFailureStatus={handleUpdateFailureStatus}
              onUpdateFailure={handleUpdateFailure}
              onDeleteFailure={handleDeleteFailure}
              onDiagnoseWithAI={handleDiagnoseWithAI}
              isAiDiagnosing={isAiDiagnosing}
            />
          )}

          {activeTab === 'suppliers' && (
            <SupplierScheduleView
              visits={filteredSupplierVisits}
              towers={visibleTowers}
              selectedTowerId={selectedTowerId}
              userRole={currentUser.role}
              onOpenNewVisitModal={(defaultDate) => {
                setSupplierVisitDefaultDate(defaultDate);
                setShowNewSupplierVisitModal(true);
              }}
              onSendEmailNotification={handleSendEmailNotification}
              onUpdateVisit={handleUpdateSupplierVisit}
              onDeleteVisit={handleDeleteSupplierVisit}
            />
          )}

          {activeTab === 'gantt' && (
            <GanttChartView
              ganttItems={ganttItems}
              towers={visibleTowers}
              selectedTowerId={selectedTowerId}
              onUpdateProgress={handleUpdateGanttProgress}
              onAddGanttItem={handleAddGanttItem}
              onUpdateGanttItem={handleUpdateGanttItem}
              onDeleteGanttItem={handleDeleteGanttItem}
            />
          )}

          {activeTab === 'clickup' && (
            <ClickUpIntegrationView
              clickupConfig={clickupConfig}
              onUpdateClickUpConfig={(newCfg) => setClickupConfig((prev) => ({ ...prev, ...newCfg }))}
              onSyncClickUp={handleSyncClickUp}
              isSyncingClickUp={isSyncingClickUp}
              onSyncGoogleCalendar={handleSyncGoogleCalendar}
              tasks={filteredTasks}
              visits={filteredSupplierVisits}
            />
          )}

          {activeTab === 'reports' && (
            <ReportsView
              tasks={filteredTasks}
              failures={filteredFailures}
              visits={filteredSupplierVisits}
              towers={visibleTowers}
              metrics={metrics}
              selectedTowerId={selectedTowerId}
              equipmentList={filteredEquipmentList}
            />
          )}

          {activeTab === 'workspace' && (
            <GoogleWorkspaceView
              tasks={filteredTasks}
              failures={filteredFailures}
              towers={visibleTowers}
              onImportFailures={(newFailures) => {
                setFailures((prev) => [...newFailures, ...prev]);
                const alertItem: SystemAlert = {
                  id: `alt_forms_${Date.now()}`,
                  type: 'incidencia_critica',
                  title: 'Importación Google Forms',
                  message: `Se importaron exitosamente ${newFailures.length} incidencias registradas por residentes.`,
                  timestamp: new Date().toLocaleString('es-ES'),
                  read: false,
                  severity: 'info'
                };
                setAlerts((prev) => [alertItem, ...prev]);
              }}
            />
          )}

          {activeTab === 'users' && (
            <UserManagementView
              users={users}
              towers={visibleTowers}
              onAddUser={handleAddUser}
              onUpdateUserRole={handleUpdateUserRole}
              onUpdateUser={handleUpdateUser}
              onDeleteUser={handleDeleteUser}
            />
          )}
        </main>
      </div>

      {/* Modals */}
      {photoCaptureTask && (
        <CameraModal
          task={photoCaptureTask}
          onClose={() => setPhotoCaptureTask(null)}
          onSavePhoto={handleSavePhotoForTask}
          technicianName={currentUser.name}
        />
      )}

      {showNewTaskModal && (
        <NewTaskModal
          towers={visibleTowers}
          onClose={() => setShowNewTaskModal(false)}
          onSaveTask={handleSaveTask}
        />
      )}

      {showNewFailureModal && (
        <NewFailureModal
          towers={visibleTowers}
          onClose={() => {
            setShowNewFailureModal(false);
            setQrPrefillFailure(null);
          }}
          onSaveFailure={handleSaveFailure}
          reportedByName={currentUser.name}
          initialTowerId={qrPrefillFailure?.towerId}
          initialCategoryKey={qrPrefillFailure?.categoryKey}
          initialEquipmentName={qrPrefillFailure?.equipmentName}
        />
      )}

      {showNewSupplierVisitModal && (
        <NewSupplierVisitModal
          towers={visibleTowers}
          defaultDate={supplierVisitDefaultDate}
          onClose={() => {
            setShowNewSupplierVisitModal(false);
            setSupplierVisitDefaultDate(undefined);
          }}
          onSaveVisit={handleSaveSupplierVisit}
        />
      )}

      {showQRModal && (
        <QRCodeModal
          towers={visibleTowers}
          tasks={filteredTasks}
          failures={filteredFailures}
          onClose={() => setShowQRModal(false)}
          onOpenNewFailureForEquipment={(towerId, categoryKey, equipmentName) => {
            setQrPrefillFailure({ towerId, categoryKey, equipmentName });
            setShowNewFailureModal(true);
          }}
          onOpenTaskForEquipment={() => {
            setActiveTab('planner');
          }}
        />
      )}

      {showEquipmentModal && (
        <EquipmentModal
          towers={visibleTowers}
          equipmentToEdit={equipmentToEdit}
          onClose={() => {
            setShowEquipmentModal(false);
            setEquipmentToEdit(null);
          }}
          onSaveEquipment={handleSaveEquipment}
          onDeleteEquipment={handleDeleteEquipment}
        />
      )}

      {showRegisterModal && (
        <UserRegistrationModal
          towers={visibleTowers}
          onClose={() => setShowRegisterModal(false)}
          onRegister={handleRegisterUser}
        />
      )}

      {showBackupModal && (
        <BackupDriveModal
          towers={towers}
          users={users}
          tasks={tasks}
          failures={failures}
          supplierVisits={supplierVisits}
          audits={audits}
          equipmentList={equipmentList}
          ganttItems={ganttItems}
          onClose={() => setShowBackupModal(false)}
          onRestoreBackup={handleRestoreBackup}
          onClearData={handleClearAllDemoData}
        />
      )}

      {showFirebaseAuthModal && (
        <FirebaseAuthModal
          towers={visibleTowers}
          users={users}
          currentUser={currentUser}
          onClose={() => setShowFirebaseAuthModal(false)}
          onAuthSuccess={(user) => {
            setCurrentUser(user);
            saveDocument('users', user).catch(console.error);
          }}
        />
      )}


      {/* Background Offline Sync Badge & Executor */}
      <OfflineSyncBadge onSyncAction={handleOfflineSyncAction} />
    </div>
  );
}
