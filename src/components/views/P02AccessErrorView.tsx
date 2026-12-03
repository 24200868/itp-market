import { ShieldAlert, ArrowLeft, LockKeyhole } from 'lucide-react';

interface P02AccessErrorViewProps {
  attemptedEmail: string;
  onBackToLogin: () => void;
}

export function P02AccessErrorView({ attemptedEmail, onBackToLogin }: P02AccessErrorViewProps) {
  return (
    <section className="max-w-2xl mx-auto px-4 sm:px-6 py-12 lg:py-20">
      <div className="bg-white border border-slate-200 rounded-2xl p-8 sm:p-10 shadow-sm text-center">
        <div className="w-16 h-16 mx-auto rounded-2xl bg-red-50 border border-red-200 flex items-center justify-center text-red-700">
          <ShieldAlert className="w-8 h-8" aria-hidden="true" />
        </div>

        <p className="mt-6 text-xs font-semibold uppercase tracking-wider text-red-700">
          Acceso Restringido · Normativa de Seguridad ITP
        </p>

        <h1 className="mt-2 text-2xl sm:text-3xl font-bold text-slate-900 text-balance">
          Dominio Institucional No Autorizado
        </h1>

        <p className="mt-4 text-sm sm:text-base text-slate-600 leading-relaxed max-w-lg mx-auto">
          Por normativa de seguridad del campus y protección de la comunidad estudiantil, el acceso a{' '}
          <strong className="font-semibold text-slate-900">ITP Market</strong> es exclusivo para
          estudiantes y personal activo con correo institucional terminado en{' '}
          <span className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded text-[#1B396A] font-semibold">
            @pachuca.tecnm.mx
          </span>
          .
        </p>

        {attemptedEmail && (
          <div className="mt-6 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700">
            <LockKeyhole className="w-3.5 h-3.5 text-slate-500 shrink-0" aria-hidden="true" />
            <span>
              Cuenta rechazada: <strong className="font-mono text-slate-900">{attemptedEmail}</strong>
            </span>
          </div>
        )}

        <div className="mt-8 pt-6 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-center gap-3">
          <button
            type="button"
            onClick={onBackToLogin}
            className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-[#1B396A] hover:bg-[#142B52] text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Volver a P01 Login</span>
          </button>
        </div>
      </div>
    </section>
  );
}
