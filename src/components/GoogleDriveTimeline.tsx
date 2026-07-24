import React, { useState, useEffect, useCallback } from 'react';
import {
  HardDrive,
  Calendar,
  Clock,
  Building,
  RefreshCw,
  ExternalLink,
  ChevronRight,
  Sparkles,
  FileText,
  FileDown,
  PlusCircle,
  CheckCircle2,
  AlertTriangle,
  Loader2,
  Lock,
  FileSearch,
  Eye,
  X,
  Plus
} from 'lucide-react';
import {
  googleSignIn,
  initAuth,
  getAccessToken
} from '../utils/googleAuth';
import { User } from 'firebase/auth';
import { Tower } from '../types';

interface GoogleDriveTimelineProps {
  selectedTowerId: string;
  towers: Tower[];
}

interface TimelineItem {
  id: string;
  name: string;
  mimeType: string;
  createdTime: string;
  webViewLink?: string;
  reportType: 'Semanal' | 'Mensual' | 'Manual';
  category: 'mantenimiento' | 'auditoria' | 'inspeccion';
  towerId: string;
  towerName: string;
}

export const GoogleDriveTimeline: React.FC<GoogleDriveTimelineProps> = ({
  selectedTowerId,
  towers
}) => {
  // Auth states
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);

  // Timeline states
  const [timelineItems, setTimelineItems] = useState<TimelineItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Preview file content states
  const [previewFileId, setPreviewFileId] = useState<string | null>(null);
  const [previewFileName, setPreviewFileName] = useState<string>('');
  const [previewContent, setPreviewContent] = useState<string>('');
  const [isLoadingPreview, setIsLoadingPreview] = useState(false);

  // Modal registration state
  const [showAddModal, setShowAddModal] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Form states for new entry
  const [formTowerId, setFormTowerId] = useState<string>('');
  const [formType, setFormType] = useState<'mantenimiento' | 'auditoria'>('mantenimiento');
  const [formDate, setFormDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [formStatus, setFormStatus] = useState<'Excelente' | 'Conforme' | 'Accion Requerida'>('Conforme');
  const [formNotes, setFormNotes] = useState<string>('');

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
      console.error('Google Sign-in failed inside timeline:', err);
      alert('Error al iniciar sesión con Google.');
    } finally {
      setIsLoggingIn(false);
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

  // Fetch all timeline files from Google Drive
  const fetchTimelineFiles = useCallback(async () => {
    const accessToken = token || (await getAccessToken());
    if (!accessToken) return;

    setIsLoading(true);
    setError(null);
    try {
      // 1. Resolve folders
      const rootFolderId = await getOrCreateFolder('Condado Country Club - Mantenimiento de Torres', 'root');
      const controlFolderId = await getOrCreateFolder('Control Histórico', rootFolderId);
      const weeklyFolderId = await getOrCreateFolder('Reportes Semanales', controlFolderId);
      const monthlyFolderId = await getOrCreateFolder('Reportes Mensuales', controlFolderId);

      // 2. Fetch Weekly reports
      const weeklyQuery = `'${weeklyFolderId}' in parents and trashed = false`;
      const weeklyUrl = `https://www.googleapis.com/drive/v3/files?pageSize=40&fields=files(id,name,mimeType,createdTime,webViewLink,description)&q=${encodeURIComponent(weeklyQuery)}&orderBy=name desc`;
      const weeklyRes = await fetch(weeklyUrl, { headers: { Authorization: `Bearer ${accessToken}` } });
      let weeklyFiles: any[] = [];
      if (weeklyRes.ok) {
        const data = await weeklyRes.json();
        weeklyFiles = (data.files || []).map((f: any) => ({
          ...f,
          reportType: 'Semanal',
          category: 'mantenimiento'
        }));
      }

      // 3. Fetch Monthly reports
      const monthlyQuery = `'${monthlyFolderId}' in parents and trashed = false`;
      const monthlyUrl = `https://www.googleapis.com/drive/v3/files?pageSize=40&fields=files(id,name,mimeType,createdTime,webViewLink,description)&q=${encodeURIComponent(monthlyQuery)}&orderBy=name desc`;
      const monthlyRes = await fetch(monthlyUrl, { headers: { Authorization: `Bearer ${accessToken}` } });
      let monthlyFiles: any[] = [];
      if (monthlyRes.ok) {
        const data = await monthlyRes.json();
        monthlyFiles = (data.files || []).map((f: any) => ({
          ...f,
          reportType: 'Mensual',
          category: 'auditoria'
        }));
      }

      // 4. Combine and sort
      const combined = [...weeklyFiles, ...monthlyFiles];
      
      const parsedTimelineItems = combined.map(file => {
        let matchedTower: Tower | undefined = undefined;
        
        // Match filename with towers
        for (const t of towers) {
          const nameLower = file.name.toLowerCase();
          const codeLower = t.code.toLowerCase();
          const nameCleanLower = t.name.toLowerCase();
          
          if (nameLower.includes(codeLower) || nameLower.includes(nameCleanLower) || nameLower.includes(t.id)) {
            matchedTower = t;
            break;
          }
        }
        
        return {
          id: file.id,
          name: file.name,
          mimeType: file.mimeType,
          createdTime: file.createdTime,
          webViewLink: file.webViewLink,
          reportType: file.reportType,
          category: file.category,
          towerId: matchedTower ? matchedTower.id : 'ALL',
          towerName: matchedTower ? matchedTower.name : 'General / Todas'
        } as TimelineItem;
      });

      // Sort by date desc
      parsedTimelineItems.sort((a, b) => new Date(b.createdTime).getTime() - new Date(a.createdTime).getTime());
      setTimelineItems(parsedTimelineItems);

    } catch (err: any) {
      console.error('Error fetching Google Drive timeline files:', err);
      setError('Ocurrió un inconveniente al cargar el historial de Google Drive.');
    } finally {
      setIsLoading(false);
    }
  }, [token, towers]);

  // Load timeline files when authenticated
  useEffect(() => {
    if (token) {
      fetchTimelineFiles();
    }
  }, [token, fetchTimelineFiles]);

  // Fetch and Preview Markdown File Content
  const handlePreviewFile = async (fileId: string, fileName: string) => {
    setPreviewFileId(fileId);
    setPreviewFileName(fileName);
    setPreviewContent('');
    setIsLoadingPreview(true);

    try {
      const accessToken = token || (await getAccessToken());
      if (!accessToken) throw new Error('No access token');

      const url = `https://www.googleapis.com/drive/v3/files/${fileId}?alt=media`;
      const res = await fetch(url, {
        headers: { Authorization: `Bearer ${accessToken}` }
      });

      if (res.ok) {
        const text = await res.text();
        setPreviewContent(text);
      } else {
        setPreviewContent('No se pudo descargar el contenido de este archivo.');
      }
    } catch (err) {
      console.error(err);
      setPreviewContent('Ocurrió un error al cargar la vista previa del documento.');
    } finally {
      setIsLoadingPreview(false);
    }
  };

  // Create a tower audit or maintenance report manually inside Google Drive
  const handleSaveReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTowerId) {
      alert('Por favor seleccione una torre.');
      return;
    }

    const matchedTower = towers.find(t => t.id === formTowerId);
    if (!matchedTower) return;

    setIsSaving(true);
    try {
      const accessToken = token || (await getAccessToken());
      if (!accessToken) throw new Error('Unauthenticated');

      // 1. Resolve folders
      const rootFolderId = await getOrCreateFolder('Condado Country Club - Mantenimiento de Torres', 'root');
      const controlFolderId = await getOrCreateFolder('Control Histórico', rootFolderId);
      const folderId = formType === 'mantenimiento' 
        ? await getOrCreateFolder('Reportes Semanales', controlFolderId)
        : await getOrCreateFolder('Reportes Mensuales', controlFolderId);

      // 2. Generate content
      const typeLabel = formType === 'mantenimiento' ? 'Mantenimiento Preventivo' : 'Auditoría Técnica';
      const cleanDate = new Date(formDate).toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' });
      const markdownContent = `# CONDADO COUNTRY CLUB - REGISTRO DE CONTROL
## TIPO: ${typeLabel.toUpperCase()}
**Torre:** ${matchedTower.name} (${matchedTower.code})
**Fecha de Inspección:** ${cleanDate}
**Estado General:** ${formStatus.toUpperCase()}
**Registrado por:** ${user?.displayName || 'Administrador de Mantenimiento'} (${user?.email})

### 📋 Detalle de la Evaluación de Torre
- **Código de Torre:** ${matchedTower.code}
- **Pisos Verificados:** Desde Estacionamientos hasta Azotea (Nivel 25)
- **Administrador Responsable de Torre:** ${matchedTower.administrator || 'No asignado'}
- **Estado de Sistemas Técnicos:** ${formStatus === 'Excelente' ? 'Todos los subsistemas hidráulicos, eléctricos, elevadores e iluminación operan sin anomalías.' : formStatus === 'Conforme' ? 'Operación estable con observaciones menores registradas.' : 'Requiere intervención técnica correctiva prioritaria.'}

### ✍️ Notas de Inspección de Campo
${formNotes || 'Sin comentarios adicionales.'}

---
*Este documento constituye un registro técnico histórico subido y guardado en Google Drive de forma directa.*`;

      const safeTowerCode = matchedTower.code.replace(/\s+/g, '_');
      const fileName = `${formType === 'mantenimiento' ? 'Mantenimiento' : 'Auditoria'}_${safeTowerCode}_${formDate}.md`;

      // 3. Register file metadata
      const metadataRes = await fetch('https://www.googleapis.com/drive/v3/files', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          name: fileName,
          mimeType: 'text/markdown',
          parents: [folderId]
        })
      });

      if (!metadataRes.ok) throw new Error('Error al registrar metadatos en Drive');
      const fileData = await metadataRes.json();

      // 4. Upload Content
      const uploadRes = await fetch(`https://www.googleapis.com/upload/drive/v3/files/${fileData.id}?uploadType=media`, {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'text/markdown'
        },
        body: markdownContent
      });

      if (!uploadRes.ok) throw new Error('Error al subir el contenido a Drive');

      setSuccessMsg(`¡Registro guardado con éxito en su Google Drive! Archivo: ${fileName}`);
      setFormNotes('');
      setFormTowerId('');
      setShowAddModal(false);
      await fetchTimelineFiles();

      setTimeout(() => setSuccessMsg(null), 5000);

    } catch (err: any) {
      console.error(err);
      alert('Error al registrar el control histórico en Drive: ' + err.message);
    } finally {
      setIsSaving(false);
    }
  };

  // Seed demo historical files to Google Drive so the user sees the timeline instantly in action
  const handleSeedDemoFiles = async () => {
    setIsSaving(true);
    try {
      const accessToken = token || (await getAccessToken());
      if (!accessToken) return;

      const rootFolderId = await getOrCreateFolder('Condado Country Club - Mantenimiento de Torres', 'root');
      const controlFolderId = await getOrCreateFolder('Control Histórico', rootFolderId);
      const weeklyFolderId = await getOrCreateFolder('Reportes Semanales', controlFolderId);
      const monthlyFolderId = await getOrCreateFolder('Reportes Mensuales', controlFolderId);

      const demoReports = [
        {
          name: 'Auditoria_T100_2026-07-10.md',
          folderId: monthlyFolderId,
          content: `# AUDITORÍA GENERAL T100\n- **Torre:** Torre 100\n- **Resultado:** Conforme\n- **Notas:** Se realizó la limpieza termográfica de la subestación eléctrica.`
        },
        {
          name: 'Mantenimiento_T300_2026-07-15.md',
          folderId: weeklyFolderId,
          content: `# MANTENIMIENTO SEMANAL T300\n- **Torre:** Torre 300\n- **Resultado:** Excelente\n- **Notas:** Bombas de agua purgadas, portón de acceso verificado.`
        },
        {
          name: 'Mantenimiento_T500_2026-07-18.md',
          folderId: weeklyFolderId,
          content: `# INSPECCIÓN T500\n- **Torre:** Torre 500\n- **Resultado:** Acción Requerida\n- **Notas:** Luces de emergencia del pasillo del piso 12 están agotadas.`
        }
      ];

      for (const rep of demoReports) {
        const metadataRes = await fetch('https://www.googleapis.com/drive/v3/files', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${accessToken}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            name: rep.name,
            mimeType: 'text/markdown',
            parents: [rep.folderId]
          })
        });
        if (metadataRes.ok) {
          const fileData = await metadataRes.json();
          await fetch(`https://www.googleapis.com/upload/drive/v3/files/${fileData.id}?uploadType=media`, {
            method: 'PATCH',
            headers: {
              Authorization: `Bearer ${accessToken}`,
              'Content-Type': 'text/markdown'
            },
            body: rep.content
          });
        }
      }

      setSuccessMsg('¡Se generó el historial de demostración en su Drive con éxito!');
      await fetchTimelineFiles();
      setTimeout(() => setSuccessMsg(null), 5000);
    } catch (err) {
      console.error(err);
      alert('Error sembrando historial de demostración.');
    } finally {
      setIsSaving(false);
    }
  };

  // Filter items based on selected tower in the dashboard
  const filteredTimeline = timelineItems.filter(item => {
    if (selectedTowerId === 'ALL') return true;
    return item.towerId === selectedTowerId;
  });

  return (
    <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-4">
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 pb-3 border-b border-slate-100">
        <div>
          <h3 className="text-sm font-bold text-[#031430] flex items-center gap-2">
            <HardDrive className="w-4 h-4 text-blue-600" />
            Línea de Tiempo Histórica de Auditorías y Mantenimientos
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Archivos oficiales de control e inspección técnica consultados directamente de Google Drive.
          </p>
        </div>

        {authChecked && user && (
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowAddModal(true)}
              className="px-3 py-1.5 bg-[#031430] hover:bg-[#0c234a] text-white text-xs font-bold rounded-lg flex items-center gap-1 shadow-sm transition-all"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Registrar en Drive</span>
            </button>
            
            <button
              onClick={fetchTimelineFiles}
              disabled={isLoading}
              className="p-1.5 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors text-slate-600"
              title="Sincronizar con Drive"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        )}
      </div>

      {successMsg && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs px-4 py-2.5 rounded-xl flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span className="font-semibold">{successMsg}</span>
        </div>
      )}

      {/* Auth Gate */}
      {!user ? (
        <div className="p-6 bg-slate-50 rounded-xl border border-dashed border-slate-200 text-center max-w-lg mx-auto space-y-3.5 my-4">
          <div className="w-10 h-10 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center mx-auto shadow-sm">
            <Lock className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-slate-800">Conexión Segura con Google Drive</h4>
            <p className="text-[11px] text-slate-400 mt-0.5 max-w-sm mx-auto leading-relaxed">
              Vincule su cuenta de Google para consultar los informes históricos y auditorías guardados en su nube privada de forma integrada.
            </p>
          </div>
          <button
            onClick={handleLogin}
            disabled={isLoggingIn}
            className="inline-flex items-center gap-2 bg-white hover:bg-slate-50 text-slate-700 font-bold border border-slate-300 rounded-lg px-4 py-1.5 text-xs shadow-sm transition-all cursor-pointer disabled:opacity-50"
          >
            <svg version="1.1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" className="w-3.5 h-3.5">
              <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"></path>
              <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"></path>
              <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"></path>
              <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"></path>
            </svg>
            <span>{isLoggingIn ? 'Conectando...' : 'Autenticar con Google'}</span>
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Main Timeline View */}
          {isLoading ? (
            <div className="text-center py-12">
              <Loader2 className="w-7 h-7 animate-spin text-blue-600 mx-auto mb-2" />
              <p className="text-xs text-slate-500 font-semibold">Consultando archivos en Google Drive...</p>
            </div>
          ) : filteredTimeline.length === 0 ? (
            <div className="p-8 text-center bg-slate-50 rounded-xl border border-slate-200">
              <FileSearch className="w-8 h-8 text-slate-400 mx-auto mb-2" />
              <p className="text-xs font-bold text-slate-800">No se encontraron reportes históricos</p>
              <p className="text-[11px] text-slate-500 mt-1 max-w-sm mx-auto">
                {selectedTowerId === 'ALL' 
                  ? 'Aún no se han guardado archivos de auditoría o mantenimiento en las carpetas registradas.'
                  : 'No se encontraron archivos en Google Drive que coincidan con la torre seleccionada.'}
              </p>
              <div className="mt-4 flex gap-2 justify-center">
                <button
                  onClick={handleSeedDemoFiles}
                  disabled={isSaving}
                  className="px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 text-[11px] font-bold rounded-lg transition-all"
                >
                  {isSaving ? 'Sembrando...' : 'Sembrar Reportes Demostración'}
                </button>
                <button
                  onClick={() => setShowAddModal(true)}
                  className="px-3 py-1.5 bg-[#031430] hover:bg-[#0c234a] text-white text-[11px] font-bold rounded-lg transition-all"
                >
                  Registrar Reporte Manual
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
              {/* Timeline List column */}
              <div className={`space-y-3 lg:col-span-3 max-h-[380px] overflow-y-auto pr-1`}>
                <div className="relative border-l border-slate-200 pl-4 ml-2.5 space-y-5">
                  {filteredTimeline.map((item) => {
                    const cleanDate = new Date(item.createdTime).toLocaleDateString('es-ES', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric'
                    });
                    const isPreviewed = previewFileId === item.id;

                    return (
                      <div key={item.id} className="relative group">
                        {/* Dot */}
                        <div className={`absolute -left-[21.5px] top-1 w-3 h-3 rounded-full border-2 border-white transition-colors ${
                          item.category === 'auditoria' 
                            ? 'bg-emerald-500 group-hover:bg-emerald-600' 
                            : 'bg-blue-500 group-hover:bg-blue-600'
                        }`} />

                        <div className={`p-3 rounded-xl border transition-all ${
                          isPreviewed 
                            ? 'bg-slate-50 border-slate-300 shadow-sm' 
                            : 'bg-white border-slate-200 hover:border-slate-300 hover:shadow-xs'
                        }`}>
                          <div className="flex justify-between items-start gap-2">
                            <div className="space-y-0.5">
                              <span className={`text-[9px] font-bold px-1.5 py-0.2 rounded uppercase ${
                                item.category === 'auditoria' 
                                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' 
                                  : 'bg-blue-50 text-blue-700 border border-blue-100'
                              }`}>
                                {item.reportType}
                              </span>
                              <h4 className="text-xs font-bold text-slate-800 leading-snug mt-1 truncate max-w-[200px]" title={item.name}>
                                {item.name.replace('.md', '')}
                              </h4>
                              <div className="flex items-center gap-2 text-[10px] text-slate-500 font-semibold mt-0.5">
                                <span className="flex items-center gap-0.5">
                                  <Calendar className="w-3 h-3 text-slate-400" />
                                  {cleanDate}
                                </span>
                                <span className="flex items-center gap-0.5 font-bold text-slate-700">
                                  <Building className="w-3 h-3 text-slate-400" />
                                  {item.towerName}
                                </span>
                              </div>
                            </div>

                            <div className="flex items-center gap-1.5 shrink-0">
                              <button
                                onClick={() => handlePreviewFile(item.id, item.name)}
                                className={`p-1.5 rounded-lg border transition-all ${
                                  isPreviewed 
                                    ? 'bg-[#031430] border-[#031430] text-white' 
                                    : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                                }`}
                                title="Ver Vista Previa del Reporte"
                              >
                                <Eye className="w-3.5 h-3.5" />
                              </button>
                              {item.webViewLink && (
                                <a
                                  href={item.webViewLink}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="p-1.5 bg-white border border-slate-200 text-slate-600 rounded-lg hover:bg-slate-50 hover:text-blue-600 transition-all flex items-center justify-center"
                                  title="Ver en Google Drive"
                                >
                                  <ExternalLink className="w-3.5 h-3.5" />
                                </a>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Document Preview panel */}
              <div className="lg:col-span-2 bg-slate-50 rounded-xl border border-slate-200 p-4 flex flex-col justify-between max-h-[380px] overflow-hidden">
                <div className="flex items-center justify-between border-b border-slate-200 pb-2 mb-2">
                  <h4 className="text-xs font-bold text-slate-800 flex items-center gap-1">
                    <FileText className="w-4 h-4 text-slate-600" />
                    Vista Previa de Reporte
                  </h4>
                  {previewFileId && (
                    <button
                      onClick={() => setPreviewFileId(null)}
                      className="text-slate-400 hover:text-slate-600 p-0.5"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>

                <div className="flex-1 overflow-y-auto text-xs font-mono text-slate-700 whitespace-pre-wrap leading-relaxed pr-1">
                  {!previewFileId ? (
                    <div className="h-full flex flex-col items-center justify-center text-center text-slate-400 py-12 space-y-1.5">
                      <FileSearch className="w-8 h-8 text-slate-300" />
                      <p className="font-semibold text-[11px]">Seleccione un informe de la línea de tiempo</p>
                      <p className="text-[10px] text-slate-400 max-w-[180px]">Haga clic en el icono del ojo para descargar y previsualizar su contenido técnico completo.</p>
                    </div>
                  ) : isLoadingPreview ? (
                    <div className="h-full flex flex-col items-center justify-center text-center py-12">
                      <Loader2 className="w-6 h-6 animate-spin text-blue-600 mb-1.5" />
                      <p className="text-[10px] text-slate-500">Descargando contenido de Drive...</p>
                    </div>
                  ) : (
                    <div className="bg-white border border-slate-200 rounded-lg p-3 text-[11px] text-slate-800 font-sans shadow-inner leading-relaxed">
                      {previewContent}
                    </div>
                  )}
                </div>

                {previewFileId && !isLoadingPreview && (
                  <div className="pt-2 border-t border-slate-200 mt-2 flex justify-end">
                    <span className="text-[9px] text-slate-400 font-semibold italic truncate max-w-[200px]">
                      {previewFileName}
                    </span>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Register Manual Audit/Control Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl border border-slate-200 shadow-xl max-w-md w-full overflow-hidden">
            <div className="bg-[#031430] p-4 text-white flex justify-between items-center">
              <h3 className="text-sm font-bold flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-amber-400" />
                Registrar Historial en Google Drive
              </h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-white/80 hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveReport} className="p-5 space-y-4 text-xs text-slate-700">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Seleccione Torre a Reportar</label>
                <select
                  required
                  value={formTowerId}
                  onChange={(e) => setFormTowerId(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-blue-600"
                >
                  <option value="">-- Elegir Torre --</option>
                  {towers.map(t => (
                    <option key={t.id} value={t.id}>{t.name}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Tipo de Reporte</label>
                  <div className="flex gap-2 pt-1">
                    <label className="flex items-center gap-1.5 font-semibold cursor-pointer">
                      <input
                        type="radio"
                        name="formType"
                        checked={formType === 'mantenimiento'}
                        onChange={() => setFormType('mantenimiento')}
                        className="text-blue-600 focus:ring-blue-500"
                      />
                      <span>Mantenimiento</span>
                    </label>
                    <label className="flex items-center gap-1.5 font-semibold cursor-pointer">
                      <input
                        type="radio"
                        name="formType"
                        checked={formType === 'auditoria'}
                        onChange={() => setFormType('auditoria')}
                        className="text-emerald-600 focus:ring-emerald-500"
                      />
                      <span>Auditoría</span>
                    </label>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Fecha</label>
                  <input
                    type="date"
                    required
                    value={formDate}
                    onChange={(e) => setFormDate(e.target.value)}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-blue-600"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Estado de Inspección</label>
                <select
                  value={formStatus}
                  onChange={(e: any) => setFormStatus(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-blue-600"
                >
                  <option value="Excelente">Excelente (Operación 100%)</option>
                  <option value="Conforme">Conforme (Observaciones menores)</option>
                  <option value="Accion Requerida">Acción Requerida (Atención Técnica)</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Notas Técnicas y de Campo</label>
                <textarea
                  rows={4}
                  required
                  placeholder="Escriba los pormenores del mantenimiento o auditoría técnica. Ejemplo: El ascensor 2 fue lubricado, bomba de agua purgada satisfactoriamente..."
                  value={formNotes}
                  onChange={(e) => setFormNotes(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-blue-600 text-slate-800"
                />
              </div>

              <div className="flex justify-end gap-2.5 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 border border-slate-200 rounded-lg text-xs font-bold text-slate-600 hover:bg-slate-50"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-4 py-2 bg-[#031430] hover:bg-[#0c234a] text-white text-xs font-bold rounded-lg flex items-center gap-1 disabled:opacity-50"
                >
                  {isSaving ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Subiendo...</span>
                    </>
                  ) : (
                    <>
                      <FileDown className="w-3.5 h-3.5" />
                      <span>Subir a Google Drive</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
