import React, { useState, useEffect } from 'react';
import {
  Building2,
  Bell,
  UserCheck,
  Zap,
  PlusCircle,
  AlertTriangle,
  RefreshCw,
  CheckCircle2,
  Sliders,
  ShieldAlert,
  ChevronDown,
  Smartphone,
  Download,
  QrCode,
  UserPlus,
  HardDrive,
  ShieldCheck
} from 'lucide-react';
import { Tower, User, UserRole, SystemAlert, ClickUpConfig } from '../types';

interface NavbarProps {
  towers: Tower[];
  selectedTowerId: string;
  onSelectTower: (towerId: string) => void;
  currentUser: User;
  users: User[];
  onSwitchUser: (user: User) => void;
  alerts: SystemAlert[];
  onMarkAlertRead: (id: string) => void;
  clickupConfig: ClickUpConfig;
  onOpenNewFailure: () => void;
  onOpenNewTask: () => void;
  onSyncClickUp: () => void;
  isSyncingClickUp: boolean;
  onOpenQRModal?: () => void;
  onOpenRegisterModal?: () => void;
  onOpenBackupModal?: () => void;
  onOpenFirebaseAuthModal?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  towers,
  selectedTowerId,
  onSelectTower,
  currentUser,
  users,
  onSwitchUser,
  alerts,
  onMarkAlertRead,
  clickupConfig,
  onOpenNewFailure,
  onOpenNewTask,
  onSyncClickUp,
  isSyncingClickUp,
  onOpenQRModal,
  onOpenRegisterModal,
  onOpenBackupModal,
  onOpenFirebaseAuthModal
}) => {
  const [showRoleMenu, setShowRoleMenu] = useState(false);
  const [showAlertMenu, setShowAlertMenu] = useState(false);
  const [pwaPrompt, setPwaPrompt] = useState<any>(null);
  const [isPwaInstalled, setIsPwaInstalled] = useState(false);

  useEffect(() => {
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setPwaPrompt(e);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    if (window.matchMedia('(display-mode: standalone)').matches) {
      setIsPwaInstalled(true);
    }

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  const handleInstallPWA = async () => {
    if (pwaPrompt) {
      pwaPrompt.prompt();
      const { outcome } = await pwaPrompt.userChoice;
      if (outcome === 'accepted') {
        setIsPwaInstalled(true);
      }
      setPwaPrompt(null);
    } else {
      alert('Para instalar esta PWA en su dispositivo Móvil o Tablet:\n\n• En Android (Chrome): Toque los tres puntos arriba a la derecha y seleccione "Agregar a la pantalla principal".\n• En iPhone/iPad (Safari): Toque el botón Compartir y seleccione "Agregar a Inicio".');
    }
  };

  const unreadAlerts = alerts.filter((a) => !a.read);

  const getRoleBadgeColor = (role: UserRole) => {
    switch (role) {
      case 'admin':
        return 'bg-purple-100 text-purple-800 border-purple-300';
      case 'asistente':
        return 'bg-indigo-100 text-indigo-800 border-indigo-300';
      case 'tecnico':
        return 'bg-blue-100 text-blue-800 border-blue-300';
      case 'proveedor':
        return 'bg-amber-100 text-amber-800 border-amber-300';
      case 'cliente':
        return 'bg-emerald-100 text-emerald-800 border-emerald-300';
    }
  };

  const getRoleLabel = (role: UserRole) => {
    switch (role) {
      case 'admin':
        return 'Administración General PH';
      case 'asistente':
        return 'Asistente Administrativa de Torre';
      case 'tecnico':
        return 'Técnico de Mantenimiento';
      case 'proveedor':
        return 'Proveedor / Contratista';
      case 'cliente':
        return 'Cliente / Junta Directiva';
    }
  };

  return (
    <header className="bg-white border-b border-slate-200 text-slate-900 sticky top-0 z-40 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand Logo & Name */}
          <div className="flex items-center space-x-3">
            <div className="h-9 px-3.5 rounded-lg bg-[#031430] flex items-center justify-center shadow-sm border border-[#0d2345] shrink-0">
              <span className="font-serif text-white text-xs tracking-normal font-normal selection:bg-white/20 select-none">
                c<span className="relative inline-block">o<span className="absolute -top-0.5 left-1/2 -translate-x-1/2 w-1 h-1 bg-white rounded-full shadow-[0_0_2px_rgba(255,255,255,0.8)]"></span></span>untryclub
              </span>
            </div>
            <div className="flex flex-col justify-center">
              <h1 className="text-xs sm:text-sm font-bold tracking-tight text-[#031430] flex items-center gap-1.5 leading-none">
                Mantenimiento de Torres
                <span className="text-[8px] sm:text-[9px] bg-emerald-50 text-emerald-700 border border-emerald-200 px-1.5 py-0.5 rounded-full font-bold uppercase tracking-wider">
                  En Línea
                </span>
              </h1>
              <p className="text-[9px] sm:text-[10px] text-slate-500 font-bold uppercase tracking-wider mt-0.5">Condado Country Club</p>
            </div>
          </div>

          {/* Tower Selector Dropdown */}
          <div className="hidden md:flex items-center space-x-2 bg-slate-50 p-1.5 rounded-lg border border-slate-200">
            <Building2 className="w-4 h-4 text-blue-600 ml-1" />
            <span className="text-xs font-semibold text-slate-600">Torre:</span>
            <select
              value={selectedTowerId}
              onChange={(e) => onSelectTower(e.target.value)}
              className="bg-white text-slate-800 text-xs rounded-md px-2.5 py-1 border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer font-medium"
            >
              <option value="ALL">Todas las Torres y Áreas</option>
              {towers.map((tower) => (
                <option key={tower.id} value={tower.id}>
                  {tower.name} ({tower.code})
                </option>
              ))}
            </select>
          </div>

          {/* Action Buttons & Status Badges */}
          <div className="flex items-center space-x-3">
            {/* Firebase Auth Button */}
            {onOpenFirebaseAuthModal && (
              <button
                onClick={onOpenFirebaseAuthModal}
                className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-amber-500 hover:bg-amber-600 text-white transition-all cursor-pointer shadow-sm active:scale-95"
                title="Autenticación segura con Firebase Auth"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-white" />
                <span className="hidden sm:inline">Firebase Auth</span>
              </button>
            )}

            {/* Drive / Cloud Backup Button */}
            {onOpenBackupModal && (
              <button
                onClick={onOpenBackupModal}
                className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white transition-all cursor-pointer shadow-sm active:scale-95"
                title="Respaldar datos en la Nube y Google Drive"
              >
                <HardDrive className="w-3.5 h-3.5 text-white" />
                <span className="hidden sm:inline">Respaldo / Drive</span>
              </button>
            )}

            {/* QR Scanner / Generator Button */}
            {onOpenQRModal && (
              <button
                onClick={onOpenQRModal}
                className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-purple-600 hover:bg-purple-700 text-white transition-all cursor-pointer shadow-sm active:scale-95"
                title="Escanear o Generar Códigos QR de Equipos"
              >
                <QrCode className="w-3.5 h-3.5 text-white" />
                <span className="hidden sm:inline">Escanear QR</span>
              </button>
            )}

            {/* PWA App Install Button */}
            {!isPwaInstalled && (
              <button
                onClick={handleInstallPWA}
                className="flex items-center space-x-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold bg-purple-50 text-purple-700 border border-purple-200 hover:bg-purple-100 transition-all cursor-pointer shadow-sm"
                title="Instalar App en Celular o Tablet (PWA)"
              >
                <Smartphone className="w-3.5 h-3.5 text-purple-600" />
                <span className="hidden sm:inline">Instalar App</span>
              </button>
            )}

            {/* ClickUp Status Badge */}
            <button
              onClick={onSyncClickUp}
              disabled={isSyncingClickUp}
              className={`hidden lg:flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                clickupConfig.isConnected
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                  : 'bg-slate-100 text-slate-600 border-slate-300 hover:bg-slate-200'
              }`}
              title="Sincronizar tareas con ClickUp"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isSyncingClickUp ? 'animate-spin text-emerald-600' : ''}`} />
              <span>ClickUp: {clickupConfig.isConnected ? 'Sincronizado' : 'Desconectado'}</span>
            </button>

            {/* Quick Actions (only for tech/admin) */}
            {currentUser.role !== 'cliente' && (
              <div className="flex items-center space-x-2">
                <button
                  onClick={onOpenNewFailure}
                  className="bg-red-600 hover:bg-red-700 text-white px-3 py-1.5 rounded-lg text-xs font-medium flex items-center space-x-1 shadow-sm transition-all active:scale-95"
                >
                  <ShieldAlert className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Reportar Falla</span>
                </button>
                <button
                  onClick={onOpenNewTask}
                  className="bg-[#031430] hover:bg-[#0c234a] text-white px-3 py-1.5 rounded-lg text-xs font-medium flex items-center space-x-1 shadow-sm transition-all active:scale-95"
                >
                  <PlusCircle className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Nueva Tarea</span>
                </button>
              </div>
            )}

            {/* Alerts Dropdown */}
            <div className="relative">
              <button
                onClick={() => setShowAlertMenu(!showAlertMenu)}
                className="p-2 rounded-lg bg-slate-100 text-slate-700 hover:text-slate-900 hover:bg-slate-200 relative transition-all border border-slate-200"
              >
                <Bell className="w-4 h-4" />
                {unreadAlerts.length > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-600 text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                    {unreadAlerts.length}
                  </span>
                )}
              </button>

              {showAlertMenu && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white border border-slate-200 rounded-xl shadow-xl z-50 overflow-hidden text-slate-800">
                  <div className="p-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                      <Bell className="w-3.5 h-3.5 text-blue-600" />
                      Alertas del Sistema ({unreadAlerts.length} sin leer)
                    </span>
                  </div>
                  <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
                    {alerts.length === 0 ? (
                      <p className="p-4 text-xs text-slate-500 text-center">No hay alertas registradas.</p>
                    ) : (
                      alerts.map((alert) => (
                        <div
                          key={alert.id}
                          className={`p-3 text-xs transition-colors ${
                            alert.read ? 'bg-slate-50/50 text-slate-500' : 'bg-white text-slate-800 font-medium'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex items-center gap-1.5">
                              {alert.severity === 'alta' ? (
                                <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
                              ) : (
                                <Bell className="w-4 h-4 text-blue-600 shrink-0" />
                              )}
                              <span className="font-bold text-slate-900">{alert.title}</span>
                            </div>
                            {!alert.read && (
                              <button
                                onClick={() => onMarkAlertRead(alert.id)}
                                className="text-[10px] text-blue-600 hover:underline shrink-0 font-semibold"
                              >
                                Marcar leída
                              </button>
                            )}
                          </div>
                          <p className="mt-1 text-slate-600 text-[11px] leading-relaxed">{alert.message}</p>
                          <span className="mt-1.5 block text-[10px] text-slate-400">{alert.timestamp}</span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Role / User Switcher */}
            <div className="relative">
              <button
                onClick={() => setShowRoleMenu(!showRoleMenu)}
                className="flex items-center space-x-2 p-1.5 rounded-lg bg-slate-50 border border-slate-200 hover:bg-slate-100 transition-all text-left"
              >
                <img
                  src={currentUser.avatar}
                  alt={currentUser.name}
                  className="w-7 h-7 rounded-full object-cover border border-slate-300"
                />
                <div className="hidden xl:block text-left">
                  <p className="text-xs font-bold text-slate-800 leading-tight">{currentUser.name}</p>
                  <p className="text-[10px] text-blue-600 font-medium">{getRoleLabel(currentUser.role)}</p>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-slate-500" />
              </button>

              {showRoleMenu && (
                <div className="absolute right-0 mt-2 w-72 bg-white border border-slate-200 rounded-xl shadow-2xl z-50 p-2 text-slate-800">
                  <div className="px-3 py-2 border-b border-slate-100 mb-1">
                    <p className="text-xs font-bold text-slate-900">Cambiar Rol / Perfil de Prueba</p>
                    <p className="text-[10px] text-slate-500">Permite probar la interfaz según el nivel de acceso.</p>
                  </div>
                  <div className="space-y-1">
                    {users.map((u) => (
                      <button
                        key={u.id}
                        onClick={() => {
                          onSwitchUser(u);
                          setShowRoleMenu(false);
                        }}
                        className={`w-full flex items-center space-x-2.5 px-2.5 py-2 rounded-lg text-left transition-colors ${
                          currentUser.id === u.id
                            ? 'bg-blue-50 text-blue-800 font-semibold border border-blue-200'
                            : 'hover:bg-slate-100 text-slate-700'
                        }`}
                      >
                        <img src={u.avatar} alt={u.name} className="w-6 h-6 rounded-full object-cover" />
                        <div className="flex-1 overflow-hidden">
                          <p className="text-xs font-semibold text-slate-900 truncate">{u.name}</p>
                          <span
                            className={`inline-block px-1.5 py-0.2 text-[9px] font-semibold rounded border ${getRoleBadgeColor(
                              u.role
                            )}`}
                          >
                            {getRoleLabel(u.role)}
                          </span>
                        </div>
                        {currentUser.id === u.id && <CheckCircle2 className="w-4 h-4 text-blue-600" />}
                      </button>
                    ))}
                  </div>

                  {onOpenRegisterModal && (
                    <div className="pt-2 mt-2 border-t border-slate-100">
                      <button
                        onClick={() => {
                          setShowRoleMenu(false);
                          onOpenRegisterModal();
                        }}
                        className="w-full flex items-center justify-center space-x-2 px-3 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-xs font-bold transition-all shadow-sm cursor-pointer"
                      >
                        <UserPlus className="w-4 h-4" />
                        <span>Registrar Nuevo Usuario</span>
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};
