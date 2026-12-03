import { useState, FormEvent } from 'react';
import {
  ShieldCheck,
  Lock,
  Mail,
  ArrowRight,
  UserPlus,
} from 'lucide-react';
import { ITP_SHIELD_SRC, TECNM_LOGO_SRC } from '../InstitutionalHeader';
import { CareerOption } from '../../types';
import { CAREERS } from '../../data/initialData';

interface P01LoginViewProps {
  onAttemptLogin: (email: string, password: string) => Promise<void>;
  onRegisterAccount: (payload: {
    lastNamePaterno: string;
    lastNameMaterno: string;
    firstNames: string;
    email: string;
    career: CareerOption;
    password: string;
  }) => Promise<void>;
}

export function P01LoginView({ onAttemptLogin, onRegisterAccount }: P01LoginViewProps) {
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');

  // Estado de Inicio de Sesión
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  // Estado de Crear Cuenta Institucional
  const [regPaterno, setRegPaterno] = useState('');
  const [regMaterno, setRegMaterno] = useState('');
  const [regNombres, setRegNombres] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regCareer, setRegCareer] = useState<CareerOption>('Ing. en TIC');
  const [regPassword, setRegPassword] = useState('');
  const [regError, setRegError] = useState('');
  const [isRegistering, setIsRegistering] = useState(false);

  const handleLoginSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed || !trimmed.includes('@')) {
      setErrorMsg('Ingresa un correo electrónico válido para continuar.');
      return;
    }
    if (!password.trim()) {
      setErrorMsg('Ingresa tu contraseña institucional.');
      return;
    }
    setErrorMsg('');
    setIsLoggingIn(true);
    try {
      await onAttemptLogin(trimmed, password);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'No fue posible iniciar sesión.');
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleRegisterSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!regPaterno.trim() || !regMaterno.trim() || !regNombres.trim()) {
      setRegError('Completa los tres campos obligatorios: Apellido Paterno, Apellido Materno y Nombre(s).');
      return;
    }
    const trimmedEmail = regEmail.trim();
    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setRegError('Ingresa un correo electrónico válido.');
      return;
    }
    if (!regPassword.trim() || regPassword.trim().length < 6) {
      setRegError('La contraseña debe tener al menos 6 caracteres.');
      return;
    }
    setRegError('');
    setIsRegistering(true);
    try {
      await onRegisterAccount({
        lastNamePaterno: regPaterno.trim(),
        lastNameMaterno: regMaterno.trim(),
        firstNames: regNombres.trim(),
        email: trimmedEmail,
        career: regCareer,
        password: regPassword,
      });
    } catch (err) {
      setRegError(err instanceof Error ? err.message : 'No fue posible registrar la cuenta.');
    } finally {
      setIsRegistering(false);
    }
  };

  return (
    <section className="max-w-5xl mx-auto px-4 sm:px-6 py-10 lg:py-16">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-6 bg-[#1B396A] text-white rounded-2xl p-8 sm:p-10 flex flex-col justify-between shadow-sm">
          <div>
            {/* Cabecera con ambos logotipos oficiales dentro de la tarjeta institucional */}
            <div className="bg-white rounded-xl px-3.5 py-2.5 flex items-center justify-between gap-3">
              <img
                src={TECNM_LOGO_SRC}
                alt="Logotipo Tecnológico Nacional de México"
                referrerPolicy="no-referrer"
                className="h-[44px] w-auto object-contain shrink-0"
              />
              <span className="text-xs font-bold text-[#1B396A] text-center leading-tight">
                ITP Market · Instituto Tecnológico de Pachuca
              </span>
              <img
                src={ITP_SHIELD_SRC}
                alt="Escudo Oficial ITP"
                referrerPolicy="no-referrer"
                className="h-[46px] w-auto object-contain rounded-md shrink-0"
              />
            </div>

            <div className="mt-6 inline-flex items-center gap-2 text-xs font-medium text-amber-300 tracking-wide">
              <ShieldCheck className="w-4 h-4" aria-hidden="true" />
              <span>Tecnológico Nacional de México · Campus Pachuca</span>
            </div>

            <h1 className="mt-3 text-3xl sm:text-4xl font-bold tracking-tight leading-tight text-balance">
              ITP Market · Intercambio Académico Seguro
            </h1>

            <p className="mt-4 text-sm sm:text-base text-slate-200 leading-relaxed max-w-md">
              Plataforma exclusiva para estudiantes activos del Instituto Tecnológico de Pachuca.
              Compra, vende o realiza trueque de materiales, libros y equipo de laboratorio dentro de
              Puntos Seguros del campus.
            </p>
          </div>

          <div className="mt-10 pt-6 border-t border-white/15 grid grid-cols-2 gap-6 text-xs">
            <div>
              <p className="text-amber-300 font-semibold">Acceso verificado</p>
              <p className="mt-1 text-slate-200 leading-relaxed">
                Exclusivo con correo institucional @pachuca.tecnm.mx
              </p>
            </div>
            <div>
              <p className="text-amber-300 font-semibold">Entregas en campus</p>
              <p className="mt-1 text-slate-200 leading-relaxed">
                Comprobante digital único y Puntos Seguros ITP
              </p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-6 bg-white border border-slate-200 rounded-2xl p-8 sm:p-10 shadow-sm flex flex-col justify-center">
          {/* Pestañas limpias: Iniciar Sesión / Crear Cuenta Institucional */}
          <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-xl mb-6" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={authMode === 'login'}
              onClick={() => {
                setAuthMode('login');
                setErrorMsg('');
              }}
              className={`py-2 px-3 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                authMode === 'login'
                  ? 'bg-white text-[#1B396A] shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Iniciar Sesión
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={authMode === 'register'}
              onClick={() => {
                setAuthMode('register');
                setRegError('');
              }}
              className={`py-2 px-3 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                authMode === 'register'
                  ? 'bg-white text-[#1B396A] shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Crear Cuenta Institucional
            </button>
          </div>

          {authMode === 'login' ? (
            <>
              <div>
                <h2 className="text-2xl font-bold text-slate-900">Inicio de Sesión Institucional</h2>
                <p className="mt-1.5 text-sm text-slate-600">
                  Ingresa con tu correo del TecNM Campus Pachuca para acceder al catálogo.
                </p>
              </div>

              <form onSubmit={handleLoginSubmit} className="mt-6 space-y-4">
                <div>
                  <label htmlFor="login-email" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Correo Institucional (@pachuca.tecnm.mx)
                  </label>
                  <div className="relative">
                    <Mail
                      className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2"
                      aria-hidden="true"
                    />
                    <input
                      id="login-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        setErrorMsg('');
                      }}
                      placeholder="matricula@pachuca.tecnm.mx"
                      className="w-full pl-10 pr-4 py-2.5 text-sm border border-slate-300 rounded-xl bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1B396A] focus:border-[#1B396A]"
                    />
                  </div>
                  <p className="mt-1.5 text-[11px] text-slate-500">
                    Acceso exclusivo con dominio institucional @pachuca.tecnm.mx.
                  </p>
                </div>

                <div>
                  <label htmlFor="login-password" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Contraseña de Acceso
                  </label>
                  <div className="relative">
                    <Lock
                      className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2"
                      aria-hidden="true"
                    />
                    <input
                      id="login-password"
                      type="password"
                      required
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        setErrorMsg('');
                      }}
                      placeholder="••••••••"
                      className="w-full pl-10 pr-4 py-2.5 text-sm border border-slate-300 rounded-xl bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1B396A] focus:border-[#1B396A]"
                    />
                  </div>
                </div>

                {errorMsg && (
                  <p className="text-xs font-medium text-red-600" role="alert">
                    {errorMsg}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={isLoggingIn}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#1B396A] hover:bg-[#142B52] disabled:opacity-60 text-white text-sm font-semibold transition-colors cursor-pointer"
                >
                  <span>{isLoggingIn ? 'Verificando acceso...' : 'Ingresar a ITP Market'}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </form>
            </>
          ) : (
            <>
              <div>
                <h2 className="text-2xl font-bold text-slate-900">Crear Cuenta Institucional</h2>
                <p className="mt-1.5 text-sm text-slate-600">
                  Registra tu perfil estudiantil iniciando por apellidos con correo @pachuca.tecnm.mx.
                </p>
              </div>

              <form onSubmit={handleRegisterSubmit} className="mt-5 space-y-3.5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="reg-paterno" className="block text-xs font-semibold text-slate-700 mb-1">
                      Apellido Paterno *
                    </label>
                    <input
                      id="reg-paterno"
                      type="text"
                      required
                      value={regPaterno}
                      onChange={(e) => {
                        setRegPaterno(e.target.value);
                        setRegError('');
                      }}
                      placeholder="Ej. Castro"
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1B396A]"
                    />
                  </div>

                  <div>
                    <label htmlFor="reg-materno" className="block text-xs font-semibold text-slate-700 mb-1">
                      Apellido Materno *
                    </label>
                    <input
                      id="reg-materno"
                      type="text"
                      required
                      value={regMaterno}
                      onChange={(e) => {
                        setRegMaterno(e.target.value);
                        setRegError('');
                      }}
                      placeholder="Ej. Martínez"
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1B396A]"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="reg-nombres" className="block text-xs font-semibold text-slate-700 mb-1">
                    Nombre(s) *
                  </label>
                  <input
                    id="reg-nombres"
                    type="text"
                    required
                    value={regNombres}
                    onChange={(e) => {
                      setRegNombres(e.target.value);
                      setRegError('');
                    }}
                    placeholder="Ej. José Antonio Andrés"
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1B396A]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="reg-email" className="block text-xs font-semibold text-slate-700 mb-1">
                      Correo Institucional *
                    </label>
                    <div className="relative">
                      <Mail
                        className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"
                        aria-hidden="true"
                      />
                      <input
                        id="reg-email"
                        type="email"
                        required
                        value={regEmail}
                        onChange={(e) => {
                          setRegEmail(e.target.value);
                          setRegError('');
                        }}
                        placeholder="l24200868@pachuca.tecnm.mx"
                        className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-xl bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1B396A]"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="reg-career" className="block text-xs font-semibold text-slate-700 mb-1">
                      Carrera ITP *
                    </label>
                    <select
                      id="reg-career"
                      value={regCareer}
                      onChange={(e) => setRegCareer(e.target.value as CareerOption)}
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1B396A]"
                    >
                      {CAREERS.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="reg-password" className="block text-xs font-semibold text-slate-700 mb-1">
                    Contraseña (mínimo 6 caracteres) *
                  </label>
                  <div className="relative">
                    <Lock
                      className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"
                      aria-hidden="true"
                    />
                    <input
                      id="reg-password"
                      type="password"
                      required
                      minLength={6}
                      value={regPassword}
                      onChange={(e) => {
                        setRegPassword(e.target.value);
                        setRegError('');
                      }}
                      placeholder="Mínimo 6 caracteres"
                      className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-xl bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1B396A]"
                    />
                  </div>
                </div>

                {regError && (
                  <p className="text-xs font-medium text-red-600" role="alert">
                    {regError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={isRegistering}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#1B396A] hover:bg-[#142B52] disabled:opacity-60 text-white text-sm font-semibold transition-colors cursor-pointer"
                >
                  <UserPlus className="w-4 h-4" aria-hidden="true" />
                  <span>{isRegistering ? 'Creando cuenta...' : 'Crear Cuenta Institucional'}</span>
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
