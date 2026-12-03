import { useState } from 'react';
import {
  CheckCircle2,
  Mail,
  MapPin,
  Calendar,
  MessageCircle,
  User,
  Phone,
} from 'lucide-react';
import { Reservation } from '../../types';
import { WhatsAppConnectModal, formatMexicanPhone } from '../WhatsAppConnectModal';

interface P06ReceiptViewProps {
  reservation: Reservation;
  onGoToProfile: () => void;
  onCopySuccess: () => void;
}

export function P06ReceiptView({
  reservation,
  onGoToProfile,
  onCopySuccess,
}: P06ReceiptViewProps) {
  const [showWhatsappModal, setShowWhatsappModal] = useState(false);

  const { hasPhone, formatted: formattedSellerPhone } = formatMexicanPhone(reservation.sellerWhatsapp);

  return (
    <section className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
        {/* Cabecera institucional del comprobante */}
        <div className="bg-[#1B396A] text-white px-6 sm:px-8 py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-emerald-500/20 border border-emerald-300/40 flex items-center justify-center text-emerald-300 shrink-0">
              <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
            </div>
            <div>
              <p className="text-xs font-medium text-amber-300 uppercase tracking-wider">
                Reserva Confirmada · ITP Market
              </p>
              <h1 className="text-xl sm:text-2xl font-bold">Comprobante Digital de Apartado</h1>
            </div>
          </div>

          <div className="sm:text-right">
            <p className="text-[11px] text-slate-300 uppercase tracking-wider">Folio Único</p>
            <p className="font-mono text-lg font-bold text-amber-300 tabular-nums">
              {reservation.folio}
            </p>
          </div>
        </div>

        {/* Cuerpo del comprobante */}
        <div className="p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#059669]">
              <Mail className="w-4 h-4" aria-hidden="true" />
              <span>Notificación enviada vía SendGrid API</span>
            </div>
            <span className="text-xs text-slate-500 tabular-nums">
              Estado de reserva: <strong className="text-[#1B396A]">{reservation.status}</strong>
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Insumo Académico Reservado
                </p>
                <p className="mt-1 text-base font-bold text-slate-900">{reservation.itemTitle}</p>
                <p className="mt-1 text-sm font-semibold text-[#1B396A] tabular-nums">
                  {reservation.itemModality === 'Venta' && reservation.itemPriceMXN !== null
                    ? `$${reservation.itemPriceMXN.toLocaleString('es-MX')} MXN (Pago contra entrega)`
                    : `Trueque: ${reservation.itemSwapProposal || 'Acordado en campus'}`}
                </p>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Participantes y Contacto Desbloqueado
                </p>
                <p className="mt-1 text-sm text-slate-800">
                  Solicitante: <strong className="font-semibold">{reservation.buyerName}</strong>
                </p>
                <p className="text-sm text-slate-800">
                  Oferente: <strong className="font-semibold">{reservation.sellerName}</strong>
                </p>
                <p
                  className={`mt-1.5 inline-flex items-center gap-1.5 text-xs font-mono font-semibold rounded-lg px-2.5 py-1 tabular-nums border ${
                    hasPhone
                      ? 'text-[#059669] bg-emerald-50 border-emerald-200'
                      : 'text-[#D97706] bg-amber-50 border-amber-200'
                  }`}
                >
                  <Phone className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{hasPhone ? `${formattedSellerPhone} · ✓ Verificado` : formattedSellerPhone}</span>
                </p>
              </div>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#1B396A] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="text-xs font-semibold text-slate-500">Punto Seguro en Campus ITP</p>
                  <p className="text-sm font-bold text-slate-900">{reservation.safePoint}</p>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <Calendar className="w-4 h-4 text-[#1B396A] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="text-xs font-semibold text-slate-500">Fecha y Horario Acordado</p>
                  <p className="text-sm font-bold text-slate-900 tabular-nums">
                    {reservation.date} · {reservation.time} hrs
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-200 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setShowWhatsappModal(true)}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#059669] hover:bg-emerald-700 text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              <MessageCircle className="w-4 h-4" aria-hidden="true" />
              <span>Contactar por WhatsApp</span>
            </button>

            <button
              type="button"
              onClick={onGoToProfile}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#1B396A] hover:bg-[#142B52] text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              <User className="w-4 h-4" aria-hidden="true" />
              <span>Ir a Mi Perfil y Reservas (P08)</span>
            </button>
          </div>
        </div>
      </div>

      {showWhatsappModal && (
        <WhatsAppConnectModal
          reservation={reservation}
          onClose={() => setShowWhatsappModal(false)}
          onCopied={onCopySuccess}
        />
      )}
    </section>
  );
}
