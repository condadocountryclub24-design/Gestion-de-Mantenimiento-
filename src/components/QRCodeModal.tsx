import React, { useState, useEffect, useRef } from 'react';
import { QrCode, Camera, Download, Printer, CheckCircle2, AlertTriangle, X, Search, Wrench, ShieldAlert, Sparkles, RefreshCw, Smartphone } from 'lucide-react';
import { QRCodeSVG, QRCodeCanvas } from 'qrcode.react';
import { Html5Qrcode } from 'html5-qrcode';
import { Tower, MaintenanceTask, EquipmentFailure, SystemCategory } from '../types';
import { EQUIPMENT_CATEGORIES } from '../data/categories';

interface QRCodeModalProps {
  towers: Tower[];
  tasks: MaintenanceTask[];
  failures: EquipmentFailure[];
  onClose: () => void;
  onOpenNewFailureForEquipment: (towerId: string, categoryKey: string, equipmentName: string) => void;
  onOpenTaskForEquipment?: (task: MaintenanceTask) => void;
}

export const QRCodeModal: React.FC<QRCodeModalProps> = ({
  towers,
  tasks,
  failures,
  onClose,
  onOpenNewFailureForEquipment,
  onOpenTaskForEquipment
}) => {
  const [activeTab, setActiveTab] = useState<'scan' | 'generator'>('scan');

  // Scanner state
  const [isScanning, setIsScanning] = useState(false);
  const [scanResult, setScanResult] = useState<string | null>(null);
  const [scanError, setScanError] = useState<string | null>(null);
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const scannerContainerId = 'qr-reader-container';

  // Generator state
  const [selectedTowerId, setSelectedTowerId] = useState<string>(towers[0]?.id || 't1');
  const [selectedCategoryKey, setSelectedCategoryKey] = useState<string>(EQUIPMENT_CATEGORIES[0]?.key || 'elevadores');
  const [customEquipmentName, setCustomEquipmentName] = useState<string>('');
  const [qrSize, setQrSize] = useState<number>(180);

  const selectedTower = towers.find((t) => t.id === selectedTowerId) || towers[0];
  const selectedCategory = EQUIPMENT_CATEGORIES.find((c) => c.key === selectedCategoryKey) || EQUIPMENT_CATEGORIES[0];
  const equipmentDisplayName = customEquipmentName || `${selectedCategory.name} - ${selectedTower.name}`;

  // Formatted QR Code Payload string
  const qrPayload = JSON.stringify({
    app: 'PH_MANTENIMIENTO',
    towerId: selectedTower.id,
    towerName: selectedTower.name,
    categoryKey: selectedCategory.key,
    categoryName: selectedCategory.name,
    equipmentName: equipmentDisplayName,
    code: `EQ-${selectedCategory.key.toUpperCase()}-${selectedTower.code}`
  });

  // Start QR Camera Scanner using Html5Qrcode
  const startScanner = async () => {
    setScanError(null);
    setIsScanning(true);

    try {
      if (!scannerRef.current) {
        scannerRef.current = new Html5Qrcode(scannerContainerId);
      }

      await scannerRef.current.start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 220, height: 220 } },
        (decodedText) => {
          handleScannedResult(decodedText);
          stopScanner();
        },
        (errorMessage) => {
          // Ignore transient scan errors
        }
      );
    } catch (err: any) {
      console.warn('QR Camera access error:', err);
      setScanError('No se pudo activar la cámara para escanear en vivo. Puede subir una imagen de QR o ingresar el código manualmente.');
      setIsScanning(false);
    }
  };

  const stopScanner = async () => {
    if (scannerRef.current && scannerRef.current.isScanning) {
      try {
        await scannerRef.current.stop();
      } catch (err) {
        console.error('Error stopping scanner:', err);
      }
    }
    setIsScanning(false);
  };

  useEffect(() => {
    if (activeTab === 'scan') {
      startScanner();
    } else {
      stopScanner();
    }

    return () => {
      stopScanner();
    };
  }, [activeTab]);

  const handleScannedResult = (rawText: string) => {
    setScanResult(rawText);
  };

  // Parse decoded payload
  const parsedQR = React.useMemo(() => {
    if (!scanResult) return null;
    try {
      const obj = JSON.parse(scanResult);
      if (obj && obj.equipmentName) return obj;
    } catch (e) {
      // Raw string fallback
    }

    // Try finding matched text in category names or towers
    const matchedCategory = EQUIPMENT_CATEGORIES.find((c) =>
      scanResult.toLowerCase().includes(c.key) || scanResult.toLowerCase().includes(c.name.toLowerCase())
    );
    const matchedTower = towers.find((t) =>
      scanResult.toLowerCase().includes(t.id) || scanResult.toLowerCase().includes(t.name.toLowerCase()) || scanResult.toLowerCase().includes(t.code.toLowerCase())
    );

    return {
      app: 'PH_MANTENIMIENTO',
      towerId: matchedTower?.id || towers[0]?.id || 't1',
      towerName: matchedTower?.name || towers[0]?.name || 'Torre 1',
      categoryKey: matchedCategory?.key || EQUIPMENT_CATEGORIES[0]?.key,
      categoryName: matchedCategory?.name || EQUIPMENT_CATEGORIES[0]?.name,
      equipmentName: scanResult,
      code: `EQ-SCAN-${Math.floor(Math.random() * 1000)}`
    };
  }, [scanResult, towers]);

  // Matching tasks & failures for parsed QR equipment
  const matchedTasks = React.useMemo(() => {
    if (!parsedQR) return [];
    return tasks.filter(
      (t) =>
        t.towerId === parsedQR.towerId ||
        t.categoryKey === parsedQR.categoryKey ||
        t.title.toLowerCase().includes(parsedQR.equipmentName.toLowerCase())
    );
  }, [parsedQR, tasks]);

  const matchedFailures = React.useMemo(() => {
    if (!parsedQR) return [];
    return failures.filter(
      (f) =>
        f.towerId === parsedQR.towerId ||
        f.categoryKey === parsedQR.categoryKey ||
        f.equipmentName.toLowerCase().includes(parsedQR.equipmentName.toLowerCase())
    );
  }, [parsedQR, failures]);

  // Download QR code canvas
  const downloadQRCode = () => {
    const canvas = document.getElementById('generated-qr-canvas') as HTMLCanvasElement;
    if (canvas) {
      const url = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.download = `QR_${selectedTower.code}_${selectedCategory.key}.png`;
      link.href = url;
      link.click();
    }
  };

  const printStickerTag = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 bg-slate-900/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white border border-slate-200 rounded-2xl max-w-xl w-full p-6 space-y-4 shadow-2xl text-slate-900 overflow-y-auto max-h-[90vh]">
        {/* Header */}
        <div className="flex justify-between items-center border-b border-slate-100 pb-3">
          <div className="flex items-center space-x-2">
            <div className="p-2 rounded-xl bg-purple-50 text-purple-600 border border-purple-200">
              <QrCode className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">Escaner y Generador de Códigos QR</h3>
              <p className="text-xs text-slate-500 font-medium">Gestión de Equipos y Etiquetas de Mantenimiento</p>
            </div>
          </div>
          <button
            onClick={() => {
              stopScanner();
              onClose();
            }}
            className="text-slate-400 hover:text-slate-600 font-bold p-1 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Selector */}
        <div className="flex bg-slate-100 p-1 rounded-xl text-xs font-bold">
          <button
            onClick={() => setActiveTab('scan')}
            className={`flex-1 py-2 rounded-lg flex items-center justify-center gap-2 transition-all cursor-pointer ${
              activeTab === 'scan' ? 'bg-white text-purple-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Camera className="w-4 h-4" />
            <span>Escanear Código QR</span>
          </button>
          <button
            onClick={() => setActiveTab('generator')}
            className={`flex-1 py-2 rounded-lg flex items-center justify-center gap-2 transition-all cursor-pointer ${
              activeTab === 'generator' ? 'bg-white text-purple-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <QrCode className="w-4 h-4" />
            <span>Generador de Etiquetas QR</span>
          </button>
        </div>

        {/* TAB 1: SCANNER */}
        {activeTab === 'scan' && (
          <div className="space-y-4">
            {!scanResult ? (
              <div className="space-y-3">
                <p className="text-xs text-slate-600 font-medium text-center">
                  Apunta la cámara del teléfono o tablet hacia el código QR pegado en el equipo o ascensor.
                </p>

                {/* Camera View Area */}
                <div className="relative bg-slate-900 rounded-2xl overflow-hidden min-h-[260px] flex items-center justify-center border-2 border-dashed border-purple-300">
                  <div id={scannerContainerId} className="w-full h-full"></div>

                  {!isScanning && (
                    <div className="text-center p-6 space-y-3">
                      <Camera className="w-10 h-10 text-slate-400 mx-auto animate-bounce" />
                      <p className="text-xs text-slate-300 font-medium">Cámara pausada o no disponible</p>
                      <button
                        onClick={startScanner}
                        className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold rounded-xl shadow-md transition-all inline-flex items-center gap-1.5"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                        Activar Cámara
                      </button>
                    </div>
                  )}
                </div>

                {scanError && (
                  <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-amber-800 text-xs font-medium">
                    {scanError}
                  </div>
                )}

                {/* Demo Quick QR Tester Buttons */}
                <div className="pt-2 border-t border-slate-100">
                  <span className="text-[11px] font-bold text-slate-500 block mb-2">Simular escaneo de prueba (Click para probar):</span>
                  <div className="flex flex-wrap gap-2">
                    {EQUIPMENT_CATEGORIES.slice(0, 4).map((cat) => (
                      <button
                        key={cat.key}
                        type="button"
                        onClick={() =>
                          handleScannedResult(
                            JSON.stringify({
                              app: 'PH_MANTENIMIENTO',
                              towerId: towers[0]?.id || 't1',
                              towerName: towers[0]?.name || 'Torre 1',
                              categoryKey: cat.key,
                              categoryName: cat.name,
                              equipmentName: `${cat.name} Principal`,
                              code: `EQ-${cat.key.toUpperCase()}-T1`
                            })
                          )
                        }
                        className="px-2.5 py-1 bg-slate-100 hover:bg-purple-50 hover:text-purple-700 hover:border-purple-300 border border-slate-200 text-[11px] font-semibold rounded-lg text-slate-700 transition-all cursor-pointer"
                      >
                        QR {cat.name}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              /* SCANNED RESULT FOUND CARD */
              <div className="bg-slate-50 p-5 rounded-2xl border border-purple-200 space-y-4">
                <div className="flex items-start justify-between border-b border-slate-200 pb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-purple-600 text-white flex items-center justify-center shrink-0 shadow-md">
                      <QrCode className="w-5 h-5" />
                    </div>
                    <div>
                      <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 text-[10px] font-extrabold rounded-full border border-emerald-300 uppercase">
                        ✓ Equipo Identificado
                      </span>
                      <h4 className="text-sm font-extrabold text-slate-900 mt-0.5">
                        {parsedQR?.equipmentName || scanResult}
                      </h4>
                      <p className="text-xs text-slate-500 font-medium">
                        Ubicación: <strong>{parsedQR?.towerName}</strong> • Sistema: <strong>{parsedQR?.categoryName}</strong>
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      setScanResult(null);
                      startScanner();
                    }}
                    className="text-xs font-bold text-purple-600 hover:text-purple-800 bg-purple-50 px-2.5 py-1 rounded-lg border border-purple-200"
                  >
                    Volver a Escanear
                  </button>
                </div>

                {/* Direct Action Buttons */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                  <button
                    onClick={() => {
                      if (parsedQR) {
                        onOpenNewFailureForEquipment(parsedQR.towerId, parsedQR.categoryKey, parsedQR.equipmentName);
                        onClose();
                      }
                    }}
                    className="p-3 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <ShieldAlert className="w-4 h-4" />
                    <span>Reportar Falla para este Equipo</span>
                  </button>

                  <button
                    onClick={() => {
                      if (matchedTasks.length > 0 && onOpenTaskForEquipment) {
                        onOpenTaskForEquipment(matchedTasks[0]);
                        onClose();
                      } else {
                        alert(`No hay mantenimientos pendientes registrados para el equipo "${parsedQR?.equipmentName}".`);
                      }
                    }}
                    className="p-3 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Ver / Completar Mantenimiento</span>
                  </button>
                </div>

                {/* Matched Maintenance Tasks */}
                <div className="space-y-2 pt-2">
                  <h5 className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                    <Wrench className="w-3.5 h-3.5 text-purple-600" />
                    Mantenimientos Vinculados ({matchedTasks.length}):
                  </h5>
                  {matchedTasks.length === 0 ? (
                    <p className="text-[11px] text-slate-500 italic">No hay tareas asociadas en el plan actual.</p>
                  ) : (
                    <div className="space-y-1.5 max-h-32 overflow-y-auto">
                      {matchedTasks.map((t) => (
                        <div key={t.id} className="p-2 bg-white rounded-lg border border-slate-200 text-xs flex justify-between items-center">
                          <div>
                            <div className="font-bold text-slate-800">{t.title}</div>
                            <span className="text-[10px] text-slate-500">Frecuencia: {t.frequency} • {t.status}</span>
                          </div>
                          <span className={`px-2 py-0.5 text-[10px] font-bold rounded-full ${
                            t.status === 'completado' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                          }`}>
                            {t.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: GENERATOR */}
        {activeTab === 'generator' && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              {/* Select Tower */}
              <div>
                <label className="block text-slate-700 font-bold mb-1">Torre o Edificio:</label>
                <select
                  value={selectedTowerId}
                  onChange={(e) => setSelectedTowerId(e.target.value)}
                  className="w-full p-2 bg-slate-50 border border-slate-300 rounded-xl font-medium focus:ring-2 focus:ring-purple-500"
                >
                  {towers.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name} ({t.code})
                    </option>
                  ))}
                </select>
              </div>

              {/* Select System Category */}
              <div>
                <label className="block text-slate-700 font-bold mb-1">Sistema o Categoría:</label>
                <select
                  value={selectedCategoryKey}
                  onChange={(e) => setSelectedCategoryKey(e.target.value)}
                  className="w-full p-2 bg-slate-50 border border-slate-300 rounded-xl font-medium focus:ring-2 focus:ring-purple-500"
                >
                  {EQUIPMENT_CATEGORIES.map((c) => (
                    <option key={c.key} value={c.key}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Custom Equipment Name */}
            <div className="text-xs">
              <label className="block text-slate-700 font-bold mb-1">Nombre Específico del Equipo / Etiqueta:</label>
              <input
                type="text"
                value={customEquipmentName}
                onChange={(e) => setCustomEquipmentName(e.target.value)}
                placeholder={`Ej. Ascensor 1, Bomba Sumergible B-2, Planta Cummins 500kVA`}
                className="w-full p-2 bg-slate-50 border border-slate-300 rounded-xl font-medium focus:ring-2 focus:ring-purple-500 text-slate-900"
              />
            </div>

            {/* Sticker Tag Preview Card */}
            <div className="p-6 bg-slate-900 text-white rounded-2xl shadow-xl border border-slate-800 flex flex-col items-center space-y-4 print:bg-white print:text-black">
              <div className="text-center">
                <span className="text-[10px] font-extrabold tracking-widest text-purple-400 uppercase">
                  PH CONDADO COUNTRY CLUB — CONTROL DE EQUIPOS
                </span>
                <h4 className="text-base font-extrabold text-white mt-1">{equipmentDisplayName}</h4>
                <p className="text-xs text-slate-300 font-medium">
                  {selectedTower.name} • {selectedCategory.name}
                </p>
              </div>

              {/* Rendered Canvas & SVG for Download & Print */}
              <div className="p-4 bg-white rounded-xl shadow-inner border border-slate-200">
                <QRCodeCanvas
                  id="generated-qr-canvas"
                  value={qrPayload}
                  size={qrSize}
                  level="H"
                  includeMargin={true}
                />
              </div>

              <div className="text-center font-mono text-[10px] text-purple-300 bg-purple-950/60 px-3 py-1 rounded-full border border-purple-800/50">
                CODIGO QR: EQ-{selectedCategory.key.toUpperCase()}-{selectedTower.code}
              </div>
            </div>

            {/* Export Actions */}
            <div className="flex gap-2 pt-2">
              <button
                onClick={downloadQRCode}
                className="flex-1 py-2.5 bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold rounded-xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>Descargar Imagen PNG</span>
              </button>
              <button
                onClick={printStickerTag}
                className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold rounded-xl border border-slate-300 transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                <span>Imprimir Etiqueta</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
