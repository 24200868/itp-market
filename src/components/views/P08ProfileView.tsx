import { useState, useEffect, FormEvent } from 'react';
import {
  Save,
  CheckCircle2,
  XCircle,
  Edit3,
  Archive,
  MapPin,
  Calendar,
  Package,
  BookmarkCheck,
  MessageCircle,
  Phone,
  ShieldCheck,
  Clock,
} from 'lucide-react';
import { AcademicItem, CareerOption, Reservation, StudentProfile, formatFullName } from '../../types';
import { CAREERS } from '../../data/initialData';
import { ItemImage } from '../ItemImage';
import { WhatsAppConnectModal, formatMexicanPhone } from '../WhatsAppConnectModal';

interface P08ProfileViewProps {
  profile: StudentProfile;
  reservations: Reservation[];
  myItems: AcademicItem[];
  onVerifyWhatsapp: (verifiedPhone: string) => Promise<void>;
  onSaveProfile: (updated: {
    lastNamePaterno: string;
    lastNameMaterno: string;
    firstNames: string;
    name: string;
    career: CareerOption;
    whatsapp: string;
    availability: string;
  }) => Promise<void>;
  onConfirmDelivery: (reservationId: string) => Promise<void>;
  onCancelReservation: (reservationId: string) => Promise<void>;
  onEditItem: (itemId: string) => void;
  onRetireItem: (itemId: string) => Promise<void>;
  onViewReceipt: (reservationId: string) => void;
}

const normalizeDigits = (value: string) => value.replace(/\D/g, '');

