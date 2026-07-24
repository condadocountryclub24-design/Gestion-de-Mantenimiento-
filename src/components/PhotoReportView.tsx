import React, { useState } from 'react';
import { Camera, Download, Filter, Building2, User, Clock, Image as ImageIcon, Plus } from 'lucide-react';
import { MaintenanceTask, Tower, MaintenancePhoto } from '../types';
import { generatePhotoReportPDF } from '../utils/pdfGenerator';

interface PhotoReportViewProps {
  tasks: MaintenanceTask[];
  towers: Tower[];
  selectedTowerId: string;
  onOpenPhotoCaptureForTask: (task: MaintenanceTask) => void;
}

export const PhotoReportView: React.FC<PhotoReportViewProps> = ({
  tasks,
  towers,
  selectedTowerId,
  onOpenPhotoCaptureForTask
}) => {
  const [activeTypeFilter, setActiveTypeFilter] = useState<string>('ALL');
  const [selectedImageModal, setSelectedImageModal] = useState<MaintenancePhoto | null>(null);

  const selectedTowerName =
    selectedTowerId === 'ALL'
      ? 'Todas las Torres'
      : towers.find((t) => t.id === selectedTowerId)?.name || 'Torre Seleccionada';

  const tasksWithPhotos = tasks.filter((t) => {
    if (selectedTowerId !== 'ALL' && t.towerId !== selectedTowerId) return false;
    return t.photos && t.photos.length > 0;
  });

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-5 rounded-xl border border-slate-200 shadow-sm text-slate-900">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <Camera className="w-5 h-5 text-blue-600" />
            Informe Fotográfico de Mantenimiento por Torres
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Registro visual y trazabilidad con evidencia de Antes / Después para la Junta de Propietarios.
          </p>
        </div>

        <button
          onClick={() => generatePhotoReportPDF(tasksWithPhotos, selectedTowerName)}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg shadow-md transition-all flex items-center gap-2 self-start md:self-auto"
        >
          <Download className="w-4 h-4" />
          Exportar Informe Fotográfico PDF
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 bg-white p-2 rounded-xl border border-slate-200 shadow-sm w-fit text-slate-900">
        {['ALL', 'antes', 'durante', 'despues'].map((type) => (
          <button
            key={type}
            onClick={() => setActiveTypeFilter(type)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition-all ${
              activeTypeFilter === type
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            {type === 'ALL' ? 'Todas las Fotos' : type}
          </button>
        ))}
      </div>

      {/* Photo Cards Grid */}
      <div className="space-y-6">
        {tasksWithPhotos.length === 0 ? (
          <div className="bg-white p-12 text-center rounded-xl border border-slate-200 shadow-sm space-y-3">
            <ImageIcon className="w-10 h-10 text-slate-400 mx-auto" />
            <h3 className="text-sm font-bold text-slate-800">Sin evidencias fotográficas aún para esta torre</h3>
            <p className="text-xs text-slate-500">
              Selecciona una tarea en la pestaña "Mantenimiento Mes a Mes" y haz clic en "Fotos" para tomar una captura.
            </p>
          </div>
        ) : (
          tasksWithPhotos.map((task) => {
            const photosToDisplay = task.photos.filter((p) =>
              activeTypeFilter === 'ALL' ? true : p.type === activeTypeFilter
            );

            if (photosToDisplay.length === 0) return null;

            return (
              <div key={task.id} className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-4 text-slate-900">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
                  <div>
                    <span className="text-[10px] font-bold text-blue-600 uppercase tracking-wider">
                      📍 {task.towerName}
                    </span>
                    <h3 className="text-sm font-bold text-slate-900 mt-0.5">{task.title}</h3>
                    <p className="text-xs text-slate-500 font-medium">{task.categoryName}</p>
                  </div>
                  <button
                    onClick={() => onOpenPhotoCaptureForTask(task)}
                    className="px-3 py-1.5 bg-slate-50 hover:bg-slate-100 text-slate-800 text-xs font-semibold rounded-lg border border-slate-300 flex items-center gap-1.5 self-start sm:self-auto transition-all shadow-sm"
                  >
                    <Plus className="w-3.5 h-3.5 text-blue-600" />
                    Añadir Foto
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {photosToDisplay.map((photo) => (
                    <div
                      key={photo.id}
                      onClick={() => setSelectedImageModal(photo)}
                      className="bg-slate-50 rounded-xl border border-slate-200 overflow-hidden hover:border-slate-300 transition-all cursor-pointer group shadow-sm"
                    >
                      <div className="relative h-48 bg-slate-900 overflow-hidden">
                        <img
                          src={photo.url}
                          alt={photo.caption}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                        <span
                          className={`absolute top-2 left-2 px-2 py-0.5 text-[10px] font-bold rounded uppercase shadow-sm ${
                            photo.type === 'despues'
                              ? 'bg-emerald-600 text-white'
                              : photo.type === 'antes'
                              ? 'bg-amber-500 text-slate-950'
                              : 'bg-blue-600 text-white'
                          }`}
                        >
                          {photo.type}
                        </span>
                      </div>
                      <div className="p-3 space-y-1">
                        <p className="text-xs font-bold text-slate-800 line-clamp-2">{photo.caption}</p>
                        <div className="flex items-center justify-between text-[10px] text-slate-500 pt-1 font-medium">
                          <span className="flex items-center gap-1">
                            <User className="w-3 h-3 text-blue-600" />
                            {photo.technicianName}
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {photo.timestamp}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Image Detail Modal */}
      {selectedImageModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-2xl w-full p-5 space-y-4 shadow-2xl relative text-slate-900">
            <button
              onClick={() => setSelectedImageModal(null)}
              className="absolute top-3 right-3 text-slate-400 hover:text-slate-800 text-lg font-bold p-1"
            >
              ✕
            </button>
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
              [Evidencia - {selectedImageModal.type}] {selectedImageModal.caption}
            </h3>
            <div className="rounded-xl overflow-hidden bg-slate-900 border border-slate-200">
              <img
                src={selectedImageModal.url}
                alt={selectedImageModal.caption}
                className="w-full max-h-[60vh] object-contain mx-auto"
              />
            </div>
            <div className="flex justify-between items-center text-xs text-slate-500 pt-2 border-t border-slate-100 font-medium">
              <span>👤 Capturado por: {selectedImageModal.technicianName}</span>
              <span>📅 Timestamp: {selectedImageModal.timestamp}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
