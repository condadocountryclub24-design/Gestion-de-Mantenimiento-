import React from 'react';
import {
  LayoutDashboard,
  CalendarDays,
  Camera,
  AlertOctagon,
  Users2,
  BarChartHorizontal,
  Link2,
  FileSpreadsheet,
  ShieldCheck,
  ClipboardCheck,
  HardDrive,
  Boxes
} from 'lucide-react';
import { UserRole } from '../types';

export type ActiveTab =
  | 'dashboard'
  | 'planner'
  | 'inventory'
  | 'audits'
  | 'photos'
  | 'failures'
  | 'suppliers'
  | 'gantt'
  | 'clickup'
  | 'reports'
  | 'workspace'
  | 'users';


interface SidebarProps {
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
  userRole: UserRole;
  activeFailuresCount: number;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onTabChange,
  userRole,
  activeFailuresCount
}) => {
  const menuItems: { id: ActiveTab; label: string; icon: React.FC<{ className?: string }>; badge?: number; roles: UserRole[] }[] = [
    {
      id: 'dashboard',
      label: 'Panel de Control',
      icon: LayoutDashboard,
      roles: ['admin', 'tecnico', 'proveedor', 'cliente']
    },
    {
      id: 'planner',
      label: 'Mantenimiento Mes a Mes',
      icon: CalendarDays,
      roles: ['admin', 'tecnico', 'proveedor', 'cliente']
    },
    {
      id: 'inventory',
      label: 'Inventario & Hoja de Vida',
      icon: Boxes,
      roles: ['admin', 'tecnico', 'proveedor', 'cliente']
    },
    {
      id: 'audits',
      label: 'Auditorías Aseo & Torres',

      icon: ClipboardCheck,
      roles: ['admin', 'tecnico', 'proveedor', 'cliente']
    },
    {
      id: 'photos',
      label: 'Informe Fotográfico',
      icon: Camera,
      roles: ['admin', 'tecnico', 'proveedor', 'cliente']
    },

    {
      id: 'failures',
      label: 'Registro de Fallas',
      icon: AlertOctagon,
      badge: activeFailuresCount,
      roles: ['admin', 'tecnico', 'proveedor', 'cliente']
    },
    {
      id: 'suppliers',
      label: 'Cronograma Proveedores',
      icon: Users2,
      roles: ['admin', 'tecnico', 'proveedor', 'cliente']
    },
    {
      id: 'gantt',
      label: 'Gantt Interactivo',
      icon: BarChartHorizontal,
      roles: ['admin', 'tecnico', 'proveedor', 'cliente']
    },
    {
      id: 'clickup',
      label: 'ClickUp & Calendar',
      icon: Link2,
      roles: ['admin', 'tecnico', 'proveedor', 'cliente']
    },
    {
      id: 'reports',
      label: 'Reportes PDF / Excel',
      icon: FileSpreadsheet,
      roles: ['admin', 'tecnico', 'proveedor', 'cliente']
    },
    {
      id: 'workspace',
      label: 'Google Workspace',
      icon: HardDrive,
      roles: ['admin', 'tecnico', 'proveedor', 'cliente']
    },
    {
      id: 'users',
      label: 'Gestión de Usuarios',
      icon: ShieldCheck,
      roles: ['admin']
    }
  ];

  return (
    <aside className="w-full md:w-64 bg-white border-r border-slate-200 flex-shrink-0 flex flex-col justify-between py-4 text-slate-700">
      <div className="px-3 space-y-1">
        <div className="px-3 py-2 text-[11px] font-bold tracking-wider text-slate-400 uppercase">
          Módulos Principales
        </div>
        {menuItems
          .filter((item) => item.roles.includes(userRole))
          .map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onTabChange(item.id)}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl font-semibold text-xs transition-all ${
                  isActive
                    ? 'bg-[#031430] text-white shadow-sm shadow-[#031430]/30'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <div className="flex items-center space-x-3">
                  <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                  <span>{item.label}</span>
                </div>
                {item.badge !== undefined && item.badge > 0 && (
                  <span
                    className={`px-1.5 py-0.5 text-[10px] font-bold rounded-full ${
                      isActive ? 'bg-white text-[#031430]' : 'bg-red-500 text-white'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
      </div>

      {/* Footer Info Box */}
      <div className="px-4 py-3 mx-3 bg-slate-50 rounded-xl border border-slate-200 text-xs">
        <p className="text-[11px] font-bold text-slate-800">Sincronización Activa</p>
        <p className="text-[10px] text-slate-500 mt-0.5 font-medium">Google Calendar & ClickUp API vinculadas en tiempo real.</p>
        <div className="mt-2 flex items-center gap-1.5 text-[10px] text-emerald-600 font-bold">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
          Sistema en Línea (36 Sistemas)
        </div>
      </div>
    </aside>
  );
};
