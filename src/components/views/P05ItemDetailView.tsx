import { useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  Clock,
  MapPin,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import { AcademicItem, SafePoint } from '../../types';
import { SAFE_POINTS } from '../../data/initialData';
import { ItemImage } from '../ItemImage';

interface P05ItemDetailViewProps {
  item: AcademicItem;
  onBackToCatalog: () => void;
  onConfirmReservation: (payload: {
    itemId: string;
    safePoint: SafePoint;
    date: string;
    time: string;
  }) => Promise<void>;
}

export function P05ItemDetailView({
  item,
  onBackToCatalog,
  onConfirmReservation,
}: P05ItemDetailViewProps) {
  const [safePoint, setSafePoint] = useState<SafePoint>(
    (item.campusLocationHint as SafePoint) || 'Biblioteca ITP'
  );
  const [date, setDate] = useState('2026-12-05');
  const [time, setTime] = useState('12:00');
  const [isReserving, setIsReserving] = useState(false);

  const isAvailable = item.status === 'Disponible';

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
      <div className="mb-6">
        <button
          type="button"
          onClick={onBackToCatalog}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1B396A] hover:underline cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Volver al Catálogo Estudiantil</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Columna izquierda: Imagen y Ficha técnica */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
            <div className="aspect-[4/3] w-full bg-slate-100">
              <ItemImage src={item.imageUrl} alt={item.title} className="w-full h-full object-cover" />
            </div>

            <div className="p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
                <span>
                  {item.career} <span aria-hidden="true">·</span> {item.modality}{' '}
                  <span aria-hidden="true">·</span> Publicado el {item.createdAt}
                </span>

                <span
                  className={`inline-flex items-center gap-1.5 font-semibold ${
                    item.status === 'Disponible'
                      ? 'text-[#059669]'
                      : item.status === 'Reservado'
                      ? 'text-[#D97706]'
                      : 'text-orange-600'
                  }`}
                >
                  {item.status === 'Disponible' ? (
                    <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <AlertTriangle className="w-4 h-4" aria-hidden="true" />
                  )}
                  <span>{item.status}</span>
                </span>
              </div>

              <h1 className="mt-2 text-2xl sm:text-3xl font-bold text-slate-900 leading-tight text-balance">
                {item.title}
              </h1>

              <p className="mt-4 text-sm sm:text-base text-slate-700 leading-relaxed">
                {item.description}
              </p>

              {/* Ficha técnica */}
              <div className="mt-6 pt-6 border-t border-slate-200">
                <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                  Ficha Técnica del Insumo
                </h2>
                <dl className="mt-3 divide-y divide-slate-100 text-sm">
                  <div className="py-2.5 flex flex-col sm:flex-row sm:justify-between gap-1">
                    <dt className="text-slate-500 font-medium">Condición física</dt>
                    <dd className="text-slate-900 font-semibold">{item.condition}</dd>
                  </div>
                  <div className="py-2.5 flex flex-col sm:flex-row sm:justify-between gap-1">
                    <dt className="text-slate-500 font-medium">Punto de entrega sugerido</dt>
                    <dd className="text-slate-900 font-semibold">{item.campusLocationHint}</dd>
                  </div>
                  {item.specs.map((spec) => (
                    <div
                      key={spec.label}
                      className="py-2.5 flex flex-col sm:flex-row sm:justify-between gap-1"
                    >
                      <dt className="text-slate-500 font-medium">{spec.label}</dt>
                      <dd className="text-slate-900 font-semibold">{spec.value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>
          </div>
        </div>

        {/* Columna derecha: Oferente y Módulo de Reserva con Punto Seguro */}
        <div className="lg:col-span-5 space-y-6">
          {/* Perfil del estudiante oferente */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Estudiante Oferente Verificado
            </p>
            <div className="mt-3 flex items-start justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900">{item.sellerName}</h2>
                <p className="text-xs text-slate-600 mt-0.5">
                  {item.sellerCareer} <span aria-hidden="true">·</span> {item.sellerEmail}
                </p>
              </div>
              <ShieldCheck className="w-5 h-5 text-[#1B396A] shrink-0" aria-hidden="true" />
            </div>

            <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between text-xs">
              <span className="text-slate-600">Historial institucional (solo lectura)</span>
              <span className="font-semibold text-slate-900 tabular-nums">
                🏅 {item.sellerCompletedReservations} reservas exitosas completadas
              </span>
            </div>

            <p className="mt-3 text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 leading-relaxed">
              🔒 El contacto directo por WhatsApp se habilitará únicamente cuando confirmes tu
              reserva y se genere tu folio.
            </p>
          </div>

          {/* Módulo de Reserva con Punto Seguro */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#1B396A]">
                Apartado con Punto Seguro (CU04)
              </p>
              {item.modality === 'Venta' && item.priceMXN !== null ? (
                <p className="mt-1 text-3xl font-bold text-[#1B396A] tabular-nums">
                  ${item.priceMXN.toLocaleString('es-MX')} MXN
                </p>
              ) : (
                <div className="mt-2 bg-amber-50 border border-amber-200 rounded-xl p-3 text-xs text-amber-950">
                  <span className="font-semibold">Trueque solicitado:</span>{' '}
                  {item.swapProposal || 'Material académico equivalente'}
                </div>
              )}
            </div>

            <div className="space-y-4">
              <div>
                <label
                  htmlFor="safe-point-select"
                  className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 mb-1.5"
                >
                  <MapPin className="w-3.5 h-3.5 text-[#1B396A]" aria-hidden="true" />
                  <span>Punto Seguro dentro del Campus ITP</span>
                </label>
                <select
                  id="safe-point-select"
                  value={safePoint}
                  onChange={(e) => setSafePoint(e.target.value as SafePoint)}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1B396A]"
                >
                  {SAFE_POINTS.map((sp) => (
                    <option key={sp} value={sp}>
                      {sp}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="reserve-date"
                    className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    <Calendar className="w-3.5 h-3.5 text-[#1B396A]" aria-hidden="true" />
                    <span>Fecha de entrega</span>
                  </label>
                  <input
                    id="reserve-date"
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full px-3 py-2.5 text-sm border border-slate-300 rounded-xl bg-white text-slate-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-[#1B396A]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="reserve-time"
                    className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    <Clock className="w-3.5 h-3.5 text-[#1B396A]" aria-hidden="true" />
                    <span>Horario en campus</span>
                  </label>
                  <select
                    id="reserve-time"
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    className="w-full px-3 py-2.5 text-sm border border-slate-300 rounded-xl bg-white text-slate-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-[#1B396A]"
                  >
                    <option value="09:30">09:30 hrs</option>
                    <option value="11:00">11:00 hrs</option>
                    <option value="12:00">12:00 hrs</option>
                    <option value="13:30">13:30 hrs</option>
                    <option value="15:00">15:00 hrs</option>
                    <option value="16:30">16:30 hrs</option>
                  </select>
                </div>
              </div>
            </div>

            {!isAvailable && (
              <div className="rounded-xl bg-amber-50 border border-amber-200 px-3.5 py-2.5 text-xs text-amber-900">
                Este insumo figura actualmente en estado <strong>{item.status}</strong>. Al
                confirmar el apartado, el sistema validará la disponibilidad en tiempo real.
              </div>
            )}

            <div className="pt-2">
              <button
                type="button"
                disabled={isReserving}
                onClick={async () => {
                  setIsReserving(true);
                  try {
                    await onConfirmReservation({
                      itemId: item.id,
                      safePoint,
                      date,
                      time,
                    });
                  } finally {
                    setIsReserving(false);
                  }
                }}
                className="w-full py-3 px-5 rounded-xl bg-[#1B396A] hover:bg-[#142B52] disabled:opacity-60 text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                {isReserving ? 'Procesando apartado atómico...' : 'Confirmar Reserva'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
