import React, { useState } from 'react';
import { X, Upload, FileSpreadsheet, ArrowRight, CheckCircle2, AlertCircle, HelpCircle, Download, Table, Layers } from 'lucide-react';
import * as XLSX from 'xlsx';
import { EquipmentItem, Tower } from '../types';
import { EQUIPMENT_CATEGORIES } from '../data/categories';

interface BulkImportEquipmentModalProps {
  towers: Tower[];
  onClose: () => void;
  onImportSuccess: (newItems: EquipmentItem[]) => void;
}

// System Target Fields for Mapping
interface FieldMappingOption {
  key: keyof EquipmentItem | 'customSpecs';
  label: string;
  required?: boolean;
  description: string;
}

const TARGET_FIELDS: FieldMappingOption[] = [
  { key: 'name', label: 'Nombre del Equipo', required: true, description: 'Ej: Elevador Principal 01, Bomba Suburbana' },
  { key: 'brand', label: 'Marca / Fabricante', required: true, description: 'Ej: Otis, Cummins, Grundfos' },
  { key: 'model', label: 'Modelo del Equipo', required: false, description: 'Ej: Gen2-Regen, C500D5e' },
  { key: 'maintenanceCompany', label: 'Compañía de Mantenimiento', required: true, description: 'Ej: Otis Elevator Co., Electromecánica' },
  { key: 'serialNumber', label: 'Número de Serie', required: false, description: 'Ej: SN-9982-PAN' },
  { key: 'towerName', label: 'Torre / Ubicación', required: false, description: 'Ej: Torre 100, Áreas Comunes' },
  { key: 'categoryName', label: 'Categoría / Sistema', required: false, description: 'Ej: Elevadores, Bombas, Generadores' },
  { key: 'maintenanceContactPhone', label: 'Teléfono Contratista', required: false, description: 'Ej: +507 300-8800' },
  { key: 'maintenanceContactEmail', label: 'Correo Contratista', required: false, description: 'Ej: soporte@empresa.com' },
  { key: 'locationDetails', label: 'Ubicación Detallada', required: false, description: 'Ej: Cuarto de Máquinas Piso 25' },
  { key: 'installationDate', label: 'Fecha de Instalación', required: false, description: 'YYYY-MM-DD' },
  { key: 'warrantyExpiration', label: 'Vencimiento Garantía', required: false, description: 'YYYY-MM-DD' }
];

