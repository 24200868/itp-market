import { useMemo } from 'react';
import { CheckCircle2, EyeOff, AlertTriangle } from 'lucide-react';
import { AcademicItem } from '../../types';

interface P09AdminViewProps {
  items: AcademicItem[];
  onHideItem: (itemId: string) => void;
  onApproveItem: (itemId: string) => void;
}

export function P09AdminView({ items, onHideItem, onApproveItem }: P09AdminViewProps) {
  const stats = useMemo(() => {
    const active = items.filter(
      (i) => i.status === 'Disponible' || i.status === 'Reservado'
    ).length;
    const underReview = items.filter((i) => i.status === 'En revisión').length;
    const hidden = items.filter((i) => i.status === 'Oculto').length;
    return { active, underReview, hidden };
  }, [items]);

  const sortedItems = useMemo(() => {
    const priority = (status: AcademicItem['status']) => {
      if (status === 'En revisión') return 0;
      if (status === 'Disponible') return 1;
      if (status === 'Reservado') return 2;
      if (status === 'Oculto') return 3;
      return 4;
    };
    return [...items].sort((a, b) => priority(a.status) - priority(b.status));
  }, [items]);

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <div className="pb-6 border-b border-slate-200">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#1B396A]">
          Supervisión y Normativa del Campus (CU06)
        </p>
        <h1 className="mt-1 text-2xl sm:text-3xl font-bold text-slate-900">
          Panel de Moderación del Administrador ITP
        </h1>
        <p className="mt-1.5 text-sm text-slate-600">
          Revisa publicaciones reportadas por la comunidad estudiantil y controla la visibilidad en el catálogo oficial.
        </p>
      </div>

      {/* Indicadores rápidos */}
      <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
            Insumos activos
          </p>
          <p className="mt-2 text-3xl font-bold text-[#059669] tabular-nums">{stats.active}</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
            En revisión por reporte
          </p>
          <p className="mt-2 text-3xl font-bold text-[#D97706] tabular-nums">{stats.underReview}</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
            Ocultos
          </p>
          <p className="mt-2 text-3xl font-bold text-slate-700 tabular-nums">{stats.hidden}</p>
        </div>
      </div>

      {/* Tabla institucional de moderación */}
      <div className="mt-6 bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-600">
                <th className="py-3.5 px-4">Publicación / Insumo</th>
                <th className="py-3.5 px-4">Estudiante Oferente</th>
                <th className="py-3.5 px-4">Carrera / Modalidad</th>
                <th className="py-3.5 px-4">Estado / Motivo</th>
                <th className="py-3.5 px-4 text-right">Acciones de Moderación</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {sortedItems.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-10 px-4 text-center text-sm text-slate-500">
                    No hay publicaciones registradas en Firestore todavía.
                  </td>
                </tr>
              ) : (
                sortedItems.map((item) => {
                  const isReported = item.status === 'En revisión';
                  return (
                    <tr
                      key={item.id}
                      className={isReported ? 'bg-orange-50/70' : 'hover:bg-slate-50/60'}
                    >
                      <td className="py-4 px-4 align-top">
                        <p className="font-bold text-slate-900">{item.title}</p>
                        <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                          {item.modality === 'Venta' && item.priceMXN !== null
                            ? `$${item.priceMXN.toLocaleString('es-MX')} MXN`
                            : `Trueque: ${item.swapProposal || 'Acordado'}`}
                        </p>
                      </td>

                      <td className="py-4 px-4 align-top">
                        <p className="font-semibold text-slate-800">{item.sellerName}</p>
                        <p className="text-xs text-slate-500 font-mono">{item.sellerEmail}</p>
                      </td>

                      <td className="py-4 px-4 align-top text-xs text-slate-700">
                        <p className="font-medium">{item.career}</p>
                        <p className="text-slate-500 mt-0.5">{item.modality}</p>
                      </td>

                      <td className="py-4 px-4 align-top">
                        <span
                          className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                            item.status === 'En revisión'
                              ? 'text-orange-700'
                              : item.status === 'Disponible'
                              ? 'text-[#059669]'
                              : item.status === 'Reservado'
                              ? 'text-[#D97706]'
                              : 'text-slate-500'
                          }`}
                        >
                          {item.status === 'En revisión' && (
                            <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
                          )}
                          <span>{item.status}</span>
                        </span>
                        {item.reportReason && (
                          <p className="mt-1 text-xs text-orange-800 max-w-xs">
                            Reporte: {item.reportReason}
                            {item.reportNotes ? ` — "${item.reportNotes}"` : ''}
                          </p>
                        )}
                      </td>

                      <td className="py-4 px-4 align-top text-right">
                        <div className="inline-flex flex-wrap items-center justify-end gap-2">
                          {item.status !== 'Oculto' && (
                            <button
                              type="button"
                              onClick={() => onHideItem(item.id)}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-red-200 bg-white hover:bg-red-50 text-red-700 text-xs font-semibold whitespace-nowrap cursor-pointer"
                            >
                              <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Dar de Baja / Ocultar</span>
                            </button>
                          )}

                          {item.status !== 'Disponible' && item.status !== 'Finalizado' && (
                            <button
                              type="button"
                              onClick={() => onApproveItem(item.id)}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#059669] hover:bg-emerald-700 text-white text-xs font-semibold whitespace-nowrap cursor-pointer"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Aprobar / Mantener visible</span>
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
