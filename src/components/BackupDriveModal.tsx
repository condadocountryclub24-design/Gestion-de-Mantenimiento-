import React, { useState } from 'react';
import {
  HardDrive,
  Download,
  Upload,
  X,
  CheckCircle2,
  AlertTriangle,
  Loader2,
  FileJson,
  CloudUpload,
  Lock,
  RefreshCw,
  FolderCheck
} from 'lucide-react';
import {
  googleSignIn,
  getAccessToken
} from '../utils/googleAuth';
import { User as FirebaseUser } from 'firebase/auth';
import {
  Tower,
  User,
  MaintenanceTask,
  EquipmentFailure,
  SupplierVisit,
  GanttItem,
  TowerAudit,
  EquipmentItem
} from '../types';

interface BackupDriveModalProps {
  towers: Tower[];
  users: User[];
  tasks: MaintenanceTask[];
  failures: EquipmentFailure[];
  supplierVisits: SupplierVisit[];
  audits: TowerAudit[];
  equipmentList: EquipmentItem[];
  ganttItems: GanttItem[];
  onClose: () => void;
  onRestoreBackup: (data: {
    tasks?: MaintenanceTask[];
    failures?: EquipmentFailure[];
    supplierVisits?: SupplierVisit[];
    audits?: TowerAudit[];
    equipmentList?: EquipmentItem[];
    ganttItems?: GanttItem[];
    users?: User[];
  }) => void;
  onClearData: () => void;
}

