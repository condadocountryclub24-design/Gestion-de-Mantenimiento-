import React, { useState } from 'react';
import {
  ShieldCheck,
  Lock,
  Mail,
  User as UserIcon,
  X,
  Key,
  LogIn,
  UserPlus,
  Building2,
  CheckCircle2,
  AlertTriangle,
  Loader2,
  LogOut,
  Copy,
  Users
} from 'lucide-react';
import {
  loginWithEmail,
  registerWithEmail,
  loginWithGoogle,
  logoutFirebase,
  resetPassword
} from '../lib/authService';
import { User, UserRole, Tower } from '../types';
import { INITIAL_USERS } from '../data/initialData';

interface FirebaseAuthModalProps {
  towers: Tower[];
  users?: User[];
  currentUser: User | null;
  onClose: () => void;
  onAuthSuccess: (user: User) => void;
}

export const FirebaseAuthModal: React.FC<FirebaseAuthModalProps> = ({
  towers,
  users = INITIAL_USERS,
  currentUser,
  onClose,
  onAuthSuccess
}) => {
  const [mode, setMode] = useState<'login' | 'register' | 'forgot'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState<UserRole>('asistente');
  const [selectedTowerIds, setSelectedTowerIds] = useState<string[]>(towers.map((t) => t.id));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [copiedEmail, setCopiedEmail] = useState<string | null>(null);

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedEmail(text);
    setTimeout(() => setCopiedEmail(null), 2000);
  };

  const handleQuickSelect = (u: User) => {
    setEmail(u.email);
    setPassword(u.password || 'Condado2026');
  };

  const handleQuickLogin = (u: User) => {
    setLoading(true);
    setError(null);
    setSuccess(`¡Iniciando sesión como ${u.name}!`);
    setTimeout(() => {
      onAuthSuccess(u);
      setLoading(false);
      onClose();
    }, 400);
  };

  const handleTowerToggle = (towerId: string) => {
    setSelectedTowerIds((prev) =>
      prev.includes(towerId) ? prev.filter((id) => id !== towerId) : [...prev, towerId]
    );
  };

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setLoading(true);

    try {
      if (mode === 'login') {
        if (!email || !password) {
          throw new Error('Ingrese su correo electrónico y contraseña.');
        }

        const cleanEmail = email.trim().toLowerCase();
        const allUsersList = users && users.length > 0 ? users : INITIAL_USERS;
        const localMatch = allUsersList.find(
          (u) => u.email.toLowerCase() === cleanEmail
        ) || INITIAL_USERS.find(
          (u) => u.email.toLowerCase() === cleanEmail
        );

        try {
          const user = await loginWithEmail(cleanEmail, password);
          setSuccess('¡Sesión iniciada con éxito mediante Firebase Auth!');
          onAuthSuccess(user);
          setTimeout(onClose, 800);
        } catch (fbErr: any) {
          // Fallback to pre-configured local account if email matches and password is Condado2026 or matches account
          if (localMatch && (password === 'Condado2026' || password === localMatch.password)) {
            setSuccess(`¡Sesión iniciada correctamente como ${localMatch.name}!`);
            onAuthSuccess(localMatch);
            setTimeout(onClose, 800);
            return;
          }
          throw fbErr;
        }
      } else if (mode === 'register') {
        if (!name.trim()) throw new Error('El nombre completo es obligatorio.');
        if (!email.trim() || !email.includes('@')) throw new Error('Correo electrónico no válido.');
        if (password.length < 6) throw new Error('La contraseña debe tener al menos 6 caracteres.');

        const newUser = await registerWithEmail(email.trim(), password, {
          name: name.trim(),
          role,
          assignedTowers: selectedTowerIds.length > 0 ? selectedTowerIds : ['ALL']
        });

        setSuccess('¡Cuenta registrada e iniciada correctamente en Firebase Auth!');
        onAuthSuccess(newUser);
        setTimeout(onClose, 800);
      } else if (mode === 'forgot') {
        if (!email.trim() || !email.includes('@')) throw new Error('Ingrese un correo válido.');
        await resetPassword(email.trim());
        setSuccess('Se ha enviado un correo para restablecer su contraseña.');
      }
    } catch (err: any) {
      console.error('Firebase Auth Error:', err);
      let msg = err.message || 'Error en la autenticación.';
      if (msg.includes('auth/invalid-credential') || msg.includes('auth/wrong-password')) {
        msg = 'Credenciales incorrectas. Verifique correo y contraseña (Contraseña por defecto: Condado2026).';
      } else if (msg.includes('auth/user-not-found')) {
        msg = 'No existe una cuenta registrada con este correo.';
      } else if (msg.includes('auth/email-already-in-use')) {
        msg = 'Este correo ya está registrado en Firebase Auth.';
      } else if (msg.includes('auth/weak-password')) {
        msg = 'La contraseña debe tener al menos 6 caracteres.';
      }
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleAuth = async () => {
    setError(null);
    setSuccess(null);
    setLoading(true);

    try {
      const user = await loginWithGoogle();
      setSuccess('¡Sesión iniciada con Google en Firebase!');
      onAuthSuccess(user);
      setTimeout(onClose, 800);
    } catch (err: any) {
      console.error('Google Auth Error:', err);
      setError('No se pudo completar el inicio de sesión con Google en Firebase Auth.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    setLoading(true);
    try {
      await logoutFirebase();
      setSuccess('Sesión cerrada correctamente en Firebase.');
      setTimeout(onClose, 800);
    } catch (err: any) {
      setError('Error al cerrar sesión.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fadeIn overflow-y-auto">
      <div className="bg-white border border-slate-200 text-slate-900 rounded-2xl max-w-md w-full p-6 shadow-2xl relative my-8 space-y-4">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="flex items-center space-x-3 pb-3 border-b border-slate-100">
          <div className="p-3 bg-gradient-to-br from-amber-500 to-orange-600 text-white rounded-xl shadow-md shrink-0">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900">Autenticación Firebase Auth</h2>
            <p className="text-xs text-slate-500">
              Inicio de sesión seguro en la nube con Firebase Authentication.
            </p>
          </div>
        </div>

        {/* Current Logged In Banner */}
        {currentUser && (
          <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              <img
                src={currentUser.avatar}
                alt={currentUser.name}
                className="w-8 h-8 rounded-full border border-emerald-300 object-cover"
              />
              <div>
                <span className="block font-bold text-slate-900">{currentUser.name}</span>
                <span className="text-[10px] text-emerald-700 font-semibold uppercase">{currentUser.role}</span>
              </div>
            </div>
            <button
              onClick={handleLogout}
              disabled={loading}
              className="px-2.5 py-1 bg-red-600 hover:bg-red-700 text-white rounded-lg font-bold text-[11px] flex items-center gap-1 transition-all cursor-pointer"
            >
              <LogOut className="w-3 h-3" />
              <span>Salir</span>
            </button>
          </div>
        )}

        {/* Feedback Alerts */}
        {success && (
          <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold rounded-xl flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{success}</span>
          </div>
        )}

        {error && (
          <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs font-semibold rounded-xl flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Tabs for Mode */}
        <div className="flex bg-slate-100 p-1 rounded-xl text-xs font-bold text-slate-600">
          <button
            type="button"
            onClick={() => { setMode('login'); setError(null); setSuccess(null); }}
            className={`flex-1 py-1.5 rounded-lg transition-all cursor-pointer ${
              mode === 'login' ? 'bg-white text-slate-900 shadow-xs' : 'hover:text-slate-900'
            }`}
          >
            Iniciar Sesión
          </button>
          <button
            type="button"
            onClick={() => { setMode('register'); setError(null); setSuccess(null); }}
            className={`flex-1 py-1.5 rounded-lg transition-all cursor-pointer ${
              mode === 'register' ? 'bg-white text-slate-900 shadow-xs' : 'hover:text-slate-900'
            }`}
          >
            Crear Cuenta
          </button>
        </div>

        {/* Auth Form */}
        <form onSubmit={handleEmailAuth} className="space-y-3 pt-1">
          {mode === 'register' && (
            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1">Nombre Completo</label>
              <div className="relative">
                <UserIcon className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ej: Ing. Carlos Mendoza"
                  className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-amber-500 focus:outline-none"
                  required={mode === 'register'}
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-[11px] font-bold text-slate-700 mb-1">Correo Electrónico</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="usuario@condado.com"
                className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-amber-500 focus:outline-none"
                required
              />
            </div>
          </div>

          {mode !== 'forgot' && (
            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="block text-[11px] font-bold text-slate-700">Contraseña</label>
                {mode === 'login' && (
                  <button
                    type="button"
                    onClick={() => setMode('forgot')}
                    className="text-[10px] text-amber-600 hover:underline font-semibold cursor-pointer"
                  >
                    ¿Olvidó contraseña?
                  </button>
                )}
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-amber-500 focus:outline-none"
                  required={mode !== 'forgot'}
                />
              </div>
            </div>
          )}

          {mode === 'register' && (
            <>
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Rol Asignado</label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value as UserRole)}
                  className="w-full p-2 border border-slate-300 rounded-xl text-xs bg-white font-semibold text-slate-800"
                >
                  <option value="admin">Administrador (Todas las Torres)</option>
                  <option value="tecnico">Técnico de Mantenimiento</option>
                  <option value="proveedor">Proveedor / Contratista</option>
                  <option value="junta_directiva">Junta Directiva PH</option>
                  <option value="cliente_residente">Residente / Propietario</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Torres Asignadas</label>
                <div className="grid grid-cols-2 gap-1.5 max-h-28 overflow-y-auto p-2 border border-slate-200 rounded-xl bg-slate-50">
                  {towers.map((t) => (
                    <label key={t.id} className="flex items-center space-x-2 text-xs font-semibold text-slate-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={selectedTowerIds.includes(t.id)}
                        onChange={() => handleTowerToggle(t.id)}
                        className="rounded border-slate-300 text-amber-600 focus:ring-amber-500"
                      />
                      <span className="truncate">{t.name}</span>
                    </label>
                  ))}
                </div>
              </div>
            </>
          )}

          {/* Action Buttons */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white text-xs font-bold rounded-xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : mode === 'login' ? (
              <>
                <LogIn className="w-4 h-4" />
                <span>Iniciar Sesión en Firebase</span>
              </>
            ) : mode === 'register' ? (
              <>
                <UserPlus className="w-4 h-4" />
                <span>Registrar en Firebase Auth</span>
              </>
            ) : (
              <span>Enviar Correo de Recuperación</span>
            )}
          </button>
        </form>

        {/* Google Sign In Divider */}
        <div className="relative py-1">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-slate-200" />
          </div>
          <div className="relative flex justify-center text-[10px] uppercase font-bold text-slate-400 bg-white px-2">
            O continúe con
          </div>
        </div>

        {/* Google Sign-In Button */}
        <button
          type="button"
          onClick={handleGoogleAuth}
          disabled={loading}
          className="w-full py-2.5 bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 text-xs font-bold rounded-xl shadow-xs transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24">
            <path
              fill="#4285F4"
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
            />
            <path
              fill="#34A853"
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            />
            <path
              fill="#FBBC05"
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
            />
            <path
              fill="#EA4335"
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
            />
          </svg>
          <span>Acceder con Google Auth</span>
        </button>

        {/* Pre-configured Logins Section */}
        <div className="pt-3 border-t border-slate-200 mt-2 space-y-2 text-left">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-800 flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-purple-600" />
              Cuentas Oficiales (Clave: Condado2026)
            </span>
            <span className="text-[10px] bg-purple-100 text-purple-800 font-bold px-2 py-0.5 rounded-full">
              {INITIAL_USERS.length} Cuentas
            </span>
          </div>

          <div className="max-h-48 overflow-y-auto space-y-1.5 pr-1 border border-slate-200 rounded-xl p-2 bg-slate-50">
            {INITIAL_USERS.map((u) => (
              <div
                key={u.id}
                className="bg-white p-2 rounded-lg border border-slate-200 flex items-center justify-between text-xs gap-2 hover:border-purple-300 transition-all"
              >
                <div className="flex items-center space-x-2 min-w-0">
                  <img src={u.avatar} alt={u.name} className="w-6 h-6 rounded-full object-cover shrink-0" />
                  <div className="min-w-0">
                    <p className="font-bold text-slate-900 text-[11px] truncate leading-tight">{u.name}</p>
                    <p className="text-[10px] text-slate-500 font-mono truncate">{u.email}</p>
                  </div>
                </div>

                <div className="flex items-center space-x-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleCopy(u.email)}
                    className="px-2 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 text-[10px] font-bold rounded flex items-center gap-1 border border-slate-200 cursor-pointer"
                    title="Copiar Correo"
                  >
                    <Copy className="w-2.5 h-2.5" />
                    <span>{copiedEmail === u.email ? '¡Copiado!' : 'Copiar'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleQuickLogin(u)}
                    className="px-2.5 py-1 bg-purple-600 hover:bg-purple-700 text-white text-[10px] font-bold rounded transition-colors cursor-pointer shadow-xs"
                  >
                    Entrar
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
