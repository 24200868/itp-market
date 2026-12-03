import { useState } from 'react';
import { Check, Copy, ExternalLink, MessageCircle, ShieldCheck, X } from 'lucide-react';
import { Reservation } from '../types';

interface WhatsAppConnectModalProps {
  reservation: Reservation;
  onClose: () => void;
  onCopied?: () => void;
}

export function formatMexicanPhone(rawPhone: string): {
  hasPhone: boolean;
  digits10: string;
  formatted: string;
  waDigits: string;
} {
  const onlyDigits = rawPhone.replace(/\D/g, '');
  if (onlyDigits.length < 10) {
    return {
      hasPhone: false,
      digits10: '',
      formatted: 'Pendiente de verificar por el oferente',
      waDigits: '',
    };
  }
  const digits10 = onlyDigits.slice(-10);
  const formatted = `+52 ${digits10.slice(0, 3)} ${digits10.slice(3, 6)} ${digits10.slice(6, 10)}`;
  return {
    hasPhone: true,
    digits10,
    formatted,
    waDigits: `52${digits10}`,
  };
}

export function WhatsAppConnectModal({
  reservation,
  onClose,
  onCopied,
}: WhatsAppConnectModalProps) {
  const [copied, setCopied] = useState(false);

  const { hasPhone, formatted, waDigits } = formatMexicanPhone(reservation.sellerWhatsapp);

  const prefilledMessage = `Hola ${reservation.sellerName}, confirmé mi reserva en ITP Market. Folio: ${reservation.folio} | Insumo: ${reservation.itemTitle} | Punto Seguro: ${reservation.safePoint} | Horario: ${reservation.date} a las ${reservation.time} hrs.`;

  const waUrl = hasPhone
    ? `https://wa.me/${waDigits}?text=${encodeURIComponent(prefilledMessage)}`
    : `https://wa.me/?text=${encodeURIComponent(prefilledMessage)}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(prefilledMessage);
    } catch {
      // Fallback silencioso si el portapapeles está restringido
    }
    setCopied(true);
    onCopied?.();
    setTimeout(() => setCopied(false), 2200);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="wa-api-modal-title"
    >
      <div className="bg-white border border-slate-200 rounded-2xl max-w-lg w-full p-6 shadow-xl space-y-4">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-[#059669] shrink-0">
              <MessageCircle className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#059669]">
                Conexión WhatsApp Web API
              </p>
              <h2 id="wa-api-modal-title" className="text-lg font-bold text-slate-900">
                Contacto Verificado con Oferente
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-slate-700 rounded-lg cursor-pointer"
            aria-label="Cerrar modal de WhatsApp"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Teléfono verificado */}
        <div className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Oferente: {reservation.sellerName}
            </p>
            <p className="mt-0.5 font-mono text-sm font-bold text-slate-900 tabular-nums">
              {formatted}
            </p>
          </div>
          {hasPhone ? (
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#059669] bg-emerald-50 border border-emerald-200 rounded-lg px-2.5 py-1">
              <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
              <span>✓ Verificado</span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#D97706] bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-1">
              <span>Sin número verificado aún</span>
            </span>
          )}
        </div>

        {/* Enlace generado */}
        <div>
          <p className="text-xs font-semibold text-slate-700 mb-1">Enlace generado (WhatsApp Web API)</p>
          <div className="bg-slate-100 border border-slate-200 rounded-xl px-3 py-2 font-mono text-[11px] text-slate-700 break-all select-all">
            {waUrl}
          </div>
        </div>

        {/* Burbuja con mensaje prellenado */}
        <div>
          <p className="text-xs font-semibold text-slate-700 mb-1.5">
            Mensaje prellenado automáticamente
          </p>
          <div className="bg-emerald-50 border border-emerald-200 rounded-2xl rounded-tl-sm p-4 text-sm text-slate-800 leading-relaxed shadow-xs">
            {prefilledMessage}
          </div>
        </div>

        {/* Acciones */}
        <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-xs font-semibold transition-colors cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 text-[#059669]" aria-hidden="true" />
                <span className="text-[#059669]">¡Copiado!</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4 text-slate-600" aria-hidden="true" />
                <span>Copiar mensaje</span>
              </>
            )}
          </button>

          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#059669] hover:bg-emerald-700 text-white text-xs font-semibold transition-colors"
          >
            <span>Abrir en WhatsApp Web</span>
            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
          </a>
        </div>
      </div>
    </div>
  );
}