export const BackupDriveModal: React.FC<BackupDriveModalProps> = ({
  towers,
  users,
  tasks,
  failures,
  supplierVisits,
  audits,
  equipmentList,
  ganttItems,
  onClose,
  onRestoreBackup,
  onClearData
}) => {
  const [isUploadingToDrive, setIsUploadingToDrive] = useState(false);
  const [driveSuccessMsg, setDriveSuccessMsg] = useState<string | null>(null);
  const [driveErrorMsg, setDriveErrorMsg] = useState<string | null>(null);
  const [importError, setImportError] = useState<string | null>(null);
  const [importSuccess, setImportSuccess] = useState<string | null>(null);

  // Generate full JSON backup payload
  const getBackupPayload = () => {
    return {
      metadata: {
        appName: 'Condado Country Club - Mantenimiento de Torres',
        version: '2.0.0',
        exportedAt: new Date().toISOString(),
        exportedBy: 'Administración de Sistema',
        counts: {
          tasks: tasks.length,
          failures: failures.length,
          equipment: equipmentList.length,
          visits: supplierVisits.length,
          audits: audits.length
        }
      },
      towers,
      users,
      tasks,
      failures,
      supplierVisits,
      audits,
      equipmentList,
      ganttItems
    };
  };

  // Download Backup file (.json)
  const handleDownloadLocalJson = () => {
    const payload = getBackupPayload();
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(payload, null, 2));
    const downloadAnchor = document.createElement('a');
    const dateStr = new Date().toISOString().split('T')[0];
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `Respaldo_PH_Condado_Country_Club_${dateStr}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  // Restore from local JSON file
  const handleRestoreFromFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    setImportError(null);
    setImportSuccess(null);

    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target?.result as string;
        const parsed = JSON.parse(text);

        if (!parsed || (typeof parsed !== 'object')) {
          throw new Error('Formato de archivo inválido.');
        }

        onRestoreBackup({
          tasks: Array.isArray(parsed.tasks) ? parsed.tasks : undefined,
          failures: Array.isArray(parsed.failures) ? parsed.failures : undefined,
          supplierVisits: Array.isArray(parsed.supplierVisits) ? parsed.supplierVisits : undefined,
          audits: Array.isArray(parsed.audits) ? parsed.audits : undefined,
          equipmentList: Array.isArray(parsed.equipmentList) ? parsed.equipmentList : undefined,
          ganttItems: Array.isArray(parsed.ganttItems) ? parsed.ganttItems : undefined,
          users: Array.isArray(parsed.users) ? parsed.users : undefined
        });

        setImportSuccess('¡Copia de seguridad restaurada correctamente en el sistema!');
      } catch (err: any) {
        console.error('Error parsing backup file:', err);
        setImportError('El archivo seleccionado no es un respaldo válido en formato JSON.');
      }
    };
    reader.readAsText(file);
  };

  // Helper to find or create a folder in Google Drive
  const getOrCreateFolder = async (accessToken: string, folderName: string, parentId: string = 'root'): Promise<string> => {
    const query = `mimeType = 'application/vnd.google-apps.folder' and name = '${folderName}' and '${parentId}' in parents and trashed = false`;
    const url = `https://www.googleapis.com/drive/v3/files?q=${encodeURIComponent(query)}&fields=files(id,name)`;
    const res = await fetch(url, { headers: { Authorization: `Bearer ${accessToken}` } });

    if (res.ok) {
      const data = await res.json();
      if (data.files && data.files.length > 0) {
        return data.files[0].id;
      }
    }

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

    if (!createRes.ok) throw new Error(`Error creando la carpeta ${folderName} en Drive.`);
    const created = await createRes.json();
    return created.id;
  };

  // Save full JSON backup payload to Google Drive
  const handleSaveToGoogleDrive = async () => {
    setIsUploadingToDrive(true);
    setDriveErrorMsg(null);
    setDriveSuccessMsg(null);

    try {
      let accessToken = await getAccessToken();

      if (!accessToken) {
        const authRes = await googleSignIn();
        if (!authRes) {
          throw new Error('Se requiere autenticación con Google para guardar en Drive.');
        }
        accessToken = authRes.accessToken;
      }

      if (!accessToken) throw new Error('No se pudo obtener el token de acceso de Google Drive.');

      // Resolve Folder hierarchy in Drive
      const rootFolderId = await getOrCreateFolder(accessToken, 'Condado Country Club - Mantenimiento de Torres', 'root');
      const backupFolderId = await getOrCreateFolder(accessToken, 'Respaldos y Copias de Seguridad', rootFolderId);

      const dateStr = new Date().toISOString().replace(/:/g, '-').split('.')[0];
      const fileName = `Respaldo_Sistema_PH_Condado_${dateStr}.json`;
      const payload = getBackupPayload();

      // 1. Create file metadata in Drive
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

      if (!metadataRes.ok) throw new Error('Error al registrar metadatos del respaldo en Drive');
      const fileData = await metadataRes.json();

      // 2. Upload JSON content
      const uploadRes = await fetch(`https://www.googleapis.com/upload/drive/v3/files/${fileData.id}?uploadType=media`, {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload, null, 2)
      });

      if (!uploadRes.ok) throw new Error('Error al subir el contenido del archivo a Google Drive.');

      setDriveSuccessMsg(`¡Copia de seguridad guardada con éxito en Google Drive! Archivo: "${fileName}"`);

    } catch (err: any) {
      console.error('Error saving backup to Drive:', err);
      setDriveErrorMsg(err.message || 'Ocurrió un error al guardar en Google Drive.');
    } finally {
      setIsUploadingToDrive(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fadeIn overflow-y-auto">
      <div className="bg-white border border-slate-200 text-slate-900 rounded-2xl max-w-xl w-full p-6 shadow-2xl relative my-8 space-y-5">
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="flex items-center space-x-3 pb-4 border-b border-slate-100">
          <div className="p-3 bg-blue-100 text-blue-700 rounded-xl border border-blue-200 shrink-0">
            <HardDrive className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900">Respaldos y Copias de Seguridad en la Nube</h2>
            <p className="text-xs text-slate-500">
              Guarde sus tareas, equipos, fallas y auditorías en Google Drive o descargue una copia JSON local.
            </p>
          </div>
        </div>

        {/* Drive Success / Error messages */}
        {driveSuccessMsg && (
          <div className="p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-xl flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span className="font-semibold">{driveSuccessMsg}</span>
          </div>
        )}

        {driveErrorMsg && (
          <div className="p-3.5 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
            <span className="font-semibold">{driveErrorMsg}</span>
          </div>
        )}

        {importSuccess && (
          <div className="p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-xl flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span className="font-semibold">{importSuccess}</span>
          </div>
        )}

        {importError && (
          <div className="p-3.5 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
            <span className="font-semibold">{importError}</span>
          </div>
        )}

        {/* Current State Summary Pill */}
        <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
          <div className="bg-white p-2.5 rounded-lg border border-slate-200 shadow-xs">
            <span className="block text-lg font-extrabold text-blue-700">{equipmentList.length}</span>
            <span className="text-[10px] font-bold text-slate-500 uppercase">Equipos</span>
          </div>
          <div className="bg-white p-2.5 rounded-lg border border-slate-200 shadow-xs">
            <span className="block text-lg font-extrabold text-emerald-700">{tasks.length}</span>
            <span className="text-[10px] font-bold text-slate-500 uppercase">Tareas</span>
          </div>
          <div className="bg-white p-2.5 rounded-lg border border-slate-200 shadow-xs">
            <span className="block text-lg font-extrabold text-red-700">{failures.length}</span>
            <span className="text-[10px] font-bold text-slate-500 uppercase">Fallas</span>
          </div>
          <div className="bg-white p-2.5 rounded-lg border border-slate-200 shadow-xs">
            <span className="block text-lg font-extrabold text-purple-700">{audits.length}</span>
            <span className="text-[10px] font-bold text-slate-500 uppercase">Auditorías</span>
          </div>
        </div>

        {/* Backup Options */}
        <div className="space-y-3">
          <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Opciones de Respaldo</h3>

          {/* Option 1: Direct Google Drive Backup */}
          <button
            onClick={handleSaveToGoogleDrive}
            disabled={isUploadingToDrive}
            className="w-full p-4 bg-gradient-to-r from-[#031430] to-[#0c2e63] text-white hover:from-[#082048] hover:to-[#123e80] rounded-xl font-bold text-xs shadow-md transition-all flex items-center justify-between cursor-pointer disabled:opacity-60"
          >
            <div className="flex items-center gap-3 text-left">
              <div className="w-9 h-9 rounded-lg bg-white/10 flex items-center justify-center shrink-0">
                <CloudUpload className="w-5 h-5 text-amber-300" />
              </div>
              <div>
                <span className="block text-sm font-bold">Guardar Copia de Seguridad en Google Drive</span>
                <span className="text-[11px] text-slate-300 font-normal">
                  Guarda un archivo de respaldo codificado en la carpeta raíz de su Google Drive.
                </span>
              </div>
            </div>

            {isUploadingToDrive ? (
              <Loader2 className="w-5 h-5 animate-spin text-amber-300 shrink-0" />
            ) : (
              <FolderCheck className="w-5 h-5 text-amber-300 shrink-0" />
            )}
          </button>

          {/* Option 2: Download Local JSON */}
          <button
            onClick={handleDownloadLocalJson}
            className="w-full p-3.5 bg-white hover:bg-slate-50 text-slate-800 border border-slate-300 rounded-xl font-bold text-xs shadow-xs transition-all flex items-center justify-between cursor-pointer"
          >
            <div className="flex items-center gap-3 text-left">
              <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
                <FileJson className="w-4 h-4" />
              </div>
              <div>
                <span className="block text-xs font-bold text-slate-900">Descargar Copia de Seguridad Local (.JSON)</span>
                <span className="text-[10px] text-slate-500">Descarga inmediata del archivo de respaldo en su computadora.</span>
              </div>
            </div>
            <Download className="w-4 h-4 text-emerald-600 shrink-0" />
          </button>

          {/* Option 3: Restore Backup File */}
          <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
            <span className="block text-xs font-bold text-slate-800">Restaurar Copia de Seguridad desde Archivo JSON</span>
            <p className="text-[10px] text-slate-500">Seleccione un archivo de respaldo guardado previamente para cargar sus datos en el sistema.</p>
            <label className="inline-flex items-center gap-2 px-3.5 py-2 bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold rounded-lg cursor-pointer transition-all shadow-xs">
              <Upload className="w-3.5 h-3.5" />
              <span>Seleccionar Archivo .JSON</span>
              <input
                type="file"
                accept=".json"
                onChange={handleRestoreFromFile}
                className="hidden"
              />
            </label>
          </div>
        </div>

        {/* Clear Data section */}
        <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
          <div className="text-left">
            <span className="block text-xs font-bold text-red-600">¿Desea iniciar la plataforma limpia?</span>
            <span className="text-[10px] text-slate-500">Elimina las tareas de prueba para comenzar a cargar información real.</span>
          </div>
          <button
            onClick={() => {
              onClearData();
              onClose();
            }}
            className="px-3.5 py-2 bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 text-xs font-bold rounded-xl transition-all cursor-pointer shrink-0"
          >
            Vaciar Ejemplos
          </button>
        </div>
      </div>
    </div>
  );
};