export function P08ProfileView({
  profile,
  reservations,
  myItems,
  onVerifyWhatsapp,
  onSaveProfile,
  onConfirmDelivery,
  onCancelReservation,
  onEditItem,
  onRetireItem,
  onViewReceipt,
}: P08ProfileViewProps) {
  const [activeTab, setActiveTab] = useState<'reservas' | 'publicaciones'>('reservas');

  const [lastNamePaterno, setLastNamePaterno] = useState(profile.lastNamePaterno);
  const [lastNameMaterno, setLastNameMaterno] = useState(profile.lastNameMaterno);
  const [firstNames, setFirstNames] = useState(profile.firstNames);
  const [nameError, setNameError] = useState('');
  const [career, setCareer] = useState<CareerOption>(profile.career);
  const [availability, setAvailability] = useState(profile.availability);

  // Estado separado para verificación dinámica de WhatsApp vinculada a Firestore
  const [telefonoIngresado, setTelefonoIngresado] = useState(profile.whatsapp);
  const [telefonoVerificado, setTelefonoVerificado] = useState(profile.verifiedWhatsapp);
  const [whatsappVerificado, setWhatsappVerificado] = useState(
    profile.whatsappVerified &&
      normalizeDigits(profile.whatsapp) === normalizeDigits(profile.verifiedWhatsapp) &&
      normalizeDigits(profile.verifiedWhatsapp).length === 10
  );
  const [isVerifying, setIsVerifying] = useState(false);
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [phoneError, setPhoneError] = useState('');
  const [verificationSuccessMsg, setVerificationSuccessMsg] = useState('');

  const [whatsappModalReservation, setWhatsappModalReservation] = useState<Reservation | null>(null);

  // Sincronizar cuando cambie el perfil desde Firestore
  useEffect(() => {
    setLastNamePaterno(profile.lastNamePaterno);
    setLastNameMaterno(profile.lastNameMaterno);
    setFirstNames(profile.firstNames);
    setNameError('');
    setCareer(profile.career);
    setAvailability(profile.availability);
    setTelefonoIngresado(profile.whatsapp);
    setTelefonoVerificado(profile.verifiedWhatsapp);
    setWhatsappVerificado(
      profile.whatsappVerified &&
        normalizeDigits(profile.whatsapp) === normalizeDigits(profile.verifiedWhatsapp) &&
        normalizeDigits(profile.verifiedWhatsapp).length === 10
    );
    setPhoneError('');
    setVerificationSuccessMsg('');
  }, [
    profile.id,
    profile.lastNamePaterno,
    profile.lastNameMaterno,
    profile.firstNames,
    profile.career,
    profile.availability,
    profile.whatsapp,
    profile.whatsappVerified,
    profile.verifiedWhatsapp,
  ]);

  const enteredDigits = normalizeDigits(telefonoIngresado);
  const isCurrentNumberVerified =
    whatsappVerificado &&
    enteredDigits.length === 10 &&
    enteredDigits === normalizeDigits(telefonoVerificado);

  const handlePhoneChange = (nextValue: string) => {
    setTelefonoIngresado(nextValue);
    // Reinicia automáticamente a false cada vez que el usuario modifique siquiera un dígito
    setWhatsappVerificado(false);
    setPhoneError('');
    setVerificationSuccessMsg('');
  };

  const handleVerifyPhone = async () => {
    if (enteredDigits.length !== 10) {
      setPhoneError(
        `El número debe tener exactamente 10 dígitos numéricos (ingresados: ${enteredDigits.length}).`
      );
      setVerificationSuccessMsg('');
      return;
    }

    setPhoneError('');
    setIsVerifying(true);

    try {
      await onVerifyWhatsapp(telefonoIngresado.trim());
      const { formatted } = formatMexicanPhone(telefonoIngresado);
      setTelefonoVerificado(telefonoIngresado.trim());
      setWhatsappVerificado(true);
      setVerificationSuccessMsg(`✓ Número ${formatted} verificado en Firestore`);
    } catch (err) {
      setPhoneError(err instanceof Error ? err.message : 'No se pudo verificar el teléfono.');
    } finally {
      setIsVerifying(false);
    }
  };

  const handleProfileSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!lastNamePaterno.trim() || !lastNameMaterno.trim() || !firstNames.trim()) {
      setNameError('Los campos Apellido Paterno, Apellido Materno y Nombre(s) son obligatorios.');
      return;
    }
    setNameError('');
    if (!isCurrentNumberVerified) {
      setPhoneError('Verifica tu número de WhatsApp de 10 dígitos antes de guardar el perfil.');
      return;
    }
    setPhoneError('');
    setIsSavingProfile(true);
    try {
      const fullName = formatFullName(lastNamePaterno, lastNameMaterno, firstNames);
      await onSaveProfile({
        lastNamePaterno: lastNamePaterno.trim(),
        lastNameMaterno: lastNameMaterno.trim(),
        firstNames: firstNames.trim(),
        name: fullName,
        career,
        whatsapp: telefonoIngresado.trim(),
        availability: availability.trim(),
      });
    } finally {
      setIsSavingProfile(false);
    }
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <div className="pb-6 border-b border-slate-200">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#1B396A]">
          Gestión Estudiantil (CU03 y CU05)
        </p>
        <h1 className="mt-1 text-2xl sm:text-3xl font-bold text-slate-900">
          Mi Perfil Institucional, Mis Reservas y Publicaciones
        </h1>
      </div>

      <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Tarjeta de Perfil Estudiantil */}
        <div className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-5">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Perfil Estudiantil ITP</h2>
            <p className="text-xs text-slate-500 font-mono mt-0.5">{profile.email}</p>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-3">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Indicador Oficial (Solo lectura)
            </p>
            <p className="mt-1 text-sm font-bold text-[#1B396A] tabular-nums">
              🏅 Reservas Exitosas Completadas: {profile.completedReservations}
            </p>
          </div>

          <form onSubmit={handleProfileSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="prof-paterno" className="block text-xs font-semibold text-slate-700 mb-1">
                  Apellido Paterno *
                </label>
                <input
                  id="prof-paterno"
                  type="text"
                  required
                  value={lastNamePaterno}
                  onChange={(e) => {
                    setLastNamePaterno(e.target.value);
                    setNameError('');
                  }}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1B396A]"
                />
              </div>

              <div>
                <label htmlFor="prof-materno" className="block text-xs font-semibold text-slate-700 mb-1">
                  Apellido Materno *
                </label>
                <input
                  id="prof-materno"
                  type="text"
                  required
                  value={lastNameMaterno}
                  onChange={(e) => {
                    setLastNameMaterno(e.target.value);
                    setNameError('');
                  }}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1B396A]"
                />
              </div>
            </div>

            <div>
              <label htmlFor="prof-nombres" className="block text-xs font-semibold text-slate-700 mb-1">
                Nombre(s) *
              </label>
              <input
                id="prof-nombres"
                type="text"
                required
                value={firstNames}
                onChange={(e) => {
                  setFirstNames(e.target.value);
                  setNameError('');
                }}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1B396A]"
              />
              <p className="mt-1 text-[11px] text-slate-500">
                Nombre institucional:{' '}
                <strong className="text-slate-700">
                  {formatFullName(lastNamePaterno, lastNameMaterno, firstNames) || '—'}
                </strong>
              </p>
              {nameError && (
                <p className="mt-1 text-xs font-medium text-red-600" role="alert">
                  {nameError}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="prof-career" className="block text-xs font-semibold text-slate-700 mb-1">
                Carrera ITP
              </label>
              <select
                id="prof-career"
                value={career}
                onChange={(e) => setCareer(e.target.value as CareerOption)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1B396A]"
              >
                {CAREERS.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            {/* Campo WhatsApp con verificación dinámica vinculada al número exacto */}
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="prof-wa" className="block text-xs font-semibold text-slate-700">
                  Teléfono WhatsApp (10 dígitos)
                </label>

                {isCurrentNumberVerified ? (
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#059669] bg-emerald-50 border border-emerald-200 rounded-md px-2 py-0.5 whitespace-nowrap">
                    ✓ WhatsApp verificado
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#D97706] bg-amber-50 border border-amber-200 rounded-md px-2 py-0.5 whitespace-nowrap">
                    <Clock className="w-3 h-3" aria-hidden="true" />
                    <span>Pendiente de verificar</span>
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2">
                <input
                  id="prof-wa"
                  type="tel"
                  value={telefonoIngresado}
                  onChange={(e) => handlePhoneChange(e.target.value)}
                  placeholder="771 148 3920"
                  className={`flex-1 min-w-0 px-3 py-2 text-sm border rounded-xl bg-white text-slate-900 tabular-nums focus:outline-none focus:ring-2 ${
                    phoneError
                      ? 'border-red-300 focus:ring-red-500'
                      : isCurrentNumberVerified
                      ? 'border-emerald-300 focus:ring-[#059669]'
                      : 'border-amber-300 focus:ring-[#D97706]'
                  }`}
                />

                {!isCurrentNumberVerified && (
                  <button
                    type="button"
                    onClick={handleVerifyPhone}
                    disabled={isVerifying}
                    className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-[#D97706] hover:bg-amber-700 disabled:opacity-60 text-white text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                  >
                    <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{isVerifying ? 'Enviando...' : 'Verificar WhatsApp'}</span>
                  </button>
                )}
              </div>

              {phoneError && (
                <p className="text-xs font-medium text-red-600" role="alert">
                  {phoneError}
                </p>
              )}

              {verificationSuccessMsg && isCurrentNumberVerified && (
                <p className="text-xs font-semibold text-[#059669] tabular-nums">
                  {verificationSuccessMsg}
                </p>
              )}

              {!isCurrentNumberVerified && !phoneError && (
                <p className="text-[11px] text-slate-500">
                  Al modificar el número, pulsa <strong>Verificar WhatsApp</strong> para confirmar el
                  código y habilitarlo en el modal de reservas.
                </p>
              )}
            </div>

            <div>
              <label htmlFor="prof-avail" className="block text-xs font-semibold text-slate-700 mb-1">
                Disponibilidad en campus
              </label>
              <input
                id="prof-avail"
                type="text"
                value={availability}
                onChange={(e) => setAvailability(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1B396A]"
              />
            </div>

            <button
              type="submit"
              disabled={isSavingProfile}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#1B396A] hover:bg-[#142B52] disabled:opacity-60 text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              <Save className="w-4 h-4" aria-hidden="true" />
              <span>{isSavingProfile ? 'Guardando...' : 'Actualizar Datos del Perfil'}</span>
            </button>
          </form>
        </div>

        {/* Columna derecha: Pestañas Mis Reservas y Mis Publicaciones */}
        <div className="lg:col-span-8 space-y-5">
          <div className="inline-flex items-center gap-1 p-1 bg-slate-200/70 rounded-xl" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'reservas'}
              onClick={() => setActiveTab('reservas')}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                activeTab === 'reservas'
                  ? 'bg-white text-[#1B396A] shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <BookmarkCheck className="w-4 h-4" aria-hidden="true" />
              <span>Mis Reservas ({reservations.length})</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'publicaciones'}
              onClick={() => setActiveTab('publicaciones')}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                activeTab === 'publicaciones'
                  ? 'bg-white text-[#1B396A] shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Package className="w-4 h-4" aria-hidden="true" />
              <span>Mis Publicaciones ({myItems.length})</span>
            </button>
          </div>

          {activeTab === 'reservas' ? (
            <div className="space-y-4">
              {reservations.length === 0 ? (
                <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center text-sm text-slate-600">
                  No tienes reservas registradas en este momento. Explora el Catálogo P03 para apartar un insumo.
                </div>
              ) : (
                reservations.map((res) => {
                  const { hasPhone, formatted: sellerPhone } = formatMexicanPhone(res.sellerWhatsapp);
                  return (
                    <article
                      key={res.id}
                      className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex flex-col sm:flex-row gap-5"
                    >
                      <div className="w-full sm:w-36 aspect-[4/3] rounded-xl overflow-hidden bg-slate-100 shrink-0">
                        <ItemImage src={res.itemImage} alt={res.itemTitle} className="w-full h-full object-cover" />
                      </div>

                      <div className="flex-1 min-w-0 flex flex-col justify-between gap-3">
                        <div>
                          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                            <button
                              type="button"
                              onClick={() => onViewReceipt(res.id)}
                              className="font-mono font-bold text-[#1B396A] hover:underline cursor-pointer"
                            >
                              Folio: {res.folio}
                            </button>

                            <span
                              className={`font-semibold ${
                                res.status === 'Activa'
                                  ? 'text-[#D97706]'
                                  : res.status === 'Entregada'
                                  ? 'text-[#059669]'
                                  : 'text-slate-500'
                              }`}
                            >
                              Estado: {res.status}
                            </span>
                          </div>

                          <h3 className="mt-1.5 text-base font-bold text-slate-900">{res.itemTitle}</h3>

                          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600">
                            <span className="inline-flex items-center gap-1">
                              <MapPin className="w-3.5 h-3.5 text-[#1B396A]" aria-hidden="true" />
                              {res.safePoint}
                            </span>
                            <span className="inline-flex items-center gap-1 tabular-nums">
                              <Calendar className="w-3.5 h-3.5 text-[#1B396A]" aria-hidden="true" />
                              {res.date} · {res.time} hrs
                            </span>
                            <span>Oferente: {res.sellerName}</span>
                          </div>

                          {res.status === 'Activa' && (
                            <p
                              className={`mt-2 inline-flex items-center gap-1.5 text-xs font-mono font-semibold rounded-lg px-2.5 py-1 tabular-nums border ${
                                hasPhone
                                  ? 'text-[#059669] bg-emerald-50 border-emerald-200'
                                  : 'text-[#D97706] bg-amber-50 border-amber-200'
                              }`}
                            >
                              <Phone className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>{hasPhone ? `${sellerPhone} · ✓ Verificado` : sellerPhone}</span>
                            </p>
                          )}
                        </div>

                        {res.status === 'Activa' && (
                          <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center gap-2.5">
                            <button
                              type="button"
                              onClick={() => setWhatsappModalReservation(res)}
                              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1B396A] hover:bg-[#142B52] text-white text-xs font-semibold transition-colors cursor-pointer"
                            >
                              <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Contactar por WhatsApp</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => onConfirmDelivery(res.id)}
                              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#059669] hover:bg-emerald-700 text-white text-xs font-semibold transition-colors cursor-pointer"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Confirmar Entrega</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => onCancelReservation(res.id)}
                              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-colors cursor-pointer"
                            >
                              <XCircle className="w-3.5 h-3.5 text-red-600" aria-hidden="true" />
                              <span>Cancelar Apartado</span>
                            </button>
                          </div>
                        )}
                      </div>
                    </article>
                  );
                })
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {myItems.length === 0 ? (
                <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center text-sm text-slate-600">
                  Aún no has publicado insumos académicos. Usa "Publicar Insumo" para ofrecer material en campus.
                </div>
              ) : (
                myItems.map((item) => (
                  <article
                    key={item.id}
                    className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex flex-col sm:flex-row gap-5"
                  >
                    <div className="w-full sm:w-36 aspect-[4/3] rounded-xl overflow-hidden bg-slate-100 shrink-0">
                      <ItemImage src={item.imageUrl} alt={item.title} className="w-full h-full object-cover" />
                    </div>

                    <div className="flex-1 min-w-0 flex flex-col justify-between gap-3">
                      <div>
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                          <span>
                            {item.career} <span aria-hidden="true">·</span> {item.modality}
                          </span>
                          <span
                            className={`font-semibold ${
                              item.status === 'Disponible'
                                ? 'text-[#059669]'
                                : item.status === 'Reservado'
                                ? 'text-[#D97706]'
                                : 'text-slate-600'
                            }`}
                          >
                            {item.status}
                          </span>
                        </div>

                        <h3 className="mt-1 text-base font-bold text-slate-900">{item.title}</h3>

                        <p className="mt-1 text-sm font-bold text-[#1B396A] tabular-nums">
                          {item.modality === 'Venta' && item.priceMXN !== null
                            ? `$${item.priceMXN.toLocaleString('es-MX')} MXN`
                            : `Trueque: ${item.swapProposal}`}
                        </p>
                      </div>

                      {item.status !== 'Finalizado' && item.status !== 'Oculto' && (
                        <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center gap-2.5">
                          <button
                            type="button"
                            onClick={() => onEditItem(item.id)}
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1B396A] hover:bg-[#142B52] text-white text-xs font-semibold transition-colors cursor-pointer"
                          >
                            <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Editar Precio/Datos</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => onRetireItem(item.id)}
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-colors cursor-pointer"
                          >
                            <Archive className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Marcar como Entregado / Retirar</span>
                          </button>
                        </div>
                      )}
                    </div>
                  </article>
                ))
              )}
            </div>
          )}
        </div>
      </div>

      {whatsappModalReservation && (
        <WhatsAppConnectModal
          reservation={whatsappModalReservation}
          onClose={() => setWhatsappModalReservation(null)}
        />
      )}
    </section>
  );
}
