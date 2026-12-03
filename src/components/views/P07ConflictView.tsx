import { AlertTriangle, ArrowLeft, ShieldCheck } from 'lucide-react';

interface P07ConflictViewProps {
  itemTitle?: string;
  onBackToCatalog: () => void;
}

export function P07ConflictView({ itemTitle, onBackToCatalog }: P07ConflictViewProps) {
  return (
    <section className="max-w-2xl mx-auto px-4 sm:px-6 py-12 lg:py-20">
      <div className="bg-white border border-slate-200 rounded-2xl p-8 sm:p-10 shadow-sm text-center">
        <div className="w-16 h-16 mx-auto rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center text-[#D97706]">
          <AlertTriangle className="w-8 h-8" aria-hidden="true" />
        </div>

        <p className="mt-6 text-xs font-semibold uppercase tracking-wider text-[#D97706]">
          Control de Concurrencia Atómica · Ruta Alternativa
        </p>

        <h1 className="mt-2 text-2xl sm:text-3xl font-bold text-slate-900 text-balance">
          Insumo Apartado Segundos Antes
        </h1>

        <p className="mt-4 text-sm sm:text-base text-slate-600 leading-relaxed max-w-lg mx-auto">
          Otro estudiante del Instituto Tecnológico de Pachuca completó la transacción atómica de{' '}
          <strong className="font-semibold text-slate-900">
            {itemTitle || 'este insumo académico'}
          </strong>{' '}
          segundos antes de tu solicitud. El sistema bloqueó la operación para evitar reservas
          duplicadas o dobles compromisos en Punto Seguro.
        </p>

        <div className="mt-6 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700">
          <ShieldCheck className="w-4 h-4 text-[#059669] shrink-0" aria-hidden="true" />
          <span>Integridad garantizada: no se generó ningún folio ni cobro duplicado.</span>
        </div>

        <div className="mt-8 pt-6 border-t border-slate-200 flex justify-center">
          <button
            type="button"
            onClick={onBackToCatalog}
            className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-[#1B396A] hover:bg-[#142B52] text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Volver al Catálogo (P03)</span>
          </button>
        </div>
      </div>
    </section>
  );
}
