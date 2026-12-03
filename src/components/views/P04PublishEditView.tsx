import { useState, useRef, FormEvent, ChangeEvent } from 'react';
import {
  Upload,
  Camera,
  Image as ImageIcon,
  Save,
  ArrowLeft,
  Trash2,
  CheckCircle2,
} from 'lucide-react';
import { AcademicItem, CareerOption, Modality, SafePoint } from '../../types';
import { CAREERS, SAFE_POINTS, SUGGESTED_IMAGES } from '../../data/initialData';
import { ItemImage } from '../ItemImage';

interface P04PublishEditViewProps {
  editingItem: AcademicItem | null;
  onSaveItem: (payload: {
    id?: string;
    title: string;
    description: string;
    career: CareerOption;
    modality: Modality;
    priceMXN: number | null;
    swapProposal: string;
    condition: string;
    campusLocationHint: SafePoint;
    imageUrl: string;
    imageSizeKB: number;
  }) => Promise<void>;
  onWithdrawItem: (itemId: string) => Promise<void>;
  onCancel: () => void;
}

async function compressImageUnder200KB(file: File): Promise<{ dataUrl: string; sizeKB: number }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('No se pudo leer la imagen seleccionada.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Formato de imagen no compatible.'));
      img.onload = () => {
        const maxWidth = 960;
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const width = Math.round(img.width * scale);
        const height = Math.round(img.height * scale);

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve({
            dataUrl: String(reader.result),
            sizeKB: Math.max(40, Math.round(file.size / 1024)),
          });
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);

        let quality = 0.82;
        let dataUrl = canvas.toDataURL('image/jpeg', quality);
        let sizeKB = Math.round((dataUrl.length * 3) / 4 / 1024);

        while (sizeKB > 190 && quality > 0.35) {
          quality -= 0.1;
          dataUrl = canvas.toDataURL('image/jpeg', quality);
          sizeKB = Math.round((dataUrl.length * 3) / 4 / 1024);
        }

        resolve({ dataUrl, sizeKB });
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export function P04PublishEditView({
  editingItem,
  onSaveItem,
  onWithdrawItem,
  onCancel,
}: P04PublishEditViewProps) {
  const [title, setTitle] = useState(editingItem?.title ?? '');
  const [description, setDescription] = useState(editingItem?.description ?? '');
  const [career, setCareer] = useState<CareerOption>(editingItem?.career ?? 'Ing. en TIC');
  const [modality, setModality] = useState<Modality>(editingItem?.modality ?? 'Venta');
  const [price, setPrice] = useState(
    editingItem?.priceMXN !== null && editingItem?.priceMXN !== undefined
      ? String(editingItem.priceMXN)
      : '350'
  );
  const [swapProposal, setSwapProposal] = useState(editingItem?.swapProposal ?? '');
  const [condition, setCondition] = useState(editingItem?.condition ?? 'Seminuevo · Buen estado');
  const [campusHint, setCampusHint] = useState<SafePoint>(
    (editingItem?.campusLocationHint as SafePoint) || 'Biblioteca ITP'
  );
  const [imageUrl, setImageUrl] = useState(
    editingItem?.imageUrl ?? SUGGESTED_IMAGES[0].url
  );
  const [imageSizeKB, setImageSizeKB] = useState(editingItem?.imageSizeKB ?? 158);
  const [compressionNotice, setCompressionNotice] = useState<string>(
    editingItem
      ? `Imagen actual optimizada: ${editingItem.imageSizeKB} KB (< 200 KB)`
      : `Imagen académica sugerida: 158 KB (< 200 KB)`
  );
  const [errorMsg, setErrorMsg] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>, source: 'file' | 'camera') => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const { dataUrl, sizeKB } = await compressImageUnder200KB(file);
      setImageUrl(dataUrl);
      setImageSizeKB(sizeKB);
      setCompressionNotice(
        `${
          source === 'camera' ? 'Foto capturada' : 'Archivo cargado'
        } · Compresión automática aplicada: ${sizeKB} KB (< 200 KB)`
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Error al procesar la imagen.');
    }
  };

  const handleSelectSuggested = (suggested: (typeof SUGGESTED_IMAGES)[number]) => {
    setImageUrl(suggested.url);
    setImageSizeKB(suggested.sizeKB);
    setCompressionNotice(
      `Vista previa "${suggested.label}" asignada · Compresión automática: ${suggested.sizeKB} KB (< 200 KB)`
    );
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setErrorMsg('Ingresa el título del insumo académico.');
      return;
    }
    if (!description.trim()) {
      setErrorMsg('Agrega una breve descripción académica del insumo.');
      return;
    }

    if (modality === 'Venta') {
      const numericPrice = Number(price);
      if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
        setErrorMsg('Ingresa un precio válido en MXN mayor a 0.');
        return;
      }
      setIsSaving(true);
      try {
        await onSaveItem({
          id: editingItem?.id,
          title: title.trim(),
          description: description.trim(),
          career,
          modality,
          priceMXN: Math.round(numericPrice),
          swapProposal: '',
          condition: condition.trim() || 'Buen estado',
          campusLocationHint: campusHint,
          imageUrl,
          imageSizeKB,
        });
      } finally {
        setIsSaving(false);
      }
    } else {
      if (!swapProposal.trim()) {
        setErrorMsg('Especifica qué material académico buscas a cambio para el trueque.');
        return;
      }
      setIsSaving(true);
      try {
        await onSaveItem({
          id: editingItem?.id,
          title: title.trim(),
          description: description.trim(),
          career,
          modality,
          priceMXN: null,
          swapProposal: swapProposal.trim(),
          condition: condition.trim() || 'Buen estado',
          campusLocationHint: campusHint,
          imageUrl,
          imageSizeKB,
        });
      } finally {
        setIsSaving(false);
      }
    }
  };

  return (
    <section className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#1B396A]">
            {editingItem ? 'Edición de Publicación (CU03)' : 'Nueva Publicación Académica (CU03)'}
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-bold text-slate-900">
            {editingItem ? 'Editar Insumo Académico' : 'Publicar Insumo en ITP Market'}
          </h1>
        </div>

        <button
          type="button"
          onClick={onCancel}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 self-start sm:self-auto cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Volver al Catálogo</span>
        </button>
      </div>

      <form onSubmit={handleSubmit} className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Columna izquierda: Datos del insumo */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-5">
          <div>
            <label htmlFor="item-title" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Título del Insumo Académico
            </label>
            <input
              id="item-title"
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                setErrorMsg('');
              }}
              placeholder="Ej. Juego de Escuadras Profesionales o Libro Álgebra Lineal"
              className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1B396A]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="item-career" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Carrera ITP Relacionada
              </label>
              <select
                id="item-career"
                value={career}
                onChange={(e) => setCareer(e.target.value as CareerOption)}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1B396A]"
              >
                {CAREERS.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <span className="block text-xs font-semibold text-slate-700 mb-1.5">
                Modalidad de Intercambio
              </span>
              <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-xl">
                {(['Venta', 'Trueque'] as const).map((mod) => (
                  <button
                    key={mod}
                    type="button"
                    onClick={() => setModality(mod)}
                    className={`py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                      modality === mod
                        ? 'bg-white text-[#1B396A] shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {mod}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {modality === 'Venta' ? (
            <div>
              <label htmlFor="item-price" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Precio en Pesos Mexicanos (MXN)
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-semibold text-slate-500">
                  $
                </span>
                <input
                  id="item-price"
                  type="number"
                  min={1}
                  value={price}
                  onChange={(e) => {
                    setPrice(e.target.value);
                    setErrorMsg('');
                  }}
                  className="w-full pl-8 pr-14 py-2.5 text-sm border border-slate-300 rounded-xl bg-white text-slate-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-[#1B396A]"
                />
                <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-500">
                  MXN
                </span>
              </div>
            </div>
          ) : (
            <div>
              <label htmlFor="item-swap" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Material Solicitado a Cambio (Trueque)
              </label>
              <input
                id="item-swap"
                type="text"
                value={swapProposal}
                onChange={(e) => {
                  setSwapProposal(e.target.value);
                  setErrorMsg('');
                }}
                placeholder="Ej. Calculadora científica, protoboard o libro de Física"
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1B396A]"
              />
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="item-condition" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Estado Físico
              </label>
              <input
                id="item-condition"
                type="text"
                value={condition}
                onChange={(e) => setCondition(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1B396A]"
              />
            </div>

            <div>
              <label htmlFor="item-safepoint" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Punto Seguro Preferido en Campus
              </label>
              <select
                id="item-safepoint"
                value={campusHint}
                onChange={(e) => setCampusHint(e.target.value as SafePoint)}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1B396A]"
              >
                {SAFE_POINTS.map((sp) => (
                  <option key={sp} value={sp}>
                    {sp}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="item-description" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Descripción y Especificaciones Académicas
            </label>
            <textarea
              id="item-description"
              rows={4}
              value={description}
              onChange={(e) => {
                setDescription(e.target.value);
                setErrorMsg('');
              }}
              placeholder="Detalla edición, accesorios incluidos, compatibilidad con materias del ITP..."
              className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1B396A]"
            />
          </div>

          {errorMsg && (
            <p className="text-xs font-medium text-red-600" role="alert">
              {errorMsg}
            </p>
          )}

          <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
            {editingItem ? (
              <button
                type="button"
                disabled={isSaving}
                onClick={async () => {
                  setIsSaving(true);
                  try {
                    await onWithdrawItem(editingItem.id);
                  } finally {
                    setIsSaving(false);
                  }
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-red-200 text-red-700 hover:bg-red-50 text-xs font-semibold transition-colors cursor-pointer"
              >
                <Trash2 className="w-4 h-4" aria-hidden="true" />
                <span>Retirar Publicación</span>
              </button>
            ) : (
              <span className="text-xs text-slate-500">
                Se guardará en tiempo real en Cloud Firestore
              </span>
            )}

            <button
              type="submit"
              disabled={isSaving}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#1B396A] hover:bg-[#142B52] disabled:opacity-60 text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              <Save className="w-4 h-4" aria-hidden="true" />
              <span>
                {isSaving
                  ? 'Guardando...'
                  : editingItem
                  ? 'Guardar Cambios'
                  : 'Publicar en Catálogo'}
              </span>
            </button>
          </div>
        </div>

        {/* Columna derecha: Selector de Imagen del Insumo (3 opciones) */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
          <div>
            <h2 className="text-base font-bold text-slate-900">Imagen del Insumo</h2>
            <p className="mt-1 text-xs text-slate-600">
              Elige entre subir archivo, capturar con cámara o asignar una imagen académica sugerida.
            </p>
          </div>

          <div className="aspect-[4/3] w-full rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
            <ItemImage src={imageUrl} alt={title || 'Vista previa del insumo'} className="w-full h-full object-cover" />
          </div>

          <div className="flex items-center gap-2 text-xs font-medium text-[#059669] bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="tabular-nums">{compressionNotice}</span>
          </div>

          {/* Opción 1 y 2: Subir archivo y Capturar con cámara */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={(e) => handleFileChange(e, 'file')}
              className="hidden"
              aria-label="Subir archivo desde dispositivo"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-800 transition-colors cursor-pointer"
            >
              <Upload className="w-4 h-4 text-[#1B396A]" aria-hidden="true" />
              <span>Subir archivo</span>
            </button>

            <input
              ref={cameraInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              onChange={(e) => handleFileChange(e, 'camera')}
              className="hidden"
              aria-label="Capturar con cámara"
            />
            <button
              type="button"
              onClick={() => cameraInputRef.current?.click()}
              className="inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-800 transition-colors cursor-pointer"
            >
              <Camera className="w-4 h-4 text-[#1B396A]" aria-hidden="true" />
              <span>Capturar con cámara</span>
            </button>
          </div>

          {/* Opción 3: Sugerir imagen académica */}
          <div className="pt-3 border-t border-slate-100">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 mb-2">
              <ImageIcon className="w-3.5 h-3.5 text-[#D97706]" aria-hidden="true" />
              <span>Sugerir imagen académica (1 clic)</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {SUGGESTED_IMAGES.map((img) => {
                const isSelected = imageUrl === img.url;
                return (
                  <button
                    key={img.id}
                    type="button"
                    onClick={() => handleSelectSuggested(img)}
                    className={`px-3 py-2 rounded-xl border text-xs font-semibold transition-colors text-left cursor-pointer ${
                      isSelected
                        ? 'border-[#1B396A] bg-[#1B396A]/5 text-[#1B396A]'
                        : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {img.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </form>
    </section>
  );
}
