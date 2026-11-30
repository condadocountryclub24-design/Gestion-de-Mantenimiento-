import React, { useState } from 'react';
import {
  UserPlus,
  X,
  Lock,
  Mail,
  User as UserIcon,
  Phone,
  Building2,
  CheckCircle2,
  ShieldCheck,
  Upload,
  Camera,
  Key
} from 'lucide-react';
import { User, UserRole, Tower } from '../types';

interface UserRegistrationModalProps {
  towers: Tower[];
  onClose: () => void;
  onRegister: (newUser: User) => void;
}

const PRESET_AVATARS = [
  {
    id: 'icon_admin',
    label: 'Administración',
    url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80'
  },
  {
    id: 'icon_tech',
    label: 'Técnico Senior',
    url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'
  },
  {
    id: 'icon_resident',
    label: 'Junta PH',
    url: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80'
  },
  {
    id: 'icon_contractor',
    label: 'Proveedor / Contratista',
    url: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=150&auto=format&fit=crop&q=80'
  },
  {
    id: 'svg_shield',
    label: 'Ícono Escudo',
    url: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100"><rect width="100" height="100" rx="50" fill="%237c3aed"/><path d="M50 22 L75 32 V52 C75 68 50 80 50 80 C50 80 25 68 25 52 V32 Z" fill="none" stroke="%23ffffff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><path d="M42 50 L48 56 L60 44" fill="none" stroke="%23ffffff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  },
  {
    id: 'svg_wrench',
    label: 'Ícono Técnico',
    url: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100"><rect width="100" height="100" rx="50" fill="%232563eb"/><path d="M65 25 C58 20 48 22 43 28 L22 49 C18 53 18 59 22 63 L27 68 C31 72 37 72 41 68 L62 47 C68 42 70 32 65 25 Z" fill="none" stroke="%23ffffff" stroke-width="6" stroke-linecap="round"/><circle cx="30" cy="70" r="4" fill="%23ffffff"/></svg>'
  }
];

export const UserRegistrationModal: React.FC<UserRegistrationModalProps> = ({
  towers,
  onClose,
  onRegister
}) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserRole>('tecnico');
  const [phone, setPhone] = useState('');
  const [company, setCompany] = useState('');
  const [avatar, setAvatar] = useState(PRESET_AVATARS[0].url);
  const [selectedTowerIds, setSelectedTowerIds] = useState<string[]>(towers.map((t) => t.id));
  const [errorMsg, setErrorMsg] = useState('');

  const handleTowerToggle = (towerId: string) => {
    setSelectedTowerIds((prev) =>
      prev.includes(towerId) ? prev.filter((id) => id !== towerId) : [...prev, towerId]
    );
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          setAvatar(reader.result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!name.trim()) {
      setErrorMsg('Por favor ingrese su nombre completo.');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setErrorMsg('Por favor ingrese un correo electrónico válido.');
      return;
    }

    const newUser: User = {
      id: `usr_reg_${Date.now()}`,
      name: name.trim(),
      email: email.trim().toLowerCase(),
      role: role,
      phone: phone.trim() || '+507 6000-0000',
      company: company.trim() || 'PH Condado Country Club',
      assignedTowers: selectedTowerIds.length > 0 ? selectedTowerIds : towers.map((t) => t.id),
      avatar: avatar
    };

    onRegister(newUser);
  };

  return (
    <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto animate-fadeIn">
      <div className="bg-white border border-slate-200 text-slate-900 rounded-2xl max-w-lg w-full p-6 shadow-2xl relative my-8">
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="flex items-center space-x-3 pb-4 border-b border-slate-100">
          <div className="p-3 bg-purple-100 text-purple-700 rounded-xl border border-purple-200">
            <UserPlus className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900">Registro de Nuevo Usuario</h2>
            <p className="text-xs text-slate-500">
              Cree una cuenta para ingresar a la plataforma de mantenimiento del PH Condado Country Club.
            </p>
          </div>
        </div>

        {errorMsg && (
          <div className="mt-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-xl text-xs font-semibold">
            {errorMsg}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Nombre Completo *</label>
              <div className="relative">
                <UserIcon className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ej: Ing. Mario Valdés"
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl py-2 pl-9 pr-3 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-purple-500 font-medium"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Correo Electrónico *</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="usuario@phcondadocountryclub.com"
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl py-2 pl-9 pr-3 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-purple-500 font-medium"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Contraseña de Ingreso</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Mínimo 6 caracteres"
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl py-2 pl-9 pr-3 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-purple-500 font-medium"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Teléfono de Contacto</label>
              <div className="relative">
                <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+507 6800-1234"
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl py-2 pl-9 pr-3 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-purple-500 font-medium"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Rol / Nivel de Permiso *</label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as UserRole)}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl py-2 px-3 text-xs text-slate-800 font-semibold focus:outline-none focus:ring-2 focus:ring-purple-500 cursor-pointer"
              >
                <option value="admin">Administrador de Torre / PH</option>
                <option value="tecnico">Técnico de Mantenimiento</option>
                <option value="proveedor">Proveedor / Contratista Especializado</option>
                <option value="cliente">Cliente / Junta Directiva</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Empresa / Organización</label>
              <div className="relative">
                <Building2 className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  placeholder="Ej: PH Condado Country Club / Elevadores S.A."
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl py-2 pl-9 pr-3 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-purple-500 font-medium"
                />
              </div>
            </div>
          </div>

          {/* Towers Selection */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">Torres Asignadas</label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 max-h-28 overflow-y-auto bg-slate-50 p-2 rounded-xl border border-slate-200">
              {towers.map((tower) => {
                const isChecked = selectedTowerIds.includes(tower.id);
                return (
                  <button
                    key={tower.id}
                    type="button"
                    onClick={() => handleTowerToggle(tower.id)}
                    className={`px-2 py-1 rounded-lg text-[11px] font-semibold text-left border transition-all flex items-center justify-between ${
                      isChecked
                        ? 'bg-purple-100 text-purple-900 border-purple-300'
                        : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <span className="truncate">{tower.code}</span>
                    {isChecked && <CheckCircle2 className="w-3 h-3 text-purple-600 shrink-0 ml-1" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Avatar selection */}
          <div className="space-y-2 bg-slate-50 p-3 rounded-xl border border-slate-200">
            <label className="block text-xs font-bold text-slate-700">Foto o Avatar de Perfil</label>
            <div className="flex items-center gap-3">
              <img
                src={avatar}
                alt="Vista previa"
                className="w-10 h-10 rounded-full object-cover border-2 border-purple-500 shadow-sm shrink-0"
              />
              <div className="flex flex-wrap items-center gap-1.5 flex-1">
                {PRESET_AVATARS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setAvatar(p.url)}
                    className={`p-1 rounded-lg border transition-all ${
                      avatar === p.url ? 'border-purple-600 bg-purple-100 scale-105' : 'border-slate-200 bg-white hover:border-purple-300'
                    }`}
                    title={p.label}
                  >
                    <img src={p.url} alt={p.label} className="w-6 h-6 rounded-full object-cover" />
                  </button>
                ))}
                <label className="p-1.5 bg-white border border-slate-300 hover:border-purple-500 text-slate-700 rounded-lg cursor-pointer text-[10px] font-bold flex items-center gap-1">
                  <Upload className="w-3 h-3 text-purple-600" />
                  <span>Subir</span>
                  <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
                </label>
              </div>
            </div>
          </div>

          {/* Footer buttons */}
          <div className="flex justify-end items-center gap-2 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs rounded-xl transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center gap-1.5 active:scale-95"
            >
              <CheckCircle2 className="w-4 h-4" />
              Completar Registro e Ingresar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
