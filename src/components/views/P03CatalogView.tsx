import { useState, useMemo } from 'react';
import {
  Search,
  Plus,
  Flag,
  ArrowRight,
  CheckCircle2,
  Clock,
  AlertTriangle,
  X,
} from 'lucide-react';
import { AcademicItem, CareerOption, Modality } from '../../types';
import { CAREERS } from '../../data/initialData';
import { ItemImage } from '../ItemImage';

interface P03CatalogViewProps {
  items: AcademicItem[];
  onSelectItem: (itemId: string) => void;
  onStartPublish: () => void;
  onReportItem: (itemId: string, reason: string, notes: string) => void;
}

const REPORT_REASONS = [
  'Contenido no académico o ajeno al ITP',
  'Spam o publicación duplicada',
  'Precio fuera de rango o información engañosa',
  'Artículo prohibido por reglamento escolar',
];

export function P03CatalogView({
  items,
  onSelectItem,
  onStartPublish,
  onReportItem,
}: P03CatalogViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCareer, setSelectedCareer] = useState<'Todas' | CareerOption>('Todas');
  const [selectedModality, setSelectedModality] = useState<'Todas' | Modality>('Todas');

  const [reportTarget, setReportTarget] = useState<AcademicItem | null>(null);
  const [reportReason, setReportReason] = useState(REPORT_REASONS[0]);
  const [reportNotes, setReportNotes] = useState('');

  const visibleItems = useMemo(() => {
    return items.filter((item) => {
      if (item.status === 'Oculto' || item.status === 'Finalizado') return false;

      if (selectedCareer !== 'Todas' && item.career !== selectedCareer) return false;
      if (selectedModality !== 'Todas' && item.modality !== selectedModality) return false;

      const q = searchQuery.trim().toLowerCase();
      if (!q) return true;

      return (
        item.title.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.career.toLowerCase().includes(q) ||
        item.sellerName.toLowerCase().includes(q)
      );
    });
  }, [items, searchQuery, selectedCareer, selectedModality]);

  const handleConfirmReport = () => {
    if (!reportTarget) return;
    onReportItem(reportTarget.id, reportReason, reportNotes.trim());
    setReportTarget(null);
    setReportReason(REPORT_REASONS[0]);
    setReportNotes('');
  };

  const renderStatus = (status: AcademicItem['status']) => {
    if (status === 'Disponible') {
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#059669]">
          <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Disponible</span>
        </span>
      );
    }
    if (status === 'Reservado') {
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#D97706]">
          <Clock className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Reservado</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-orange-600">
        <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
        <span>En revisión</span>
      </span>
    );
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#1B396A]">
            Catálogo Académico Estudiantil
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-bold text-slate-900 text-balance">
            Insumos y Material Académico en Campus ITP
          </h1>
          <p className="mt-1.5 text-sm text-slate-600 max-w-2xl">
            Explora libros, instrumentos y equipo publicado por compañeros del Instituto Tecnológico
            de Pachuca para venta justa o trueque académico.
          </p>
        </div>

        <button
          type="button"
          onClick={onStartPublish}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#1B396A] hover:bg-[#142B52] text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>Publicar Insumo</span>
        </button>
      </div>

      {/* Buscador y Filtros */}
      <div className="mt-6 bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-sm space-y-4">
        <div className="flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between">
          <div className="relative flex-1">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar por nombre del insumo, autor, carrera o estudiante..."
              className="w-full pl-10 pr-4 py-2.5 text-sm border border-slate-300 rounded-xl bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1B396A] focus:border-[#1B396A]"
              aria-label="Buscar insumos académicos"
            />
          </div>

          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl shrink-0 self-start lg:self-auto" role="group" aria-label="Filtro por modalidad">
            {(['Todas', 'Venta', 'Trueque'] as const).map((mod) => (
              <button
                key={mod}
                type="button"
                onClick={() => setSelectedModality(mod)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  selectedModality === mod
                    ? 'bg-white text-[#1B396A] shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {mod === 'Todas' ? 'Todas las modalidades' : mod}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-100" role="group" aria-label="Filtro por carrera del ITP">
          <span className="text-xs font-medium text-slate-500 mr-1">Carrera ITP:</span>
          {(['Todas', ...CAREERS] as const).map((career) => {
            const active = selectedCareer === career;
            return (
              <button
                key={career}
                type="button"
                onClick={() => setSelectedCareer(career)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-[#1B396A] text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {career}
              </button>
            );
          })}
        </div>
      </div>

      {/* Contador de resultados */}
      <div className="mt-5 flex items-center justify-between text-xs text-slate-600">
        <p className="tabular-nums">
          Mostrando <strong className="font-semibold text-slate-900">{visibleItems.length}</strong>{' '}
          {visibleItems.length === 1 ? 'insumo académico' : 'insumos académicos'}
        </p>
        {(searchQuery || selectedCareer !== 'Todas' || selectedModality !== 'Todas') && (
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setSelectedCareer('Todas');
              setSelectedModality('Todas');
            }}
            className="font-semibold text-[#1B396A] hover:underline cursor-pointer"
          >
            Limpiar filtros
          </button>
        )}
      </div>

      {/* Cuadrícula de Tarjetas */}
      {visibleItems.length === 0 ? (
        <div className="mt-6 bg-white border border-slate-200 rounded-2xl p-12 text-center space-y-4">
          <p className="text-base font-semibold text-slate-900">
            {searchQuery || selectedCareer !== 'Todas' || selectedModality !== 'Todas'
              ? 'No se encontraron insumos con los criterios seleccionados'
              : 'Aún no hay insumos académicos publicados en el catálogo'}
          </p>
          <p className="text-sm text-slate-600 max-w-md mx-auto">
            {searchQuery || selectedCareer !== 'Todas' || selectedModality !== 'Todas'
              ? 'Prueba cambiando la carrera, modalidad o palabra clave de búsqueda.'
              : 'Sé el primero en compartir libros, equipo electrónico o material de laboratorio con la comunidad del ITP.'}
          </p>
          <div className="pt-2">
            <button
              type="button"
              onClick={onStartPublish}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#1B396A] hover:bg-[#142B52] text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>+ Publicar Insumo</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="mt-5 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {visibleItems.map((item) => (
            <article
              key={item.id}
              className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-all duration-200 flex flex-col"
            >
              <div className="aspect-[4/3] w-full bg-slate-100 overflow-hidden">
                <ItemImage
                  src={item.imageUrl}
                  alt={item.title}
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                    <span className="truncate">
                      {item.career} <span aria-hidden="true">·</span>{' '}
                      <strong className="font-semibold text-slate-700">{item.modality}</strong>
                    </span>
                    {renderStatus(item.status)}
                  </div>

                  <h2 className="mt-2 text-base font-bold text-slate-900 leading-snug line-clamp-2">
                    {item.title}
                  </h2>

                  <div className="mt-3">
                    {item.modality === 'Venta' && item.priceMXN !== null ? (
                      <p className="text-xl font-bold text-[#1B396A] tabular-nums">
                        ${item.priceMXN.toLocaleString('es-MX')} MXN
                      </p>
                    ) : (
                      <p className="text-xs text-slate-700 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 leading-relaxed">
                        <span className="font-semibold text-[#D97706]">Trueque solicitado:</span>{' '}
                        {item.swapProposal || 'Material académico equivalente'}
                      </p>
                    )}
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 space-y-3">
                  <div className="text-xs">
                    <p className="font-semibold text-slate-800">{item.sellerName}</p>
                    <p className="text-slate-500 mt-0.5 tabular-nums">
                      🏅 {item.sellerCompletedReservations} reservas exitosas completadas
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => onSelectItem(item.id)}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-[#1B396A] hover:bg-[#142B52] text-white text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <span>Ver Detalle / Reservar</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>

                    <button
                      type="button"
                      onClick={() => setReportTarget(item)}
                      className="inline-flex items-center gap-1 px-2.5 py-2 rounded-xl text-xs font-medium text-slate-500 hover:text-orange-700 hover:bg-orange-50 transition-colors shrink-0 cursor-pointer"
                      title="Reportar publicación"
                    >
                      <Flag className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Reportar</span>
                    </button>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Modal institucional de reporte */}
      {reportTarget && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="report-modal-title"
        >
          <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-6 shadow-xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold text-orange-700 uppercase tracking-wider">
                  Moderación Comunitaria ITP
                </p>
                <h3 id="report-modal-title" className="mt-1 text-lg font-bold text-slate-900">
                  Reportar Publicación
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setReportTarget(null)}
                className="p-1 text-slate-400 hover:text-slate-700 rounded-lg cursor-pointer"
                aria-label="Cerrar modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="mt-2 text-xs text-slate-600 leading-relaxed">
              Insumo reportado: <strong className="text-slate-900">{reportTarget.title}</strong>. Al
              enviar este reporte, la publicación pasará a estado{' '}
              <strong className="text-orange-700">En revisión</strong> para evaluación del
              Administrador en P09.
            </p>

            <div className="mt-4 space-y-3">
              <div>
                <label htmlFor="report-reason" className="block text-xs font-semibold text-slate-700 mb-1">
                  Motivo del reporte
                </label>
                <select
                  id="report-reason"
                  value={reportReason}
                  onChange={(e) => setReportReason(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1B396A]"
                >
                  {REPORT_REASONS.map((reason) => (
                    <option key={reason} value={reason}>
                      {reason}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="report-notes" className="block text-xs font-semibold text-slate-700 mb-1">
                  Detalles adicionales (opcional)
                </label>
                <textarea
                  id="report-notes"
                  rows={3}
                  value={reportNotes}
                  onChange={(e) => setReportNotes(e.target.value)}
                  placeholder="Describe brevemente por qué esta publicación infringe las normas del campus..."
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1B396A]"
                />
              </div>
            </div>

            <div className="mt-6 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setReportTarget(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleConfirmReport}
                className="px-4 py-2 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-xs font-semibold cursor-pointer"
              >
                Enviar Reporte a Revisión
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
