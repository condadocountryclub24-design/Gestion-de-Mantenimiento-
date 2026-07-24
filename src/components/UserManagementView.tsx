import React, { useState } from 'react';
import {
  ShieldCheck,
  UserPlus,
  Key,
  Users,
  CheckCircle2,
  Lock,
  Building2,
  Pencil,
  Trash2,
  Camera,
  Upload,
  Image,
  Sparkles
} from 'lucide-react';
import { User, UserRole, Tower } from '../types';

interface UserManagementViewProps {
  users: User[];
  towers: Tower[];
  onAddUser: (newUser: User) => void;
  onUpdateUserRole: (userId: string, newRole: UserRole) => void;
  onUpdateUser?: (updatedUser: User) => void;
  onDeleteUser?: (userId: string) => void;
}

// Preset Avatars & Vector Icon Badges
const PRESET_AVATARS = [
  {
    id: 'icon_hard_hat',
    label: 'Técnico Campo',
    url: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=150&auto=format&fit=crop&q=80'
  },
  {
    id: 'icon_engineer',
    label: 'Ingeniero',
    url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'
  },
  {
    id: 'icon_executive',
    label: 'Administrador',
    url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80'
  },
  {
    id: 'icon_tech_female',
    label: 'Supervisora',
    url: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80'
  },
  {
    id: 'icon_supplier',
    label: 'Contratista',
    url: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=150&auto=format&fit=crop&q=80'
  },
  {
    id: 'icon_resident',
    label: 'Junta PH',
    url: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80'
  },
  // Vector Graphic Icon Avatars (SVG Data URLs)
  {
    id: 'svg_shield',
    label: 'Escudo Admin',
    url: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100"><rect width="100" height="100" rx="50" fill="%237c3aed"/><path d="M50 22 L75 32 V52 C75 68 50 80 50 80 C50 80 25 68 25 52 V32 Z" fill="none" stroke="%23ffffff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><path d="M42 50 L48 56 L60 44" fill="none" stroke="%23ffffff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  },
  {
    id: 'svg_wrench',
    label: 'Llave Técnica',
    url: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100"><rect width="100" height="100" rx="50" fill="%232563eb"/><path d="M65 25 C58 20 48 22 43 28 L22 49 C18 53 18 59 22 63 L27 68 C31 72 37 72 41 68 L62 47 C68 42 70 32 65 25 Z" fill="none" stroke="%23ffffff" stroke-width="6" stroke-linecap="round"/><circle cx="30" cy="70" r="4" fill="%23ffffff"/></svg>'
  },
  {
    id: 'svg_hardhat',
    label: 'Casco Obra',
    url: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100"><rect width="100" height="100" rx="50" fill="%23d97706"/><path d="M25 62 H75 V55 C75 38 64 25 50 25 C36 25 25 38 25 55 Z" fill="%23ffffff"/><rect x="20" y="62" width="60" height="8" rx="4" fill="%23ffffff"/><rect x="46" y="25" width="8" height="30" rx="3" fill="%23f59e0b"/></svg>'
  },
  {
    id: 'svg_building',
    label: 'Torre PH',
    url: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100"><rect width="100" height="100" rx="50" fill="%23059669"/><rect x="30" y="25" width="40" height="55" rx="3" fill="none" stroke="%23ffffff" stroke-width="6"/><path d="M40 38 H46 M54 38 H60 M40 50 H46 M54 50 H60 M40 62 H46 M54 62 H60" stroke="%23ffffff" stroke-width="5" stroke-linecap="round"/></svg>'
  }
];

interface AvatarPickerProps {
  currentAvatar?: string;
  onSelectAvatar: (avatarUrl: string) => void;
}

const AvatarPicker: React.FC<AvatarPickerProps> = ({ currentAvatar, onSelectAvatar }) => {
  const [customUrl, setCustomUrl] = useState('');
  const [activeTab, setActiveTab] = useState<'presets' | 'upload' | 'url'>('presets');

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          onSelectAvatar(reader.result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="space-y-3 bg-slate-50 p-3.5 rounded-xl border border-slate-200">
      <div className="flex items-center justify-between">
        <label className="block text-xs font-bold text-slate-700">Foto o Ícono de Perfil</label>
        <div className="flex items-center gap-1 bg-white p-0.5 rounded-lg border border-slate-200 text-[10px] font-bold text-slate-600">
          <button
            type="button"
            onClick={() => setActiveTab('presets')}
            className={`px-2 py-0.5 rounded transition-colors ${activeTab === 'presets' ? 'bg-purple-600 text-white' : 'hover:bg-slate-100'}`}
          >
            Galería / Íconos
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('upload')}
            className={`px-2 py-0.5 rounded transition-colors ${activeTab === 'upload' ? 'bg-purple-600 text-white' : 'hover:bg-slate-100'}`}
          >
            Subir Archivo
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('url')}
            className={`px-2 py-0.5 rounded transition-colors ${activeTab === 'url' ? 'bg-purple-600 text-white' : 'hover:bg-slate-100'}`}
          >
            Enlace URL
          </button>
        </div>
      </div>

      {/* Current Preview */}
      <div className="flex items-center gap-3 bg-white p-2.5 rounded-lg border border-slate-200 shadow-sm">
        <img
          src={currentAvatar || PRESET_AVATARS[0].url}
          alt="Vista Previa"
          className="w-12 h-12 rounded-full object-cover border-2 border-purple-500 shadow-sm shrink-0"
        />
        <div className="text-xs">
          <span className="font-bold text-slate-800 block">Avatar Seleccionado</span>
          <span className="text-[10px] text-slate-500 font-medium">
            {currentAvatar?.startsWith('data:image/svg')
              ? 'Ícono Vectorial de la Plataforma'
              : currentAvatar?.startsWith('data:image/')
              ? 'Foto Subida Localmente'
              : 'Fotografía Externa / Preset'}
          </span>
        </div>
      </div>

      {/* Tab 1: Presets Gallery */}
      {activeTab === 'presets' && (
        <div className="grid grid-cols-5 gap-2 pt-1 max-h-36 overflow-y-auto pr-1">
          {PRESET_AVATARS.map((p) => {
            const isSelected = currentAvatar === p.url;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => onSelectAvatar(p.url)}
                className={`relative group rounded-xl p-1.5 border-2 transition-all flex flex-col items-center justify-center cursor-pointer ${
                  isSelected ? 'border-purple-600 bg-purple-50 shadow-md scale-105' : 'border-slate-200 bg-white hover:border-purple-300'
                }`}
                title={p.label}
              >
                <img src={p.url} alt={p.label} className="w-8 h-8 rounded-full object-cover" />
                <span className="text-[9px] font-bold text-slate-600 mt-1 truncate max-w-full">{p.label}</span>
                {isSelected && (
                  <span className="absolute -top-1 -right-1 bg-purple-600 text-white rounded-full p-0.5">
                    <CheckCircle2 className="w-3 h-3" />
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}

      {/* Tab 2: Local File Upload */}
      {activeTab === 'upload' && (
        <div className="pt-1">
          <label className="flex flex-col items-center justify-center border-2 border-dashed border-purple-300 hover:border-purple-500 bg-white p-3.5 rounded-xl cursor-pointer transition-colors group">
            <Upload className="w-5 h-5 text-purple-600 mb-1 group-hover:scale-110 transition-transform" />
            <span className="text-xs font-bold text-slate-700">Seleccionar imagen desde tu equipo</span>
            <span className="text-[10px] text-slate-400">Archivos JPG, PNG, WEBP o SVG</span>
            <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
          </label>
        </div>
      )}

      {/* Tab 3: Custom URL */}
      {activeTab === 'url' && (
        <div className="flex gap-2 pt-1">
          <input
            type="url"
            value={customUrl}
            onChange={(e) => setCustomUrl(e.target.value)}
            placeholder="https://ejemplo.com/foto.jpg"
            className="flex-1 bg-white border border-slate-300 text-xs rounded-lg p-2 text-slate-800"
          />
          <button
            type="button"
            onClick={() => {
              if (customUrl.trim()) {
                onSelectAvatar(customUrl.trim());
              }
            }}
            className="px-3 py-1.5 bg-purple-600 text-white font-bold text-xs rounded-lg hover:bg-purple-700"
          >
            Aplicar
          </button>
        </div>
      )}
    </div>
  );
};

export const UserManagementView: React.FC<UserManagementViewProps> = ({
  users,
  towers,
  onAddUser,
  onUpdateUserRole,
  onUpdateUser,
  onDeleteUser
}) => {
  const [showAddUserModal, setShowAddUserModal] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [quickAvatarUser, setQuickAvatarUser] = useState<User | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // New user form state
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newRole, setNewRole] = useState<UserRole>('tecnico');
  const [newCompany, setNewCompany] = useState('');
  const [newAvatar, setNewAvatar] = useState(PRESET_AVATARS[0].url);

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName || !newEmail) return;

    const userObj: User = {
      id: `usr_${Date.now()}`,
      name: newName,
      email: newEmail,
      role: newRole,
      company: newCompany || 'Condado Country Club',
      assignedTowers: towers.map((t) => t.id),
      avatar: newAvatar || PRESET_AVATARS[0].url
    };

    onAddUser(userObj);
    setShowAddUserModal(false);
    setNewName('');
    setNewEmail('');
    setNewCompany('');
    setNewAvatar(PRESET_AVATARS[0].url);
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser || !onUpdateUser) return;
    onUpdateUser(editingUser);
    setEditingUser(null);
  };

  const getRoleBadge = (role: UserRole) => {
    switch (role) {
      case 'admin':
        return 'bg-purple-50 text-purple-700 border-purple-200';
      case 'tecnico':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'proveedor':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'cliente':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-5 rounded-xl border border-slate-200 shadow-sm text-slate-900">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-purple-600" />
            Sistema de Gestión de Usuarios y Niveles de Acceso (RBAC)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Definición y edición de roles para Administradores de Torre, Técnicos de Campo, Proveedores Externos y Junta Directiva.
          </p>
        </div>

        <button
          onClick={() => setShowAddUserModal(true)}
          className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white text-xs font-semibold rounded-lg shadow-md transition-all flex items-center gap-1.5 self-start md:self-auto"
        >
          <UserPlus className="w-4 h-4" />
          Registrar Nuevo Usuario
        </button>
      </div>

      {/* Role Permission Matrix Card */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-1">
          <span className="px-2 py-0.5 text-[10px] font-bold bg-purple-50 text-purple-700 rounded border border-purple-200">
            Administrador
          </span>
          <p className="text-xs font-bold text-slate-900 mt-2">Acceso Total</p>
          <p className="text-[11px] text-slate-500 font-medium">Creación, edición, borrado, sincronización ClickUp y gestión de usuarios.</p>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-1">
          <span className="px-2 py-0.5 text-[10px] font-bold bg-blue-50 text-blue-700 rounded border border-blue-200">
            Técnico de Campo
          </span>
          <p className="text-xs font-bold text-slate-900 mt-2">Operativo</p>
          <p className="text-[11px] text-slate-500 font-medium">Ejecución de tareas, captura de fotos antes/después y reporte de fallas.</p>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-1">
          <span className="px-2 py-0.5 text-[10px] font-bold bg-amber-50 text-amber-700 rounded border border-amber-200">
            Proveedor / Contratista
          </span>
          <p className="text-xs font-bold text-slate-900 mt-2">Especializado</p>
          <p className="text-[11px] text-slate-500 font-medium">Consulta de cronograma de visitas, actualización de servicio asignado.</p>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-1">
          <span className="px-2 py-0.5 text-[10px] font-bold bg-emerald-50 text-emerald-700 rounded border border-emerald-200">
            Cliente / Junta
          </span>
          <p className="text-xs font-bold text-slate-900 mt-2">Lectura & Reportes</p>
          <p className="text-[11px] text-slate-500 font-medium">Visualización de panel ejecutivo, informe fotográfico y descarga de PDF.</p>
        </div>
      </div>

      {/* Users Table */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-4 text-slate-900">
        <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
          <Users className="w-4 h-4 text-purple-600" />
          Directorio de Usuarios Registrados ({users.length})
        </h3>

        <div className="space-y-2">
          {users.map((u) => (
            <div
              key={u.id}
              className="p-4 bg-slate-50 rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:border-slate-300 transition-all"
            >
              <div className="flex items-center space-x-3">
                <div className="relative group cursor-pointer" onClick={() => setQuickAvatarUser(u)} title="Haga clic para cambiar foto o ícono">
                  <img src={u.avatar} alt={u.name} className="w-11 h-11 rounded-full object-cover border-2 border-slate-300 group-hover:border-purple-600 transition-colors" />
                  <div className="absolute inset-0 bg-slate-900/40 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <Camera className="w-4 h-4 text-white drop-shadow" />
                  </div>
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-900">{u.name}</span>
                    <span className={`px-2 py-0.5 text-[10px] font-bold rounded border uppercase ${getRoleBadge(u.role)}`}>
                      {u.role}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 font-medium">{u.email} • {u.company || 'Condado Country Club'}</p>
                </div>
              </div>

              {/* Actions & Role Switcher */}
              <div className="flex items-center gap-2">
                <span className="text-[11px] text-slate-500 font-medium">Rol:</span>
                <select
                  value={u.role}
                  onChange={(e) => onUpdateUserRole(u.id, e.target.value as UserRole)}
                  className="bg-white border border-slate-300 text-xs text-slate-800 rounded-lg px-2.5 py-1 focus:outline-none focus:ring-2 focus:ring-purple-500 font-medium cursor-pointer shadow-sm"
                >
                  <option value="admin">Administrador</option>
                  <option value="tecnico">Técnico</option>
                  <option value="proveedor">Proveedor</option>
                  <option value="cliente">Cliente / Junta</option>
                </select>

                <button
                  onClick={() => setEditingUser(u)}
                  className="p-1.5 text-slate-500 hover:text-purple-600 hover:bg-slate-200 rounded-lg transition-colors"
                  title="Editar Usuario"
                >
                  <Pencil className="w-4 h-4" />
                </button>

                {onDeleteUser && (
                  <button
                    onClick={() => {
                      if (confirm(`¿Borrar el usuario ${u.name}?`)) {
                        onDeleteUser(u.id);
                      }
                    }}
                    className="p-1.5 text-slate-500 hover:text-red-600 hover:bg-slate-200 rounded-lg transition-colors"
                    title="Eliminar Usuario"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Official Tower Accounts Panel */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-4 text-slate-900">
        <div>
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <Building2 className="w-4 h-4 text-purple-600" />
            Cuentas Oficiales de Acceso por Torres y Operaciones
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Estas cuentas de correo representan los accesos estandarizados de administración y operaciones del condominio <strong>PH Condado Country Club</strong>. Todas están configuradas con la clave maestra unificada para simplificar el ingreso del equipo técnico y administrativo.
          </p>
        </div>

        <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
            <Lock className="w-4 h-4 text-slate-500 shrink-0" />
            <span>Contraseña Maestra Compartida:</span>
            <span className="font-mono bg-white border border-slate-200 px-2 py-0.5 rounded text-purple-700 font-bold">Condado2026</span>
          </div>
          <button
            type="button"
            onClick={() => handleCopyToClipboard('Condado2026', 'master_pwd')}
            className={`px-3 py-1.5 text-xs font-bold rounded-lg border transition-all flex items-center gap-1 shrink-0 ${
              copiedId === 'master_pwd'
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                : 'bg-white hover:bg-slate-100 text-slate-700 border-slate-200'
            }`}
          >
            {copiedId === 'master_pwd' ? (
              <>
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>¡Copiado!</span>
              </>
            ) : (
              <>
                <Key className="w-3.5 h-3.5 text-slate-500" />
                <span>Copiar Contraseña</span>
              </>
            )}
          </button>
        </div>

        <div className="border border-slate-200 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left text-slate-600 min-w-[600px]">
              <thead className="bg-slate-50 border-b border-slate-200 text-[10px] font-bold text-slate-400 uppercase">
                <tr>
                  <th className="px-4 py-2.5">Correo Electrónico de Acceso</th>
                  <th className="px-4 py-2.5">Ubicación / Torre Asociada</th>
                  <th className="px-4 py-2.5">Rol / Permiso</th>
                  <th className="px-4 py-2.5 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white font-medium">
                {[
                  { email: 'condadocountryclub23@gmail.com', target: 'Todas las Torres', role: 'Administrador Total (Superadmin)' },
                  { email: 'condadocountryclub24@gmail.com', target: 'Todas las Torres', role: 'Administrador Total (Carlos Mendoza)' },
                  { email: 'admin@phcondadocountryclub.com', target: 'Todas las Torres', role: 'Administración General PH' },
                  { email: 'Operaciones@phcondadocountryclub.com', target: 'Todas las Torres', role: 'Operaciones de PH' },
                  { email: 't100@phcondadocountryclub.com', target: 'Torre 100', role: 'Asistente Administrativa' },
                  { email: 't200@phcondadocountryclub.com', target: 'Torre 200', role: 'Asistente Administrativa' },
                  { email: 't300@phcondadocountryclub.com', target: 'Torre 300', role: 'Asistente Administrativa' },
                  { email: 't380@phcondadocountryclub.com', target: 'Torre 380', role: 'Asistente Administrativa' },
                  { email: 't500@phcondadocountryclub.com', target: 'Torre 500', role: 'Asistente Administrativa' },
                  { email: 't600@phcondadocountryclub.com', target: 'Torre 600', role: 'Asistente Administrativa' },
                  { email: 't700@phcondadocountryclub.com', target: 'Torre 700', role: 'Asistente Administrativa' },
                  { email: 't800@phcondadocountryclub.com', target: 'Torre 800', role: 'Asistente Administrativa' }
                ].map((acc, idx) => (
                  <tr key={acc.email} className="hover:bg-slate-50 transition-colors">
                    <td className="px-4 py-3 font-semibold text-slate-800 font-mono">
                      {acc.email}
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      <span className="inline-flex items-center gap-1.5 bg-slate-100 border border-slate-200 px-2 py-0.5 rounded text-[11px] font-semibold text-slate-800">
                        <Building2 className="w-3 h-3 text-slate-400" />
                        {acc.target}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-bold uppercase border ${
                        acc.role.includes('Superadmin') || acc.role.includes('General')
                          ? 'bg-purple-50 border-purple-200 text-purple-700'
                          : 'bg-indigo-50 border-indigo-200 text-indigo-700'
                      }`}>
                        {acc.role}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => handleCopyToClipboard(acc.email, `copy_${idx}`)}
                        className={`px-2.5 py-1 text-[11px] font-bold rounded border transition-all ${
                          copiedId === `copy_${idx}`
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : 'bg-white hover:bg-slate-100 text-slate-700 border-slate-200'
                        }`}
                      >
                        {copiedId === `copy_${idx}` ? '¡Copiado!' : 'Copiar Correo'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Add User Modal */}
      {showAddUserModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <form
            onSubmit={handleAddSubmit}
            className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl text-slate-900"
          >
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <UserPlus className="w-5 h-5 text-purple-600" />
              Registrar Nuevo Usuario en la Plataforma
            </h3>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Nombre Completo</label>
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="Ej: Ing. Alejandro Torres"
                  className="w-full bg-white border border-slate-300 text-xs rounded-lg p-2.5 text-slate-800 focus:ring-2 focus:ring-purple-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Correo Electrónico</label>
                <input
                  type="email"
                  required
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  placeholder="ejemplo@mantenimientostorres.com"
                  className="w-full bg-white border border-slate-300 text-xs rounded-lg p-2.5 text-slate-800 focus:ring-2 focus:ring-purple-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Empresa / Organización</label>
                <input
                  type="text"
                  value={newCompany}
                  onChange={(e) => setNewCompany(e.target.value)}
                  placeholder="Ej: Otis Elevadores / Equipo Interno"
                  className="w-full bg-white border border-slate-300 text-xs rounded-lg p-2.5 text-slate-800 focus:ring-2 focus:ring-purple-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Nivel de Acceso (Rol)</label>
                <select
                  value={newRole}
                  onChange={(e) => setNewRole(e.target.value as UserRole)}
                  className="w-full bg-white border border-slate-300 text-xs rounded-lg p-2.5 text-slate-800 focus:ring-2 focus:ring-purple-500 cursor-pointer font-medium"
                >
                  <option value="admin">Administrador de Torre</option>
                  <option value="tecnico">Técnico de Mantenimiento</option>
                  <option value="proveedor">Proveedor / Contratista</option>
                  <option value="cliente">Cliente Final / Junta Directiva</option>
                </select>
              </div>

              {/* Avatar Selector */}
              <AvatarPicker
                currentAvatar={newAvatar}
                onSelectAvatar={(avatarUrl) => setNewAvatar(avatarUrl)}
              />
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setShowAddUserModal(false)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs rounded-lg font-semibold border border-slate-300"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white text-xs font-semibold rounded-lg shadow-md"
              >
                Guardar Usuario
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Edit User Modal */}
      {editingUser && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <form
            onSubmit={handleEditSubmit}
            className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl text-slate-900"
          >
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Pencil className="w-4 h-4 text-purple-600" />
                Editar Datos de Usuario
              </h3>
              <button
                type="button"
                onClick={() => setEditingUser(null)}
                className="text-slate-400 hover:text-slate-600 font-bold"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Nombre Completo</label>
                <input
                  type="text"
                  required
                  value={editingUser.name}
                  onChange={(e) => setEditingUser({ ...editingUser, name: e.target.value })}
                  className="w-full bg-white border border-slate-300 text-xs rounded-lg p-2.5 text-slate-800"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Correo Electrónico</label>
                <input
                  type="email"
                  required
                  value={editingUser.email}
                  onChange={(e) => setEditingUser({ ...editingUser, email: e.target.value })}
                  className="w-full bg-white border border-slate-300 text-xs rounded-lg p-2.5 text-slate-800"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Empresa / Organización</label>
                <input
                  type="text"
                  value={editingUser.company || ''}
                  onChange={(e) => setEditingUser({ ...editingUser, company: e.target.value })}
                  className="w-full bg-white border border-slate-300 text-xs rounded-lg p-2.5 text-slate-800"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Rol / Permiso</label>
                <select
                  value={editingUser.role}
                  onChange={(e) => setEditingUser({ ...editingUser, role: e.target.value as UserRole })}
                  className="w-full bg-white border border-slate-300 text-xs rounded-lg p-2.5 text-slate-800 font-medium"
                >
                  <option value="admin">Administrador</option>
                  <option value="tecnico">Técnico</option>
                  <option value="proveedor">Proveedor</option>
                  <option value="cliente">Cliente / Junta</option>
                </select>
              </div>

              {/* Avatar Selector */}
              <AvatarPicker
                currentAvatar={editingUser.avatar}
                onSelectAvatar={(avatarUrl) => setEditingUser({ ...editingUser, avatar: avatarUrl })}
              />
            </div>

            <div className="flex justify-between items-center pt-2 border-t border-slate-100">
              {onDeleteUser ? (
                <button
                  type="button"
                  onClick={() => {
                    if (confirm(`¿Borrar el usuario ${editingUser.name}?`)) {
                      onDeleteUser(editingUser.id);
                      setEditingUser(null);
                    }
                  }}
                  className="px-3 py-1.5 bg-red-50 text-red-700 hover:bg-red-100 text-xs font-semibold rounded-lg border border-red-200 flex items-center gap-1"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Eliminar Usuario
                </button>
              ) : <div />}

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setEditingUser(null)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs rounded-lg font-semibold border border-slate-300"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white text-xs font-semibold rounded-lg shadow-md"
                >
                  Guardar Cambios
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* Quick Avatar Change Modal */}
      {quickAvatarUser && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl text-slate-900">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Camera className="w-4 h-4 text-purple-600" />
                Actualizar Foto o Ícono de Perfil
              </h3>
              <button
                type="button"
                onClick={() => setQuickAvatarUser(null)}
                className="text-slate-400 hover:text-slate-600 font-bold"
              >
                ✕
              </button>
            </div>

            <p className="text-xs text-slate-600 font-medium">
              Cargue una foto personal, un enlace URL o seleccione un ícono representativo para <strong>{quickAvatarUser.name}</strong>.
            </p>

            <AvatarPicker
              currentAvatar={quickAvatarUser.avatar}
              onSelectAvatar={(avatarUrl) => setQuickAvatarUser({ ...quickAvatarUser, avatar: avatarUrl })}
            />

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setQuickAvatarUser(null)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs rounded-lg font-semibold border border-slate-300"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => {
                  if (onUpdateUser) {
                    onUpdateUser(quickAvatarUser);
                  }
                  setQuickAvatarUser(null);
                }}
                className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white text-xs font-semibold rounded-lg shadow-md flex items-center gap-1.5"
              >
                <CheckCircle2 className="w-4 h-4" />
                Guardar Foto de Perfil
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