export const BulkImportEquipmentModal: React.FC<BulkImportEquipmentModalProps> = ({
  towers,
  onClose,
  onImportSuccess
}) => {
  const [step, setStep] = useState<'upload' | 'map' | 'preview'>('upload');
  const [fileName, setFileName] = useState<string>('');
  const [rawHeaders, setRawHeaders] = useState<string[]>([]);
  const [rawRows, setRawRows] = useState<Record<string, any>[]>([]);

  // Mapping state: targetFieldKey -> selectedHeaderName
  const [columnMap, setColumnMap] = useState<Record<string, string>>({});

  // Default fallback selections for missing tower/category
  const [defaultTowerId, setDefaultTowerId] = useState<string>(towers[0]?.id || 'torre_100');
  const [defaultCategoryKey, setDefaultCategoryKey] = useState<string>(EQUIPMENT_CATEGORIES[0]?.key || 'elevadores');

  // Generated Items for Preview
  const [parsedEquipmentItems, setParsedEquipmentItems] = useState<EquipmentItem[]>([]);

  // 1. Handle File Upload
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileName(file.name);
    const reader = new FileReader();

    reader.onload = (evt) => {
      try {
        const bstr = evt.target?.result;
        const workbook = XLSX.read(bstr, { type: 'binary' });
        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];

        // Parse to JSON array of objects with headers
        const jsonRows = XLSX.utils.sheet_to_json<Record<string, any>>(worksheet, { defval: '' });

        if (jsonRows.length === 0) {
          alert('El archivo no contiene filas con datos válidos.');
          return;
        }

        // Extract raw header keys from first row
        const headers = Object.keys(jsonRows[0]);
        setRawHeaders(headers);
        setRawRows(jsonRows);

        // Auto-guess mapping based on header titles
        const autoMap: Record<string, string> = {};
        TARGET_FIELDS.forEach((tf) => {
          const matchedHeader = headers.find((h) => {
            const hLower = h.toLowerCase().trim();
            if (tf.key === 'name' && (hLower.includes('nombre') || hLower.includes('equipo') || hLower.includes('item') || hLower.includes('descripcion'))) return true;
            if (tf.key === 'brand' && (hLower.includes('marca') || hLower.includes('brand') || hLower.includes('fabricante'))) return true;
            if (tf.key === 'model' && (hLower.includes('modelo') || hLower.includes('model'))) return true;
            if (tf.key === 'maintenanceCompany' && (hLower.includes('compa') || hLower.includes('empresa') || hLower.includes('contratista') || hLower.includes('mantenimiento') || hLower.includes('proveedor'))) return true;
            if (tf.key === 'serialNumber' && (hLower.includes('serie') || hLower.includes('serial') || hLower.includes('sn'))) return true;
            if (tf.key === 'towerName' && (hLower.includes('torre') || hLower.includes('edificio') || hLower.includes('ubicacion'))) return true;
            if (tf.key === 'categoryName' && (hLower.includes('categoria') || hLower.includes('sistema') || hLower.includes('tipo'))) return true;
            if (tf.key === 'maintenanceContactPhone' && (hLower.includes('telefono') || hLower.includes('tel') || hLower.includes('celular') || hLower.includes('phone'))) return true;
            if (tf.key === 'maintenanceContactEmail' && (hLower.includes('correo') || hLower.includes('email') || hLower.includes('mail'))) return true;
            if (tf.key === 'locationDetails' && (hLower.includes('piso') || hLower.includes('detalle') || hLower.includes('lugar'))) return true;
            if (tf.key === 'installationDate' && (hLower.includes('instal') || hLower.includes('fecha_instalacion'))) return true;
            if (tf.key === 'warrantyExpiration' && (hLower.includes('garant') || hLower.includes('vencimiento'))) return true;
            return false;
          });
          if (matchedHeader) {
            autoMap[tf.key] = matchedHeader;
          }
        });

        setColumnMap(autoMap);
        setStep('map');
      } catch (error) {
        console.error('Error al leer archivo Excel/CSV:', error);
        alert('Ocurrió un error al procesar el archivo. Asegúrese de que sea un archivo Excel (.xlsx, .xls) o CSV válido.');
      }
    };

    reader.readAsBinaryString(file);
  };

  // 2. Generate Download Template CSV
  const handleDownloadTemplate = () => {
    const templateData = [
      {
        'Nombre del Equipo': 'Elevador Secundario 03',
        'Marca': 'Otis',
        'Modelo': 'Gen2 Switch',
        'Compañia de Mantenimiento': 'Otis Elevator Co.',
        'Numero de Serie': 'OTIS-88219-PAN',
        'Torre': 'Torre 100 - Residencial',
        'Categoria': 'Elevadores y Escaleras',
        'Telefono Contratista': '+507 300-8800',
        'Correo Contratista': 'soporte@otis.com',
        'Ubicacion Detallada': 'Torre 100 Cuarto de Máquinas',
        'Fecha Instalacion': '2022-05-10',
        'Vencimiento Garantia': '2027-05-10'
      },
      {
        'Nombre del Equipo': 'Bomba de Presión B-01',
        'Marca': 'Grundfos',
        'Modelo': 'CR 15-3',
        'Compañia de Mantenimiento': 'Bombas Industriales S.A.',
        'Numero de Serie': 'GF-99212',
        'Torre': 'Torre 200 - Residencial',
        'Categoria': 'Bombas y Piscinas',
        'Telefono Contratista': '+507 236-9000',
        'Correo Contratista': 'contacto@bombas.com',
        'Ubicacion Detallada': 'Sótano Cuarto de Agua',
        'Fecha Instalacion': '2021-08-15',
        'Vencimiento Garantia': '2024-08-15'
      }
    ];

    const worksheet = XLSX.utils.json_to_sheet(templateData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Plantilla_Equipos');
    XLSX.writeFile(workbook, 'Plantilla_Importacion_Equipos_PH.xlsx');
  };

  // 3. Process Rows with Mapped Headers
  const handleProceedToPreview = () => {
    // Validate required fields mapped
    if (!columnMap['name']) {
      alert('La columna "Nombre del Equipo" es obligatoria. Por favor selecciónela.');
      return;
    }
    if (!columnMap['brand']) {
      alert('La columna "Marca / Fabricante" es obligatoria. Por favor selecciónela.');
      return;
    }
    if (!columnMap['maintenanceCompany']) {
      alert('La columna "Compañía de Mantenimiento" es obligatoria. Por favor selecciónela.');
      return;
    }

    const defaultTower = towers.find((t) => t.id === defaultTowerId) || towers[0];
    const defaultCategory = EQUIPMENT_CATEGORIES.find((c) => c.key === defaultCategoryKey) || EQUIPMENT_CATEGORIES[0];

    const generatedItems: EquipmentItem[] = rawRows.map((row, index) => {
      const nameVal = String(row[columnMap['name']] || '').trim() || `Equipo Importado #${index + 1}`;
      const brandVal = String(row[columnMap['brand']] || '').trim() || 'Desconocida';
      const modelVal = String(row[columnMap['model']] || '').trim() || 'N/A';
      const companyVal = String(row[columnMap['maintenanceCompany']] || '').trim() || 'Contratista por Asignar';
      const serialVal = String(row[columnMap['serialNumber']] || '').trim();
      const phoneVal = String(row[columnMap['maintenanceContactPhone']] || '').trim();
      const emailVal = String(row[columnMap['maintenanceContactEmail']] || '').trim();
      const locationVal = String(row[columnMap['locationDetails']] || '').trim();
      const installDateVal = String(row[columnMap['installationDate']] || '').trim() || new Date().toISOString().split('T')[0];
      const warrantyVal = String(row[columnMap['warrantyExpiration']] || '').trim();

      // Resolve Tower
      const rowTowerStr = String(row[columnMap['towerName']] || '').toLowerCase();
      const matchedTower = towers.find(
        (t) => rowTowerStr.includes(t.name.toLowerCase()) || rowTowerStr.includes(t.code.toLowerCase())
      ) || defaultTower;

      // Resolve Category
      const rowCatStr = String(row[columnMap['categoryName']] || '').toLowerCase();
      const matchedCategory = EQUIPMENT_CATEGORIES.find(
        (c) => rowCatStr.includes(c.key) || rowCatStr.includes(c.name.toLowerCase())
      ) || defaultCategory;

      const code = `EQ-${matchedCategory.key.substring(0, 3).toUpperCase()}-${matchedTower.code}-${Math.floor(10 + Math.random() * 90)}`;

      return {
        id: `eq_imp_${Date.now()}_${index}`,
        name: nameVal,
        code,
        categoryKey: matchedCategory.key,
        categoryName: matchedCategory.name,
        towerId: matchedTower.id,
        towerName: matchedTower.name,
        brand: brandVal,
        model: modelVal,
        serialNumber: serialVal || undefined,
        maintenanceCompany: companyVal,
        maintenanceContactPhone: phoneVal || undefined,
        maintenanceContactEmail: emailVal || undefined,
        photoUrl: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=800&auto=format&fit=crop&q=80',
        installationDate: installDateVal,
        warrantyExpiration: warrantyVal || undefined,
        status: 'operativo',
        locationDetails: locationVal || `${matchedTower.name} — Ubicación Central`,
        notes: [
          {
            id: `n_imp_${Date.now()}_${index}`,
            date: new Date().toISOString().split('T')[0],
            author: 'Importación Masiva Excel',
            text: `Equipo importado masivamente desde archivo (${fileName}).`,
            type: 'inspeccion'
          }
        ]
      };
    });

    setParsedEquipmentItems(generatedItems);
    setStep('preview');
  };

  // 4. Final Import Action
  const handleFinalImport = () => {
    if (parsedEquipmentItems.length === 0) return;
    onImportSuccess(parsedEquipmentItems);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-slate-900/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white border border-slate-200 rounded-2xl max-w-3xl w-full p-6 space-y-5 shadow-2xl text-slate-900 overflow-y-auto max-h-[90vh]">
        {/* Modal Header */}
        <div className="flex justify-between items-center border-b border-slate-100 pb-3">
          <div className="flex items-center space-x-2">
            <div className="p-2 rounded-xl bg-purple-50 text-purple-600 border border-purple-200">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Importación Masiva de Equipos (Excel / CSV)
              </h3>
              <p className="text-xs text-slate-500 font-medium">
                Carga de inventario con mapeo inteligente de marcas, modelos y contratistas
              </p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 font-bold p-1 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* STEP PROGRESS INDICATOR */}
        <div className="flex items-center justify-between px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-600">
          <div className={`flex items-center gap-1.5 ${step === 'upload' ? 'text-purple-700' : 'text-slate-400'}`}>
            <span className="w-5 h-5 rounded-full bg-purple-100 text-purple-700 flex items-center justify-center text-[10px]">1</span>
            <span>Cargar Archivo</span>
          </div>
          <ArrowRight className="w-3.5 h-3.5 text-slate-300" />
          <div className={`flex items-center gap-1.5 ${step === 'map' ? 'text-purple-700' : 'text-slate-400'}`}>
            <span className="w-5 h-5 rounded-full bg-purple-100 text-purple-700 flex items-center justify-center text-[10px]">2</span>
            <span>Mapear Columnas</span>
          </div>
          <ArrowRight className="w-3.5 h-3.5 text-slate-300" />
          <div className={`flex items-center gap-1.5 ${step === 'preview' ? 'text-purple-700' : 'text-slate-400'}`}>
            <span className="w-5 h-5 rounded-full bg-purple-100 text-purple-700 flex items-center justify-center text-[10px]">3</span>
            <span>Previsualización e Importar</span>
          </div>
        </div>

        {/* STEP 1: UPLOAD FILE */}
        {step === 'upload' && (
          <div className="space-y-5">
            <div className="border-2 border-dashed border-purple-200 hover:border-purple-500 bg-purple-50/40 rounded-2xl p-8 text-center space-y-3 transition-all">
              <Upload className="w-10 h-10 text-purple-600 mx-auto" />
              <div className="space-y-1">
                <p className="text-sm font-bold text-slate-900">Seleccione o arrastre su archivo Excel o CSV</p>
                <p className="text-xs text-slate-500">Soporta formatos .xlsx, .xls y .csv</p>
              </div>

              <label className="inline-flex items-center gap-2 px-5 py-2.5 bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs rounded-xl shadow-md transition-all cursor-pointer">
                <FileSpreadsheet className="w-4 h-4" /> Buscar Archivo
                <input
                  type="file"
                  accept=".xlsx, .xls, .csv"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>
            </div>

            {/* Template Download Box */}
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl flex items-center justify-between text-xs">
              <div className="space-y-0.5">
                <p className="font-bold text-slate-800">¿No está seguro del formato de las columnas?</p>
                <p className="text-slate-500">Descargue la plantilla de ejemplo para llenar sus datos fácilmente.</p>
              </div>

              <button
                type="button"
                onClick={handleDownloadTemplate}
                className="px-3.5 py-2 bg-white hover:bg-slate-100 border border-slate-300 text-slate-700 font-bold rounded-xl transition-all flex items-center gap-1.5 shrink-0"
              >
                <Download className="w-3.5 h-3.5 text-purple-600" /> Descargar Plantilla
              </button>
            </div>
          </div>
        )}

        {/* STEP 2: MAP COLUMNS */}
        {step === 'map' && (
          <div className="space-y-5">
            <div className="flex items-center justify-between bg-purple-50 border border-purple-200 p-3 rounded-xl text-xs">
              <span className="font-bold text-purple-900">Archivo detectado: {fileName}</span>
              <span className="text-purple-700 font-medium">{rawRows.length} Filas registradas</span>
            </div>

            <div className="space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Mapeo de Columnas del Archivo vs Campos del PH:
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[50vh] overflow-y-auto pr-1">
                {TARGET_FIELDS.map((tf) => (
                  <div key={tf.key} className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
                    <div className="flex justify-between items-center">
                      <label className="text-xs font-bold text-slate-800">
                        {tf.label} {tf.required && <span className="text-red-500">*</span>}
                      </label>
                      <span className="text-[10px] text-slate-400">{tf.description}</span>
                    </div>

                    <select
                      value={columnMap[tf.key] || ''}
                      onChange={(e) => setColumnMap({ ...columnMap, [tf.key]: e.target.value })}
                      className="w-full p-2 bg-white border border-slate-300 rounded-lg text-xs font-medium focus:ring-2 focus:ring-purple-500"
                    >
                      <option value="">-- No mapear (Dejar en blanco) --</option>
                      {rawHeaders.map((h) => (
                        <option key={h} value={h}>
                          Columna Excel: "{h}"
                        </option>
                      ))}
                    </select>
                  </div>
                ))}
              </div>
            </div>

            {/* Fallbacks */}
            <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-2 text-xs">
              <span className="font-bold text-slate-800 block">Valores por defecto si la fila no especifica Torre o Categoría:</span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 font-medium mb-1">Torre por Defecto:</label>
                  <select
                    value={defaultTowerId}
                    onChange={(e) => setDefaultTowerId(e.target.value)}
                    className="w-full p-2 bg-white border border-slate-300 rounded-lg"
                  >
                    {towers.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name} ({t.code})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-600 font-medium mb-1">Categoría por Defecto:</label>
                  <select
                    value={defaultCategoryKey}
                    onChange={(e) => setDefaultCategoryKey(e.target.value)}
                    className="w-full p-2 bg-white border border-slate-300 rounded-lg"
                  >
                    {EQUIPMENT_CATEGORIES.map((c) => (
                      <option key={c.key} value={c.key}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                onClick={() => setStep('upload')}
                className="py-2.5 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs"
              >
                Atrás
              </button>
              <button
                onClick={handleProceedToPreview}
                className="flex-1 py-2.5 bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center justify-center gap-1.5"
              >
                <span>Generar Previsualización de Datos</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: PREVIEW & CONFIRM IMPORT */}
        {step === 'preview' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold text-slate-700">
                Se importarían <strong className="text-purple-700 text-sm">{parsedEquipmentItems.length}</strong> equipos al inventario:
              </p>
              <span className="text-[10px] bg-emerald-50 text-emerald-700 border border-emerald-200 px-2.5 py-1 rounded-full font-bold">
                ✓ Listo para procesar
              </span>
            </div>

            {/* Preview Table */}
            <div className="border border-slate-200 rounded-xl overflow-x-auto max-h-[50vh]">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-100 text-slate-700 font-bold border-b border-slate-200 sticky top-0">
                  <tr>
                    <th className="p-2.5">Código</th>
                    <th className="p-2.5">Nombre del Equipo</th>
                    <th className="p-2.5">Marca</th>
                    <th className="p-2.5">Modelo</th>
                    <th className="p-2.5">Compañía Mantenimiento</th>
                    <th className="p-2.5">Torre</th>
                    <th className="p-2.5">Categoría</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {parsedEquipmentItems.map((item) => (
                    <tr key={item.id} className="hover:bg-purple-50/50">
                      <td className="p-2.5 font-mono font-bold text-purple-700">{item.code}</td>
                      <td className="p-2.5 font-bold text-slate-900">{item.name}</td>
                      <td className="p-2.5 text-slate-700">{item.brand}</td>
                      <td className="p-2.5 text-slate-600">{item.model}</td>
                      <td className="p-2.5 font-semibold text-slate-800">{item.maintenanceCompany}</td>
                      <td className="p-2.5 text-slate-600">{item.towerName}</td>
                      <td className="p-2.5 text-slate-600">{item.categoryName}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex gap-3 pt-3 border-t border-slate-100">
              <button
                onClick={() => setStep('map')}
                className="py-2.5 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs"
              >
                Atrás
              </button>
              <button
                onClick={handleFinalImport}
                className="flex-1 py-3 bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center justify-center gap-2"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Confirmar e Importar {parsedEquipmentItems.length} Equipos al Inventario</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
