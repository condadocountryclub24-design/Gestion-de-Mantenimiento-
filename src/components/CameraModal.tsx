import React, { useState, useRef, useEffect } from 'react';
import { Camera, Upload, Check, X, RefreshCw, AlertCircle } from 'lucide-react';
import { MaintenanceTask, MaintenancePhoto } from '../types';

interface CameraModalProps {
  task: MaintenanceTask;
  onClose: () => void;
  onSavePhoto: (photo: MaintenancePhoto) => void;
  technicianName: string;
}

export const CameraModal: React.FC<CameraModalProps> = ({
  task,
  onClose,
  onSavePhoto,
  technicianName
}) => {
  const [photoType, setPhotoType] = useState<'antes' | 'durante' | 'despues'>('despues');
  const [caption, setCaption] = useState('');
  const [capturedDataUrl, setCapturedDataUrl] = useState<string | null>(null);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Start webcam
  const startCamera = async () => {
    try {
      setCameraError(null);
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } }
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
      setIsCameraActive(true);
    } catch (err: any) {
      console.warn('Camera access error:', err);
      setCameraError('No se pudo acceder a la cámara en vivo. Puedes subir una foto desde tu archivo.');
      setIsCameraActive(false);
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setIsCameraActive(false);
  };

  useEffect(() => {
    startCamera();
    return () => {
      stopCamera();
    };
  }, []);

  const handleCaptureSnapshot = () => {
    if (!videoRef.current || !canvasRef.current) return;
    const video = videoRef.current;
    const canvas = canvasRef.current;
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;

    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
      setCapturedDataUrl(dataUrl);
      stopCamera();
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setCapturedDataUrl(event.target.result as string);
          stopCamera();
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = () => {
    if (!capturedDataUrl) return;

    const newPhoto: MaintenancePhoto = {
      id: `photo_${Date.now()}`,
      type: photoType,
      url: capturedDataUrl,
      caption: caption || `Evidencia ${photoType} de ${task.title}`,
      timestamp: new Date().toLocaleString('es-ES'),
      technicianName: technicianName || 'Técnico de Mantenimiento'
    };

    onSavePhoto(newPhoto);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white border border-slate-200 rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl relative text-slate-900">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 text-lg font-bold"
        >
          <X className="w-5 h-5" />
        </button>

        <div>
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <Camera className="w-5 h-5 text-blue-600" />
            Tomar Fotografía de Evidencia
          </h3>
          <p className="text-xs text-slate-500 font-medium mt-0.5">{task.title}</p>
        </div>

        {/* Photo Type Selector */}
        <div className="flex gap-2 bg-slate-100 p-1.5 rounded-xl">
          {(['antes', 'durante', 'despues'] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setPhotoType(t)}
              className={`flex-1 py-1.5 text-xs font-semibold rounded-lg capitalize transition-all ${
                photoType === t ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        {/* Camera Feed or Captured Image */}
        <div className="relative aspect-video bg-slate-900 rounded-xl overflow-hidden border border-slate-200 flex items-center justify-center">
          {capturedDataUrl ? (
            <img src={capturedDataUrl} alt="Capturado" className="w-full h-full object-cover" />
          ) : isCameraActive ? (
            <video ref={videoRef} className="w-full h-full object-cover" autoPlay playsInline muted />
          ) : (
            <div className="p-6 text-center space-y-2">
              <AlertCircle className="w-8 h-8 text-amber-500 mx-auto" />
              <p className="text-xs text-slate-200">{cameraError || 'Cámara inactiva.'}</p>
              <button
                type="button"
                onClick={startCamera}
                className="px-3 py-1.5 bg-blue-600 text-white text-xs font-semibold rounded-lg shadow-sm"
              >
                Reintentar Cámara
              </button>
            </div>
          )}
          <canvas ref={canvasRef} className="hidden" />
        </div>

        {/* Controls */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          {!capturedDataUrl && isCameraActive && (
            <button
              type="button"
              onClick={handleCaptureSnapshot}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg flex items-center gap-1.5 shadow-md"
            >
              <Camera className="w-4 h-4" />
              Capturar Foto
            </button>
          )}

          {capturedDataUrl && (
            <button
              type="button"
              onClick={() => {
                setCapturedDataUrl(null);
                startCamera();
              }}
              className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg flex items-center gap-1 border border-slate-300"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Repetir Foto
            </button>
          )}

          {/* File upload fallback */}
          <label className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg border border-slate-300 cursor-pointer flex items-center gap-1.5 shadow-sm">
            <Upload className="w-3.5 h-3.5 text-blue-600" />
            <span>Subir de Archivo</span>
            <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
          </label>
        </div>

        {/* Caption */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Descripción / Notas de la Foto</label>
          <input
            type="text"
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder="Ej: Limpieza de filtros y verificación de presiones realizada..."
            className="w-full bg-white border border-slate-300 text-xs rounded-lg p-2.5 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium"
          />
        </div>

        <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs rounded-lg font-semibold border border-slate-300"
          >
            Cancelar
          </button>
          <button
            type="button"
            disabled={!capturedDataUrl}
            onClick={handleSave}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg shadow-md disabled:opacity-50 flex items-center gap-1.5"
          >
            <Check className="w-4 h-4" />
            Guardar Evidencia
          </button>
        </div>
      </div>
    </div>
  );
};
