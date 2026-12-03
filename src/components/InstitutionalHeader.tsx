import { LogOut, UserCheck } from 'lucide-react';
import { StudentProfile, ViewId } from '../types';

interface InstitutionalHeaderProps {
  currentView: ViewId;
  activeUser: StudentProfile | null;
  onNavigate: (view: ViewId) => void;
  onStartCreateItem: () => void;
  onLogout: () => void;
}

export const TECNM_LOGO_SRC = '/assets/aistudio/1Tec_f3f1cac9.png';
export const ITP_SHIELD_SRC = '/assets/aistudio/2Tec_aa015670.png';

export function InstitutionalHeader({
  currentView,
  activeUser,
  onNavigate,
  onStartCreateItem,
  onLogout,
}: InstitutionalHeaderProps) {
  const isAdmin = activeUser?.role === 'admin';

  return (
    <header className="bg-white border-b border-slate-200">
      {/* Barra institucional superior con logotipos oficiales */}
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2.5 flex items-center justify-between gap-4">
          <div className="flex items-center shrink-0">
            <img
              src={TECNM_LOGO_SRC}
              alt="Logotipo Tecnológico Nacional de México (TecNM)"
              referrerPolicy="no-referrer"
              className="h-[44px] w-auto object-contain bg-white"
            />
          </div>

          <div className="text-center min-w-0 px-2">
            <p className="text-sm sm:text-base font-bold text-[#1B396A] tracking-tight truncate">
              ITP Market · Instituto Tecnológico de Pachuca
            </p>
            <p className="text-[11px] text-slate-500 truncate">
              Comunidad Estudiantil C2C · Tecnológico Nacional de México
            </p>
          </div>

          <div className="flex items-center shrink-0">
            <img
              src={ITP_SHIELD_SRC}
              alt="Escudo Oficial Instituto Tecnológico de Pachuca (ITP)"
              referrerPolicy="no-referrer"
              className="h-[46px] w-auto object-contain rounded-md bg-white"
            />
          </div>
        </div>
      </div>

      {/* Barra de navegación principal de 3 zonas */}
      <div className="bg-[#1B396A] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2.5 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => onNavigate(activeUser ? (isAdmin ? 'P09' : 'P03') : 'P01')}
            className="text-left text-base font-bold tracking-tight text-white whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 rounded"
          >
            ITP Market
          </button>

          {activeUser ? (
            <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-200" aria-label="Navegación principal">
              <button
                type="button"
                onClick={() => onNavigate('P03')}
                className={`transition-colors whitespace-nowrap shrink-0 cursor-pointer pb-0.5 ${
                  currentView === 'P03'
                    ? 'text-white border-b-2 border-amber-400 font-semibold'
                    : 'hover:text-white'
                }`}
              >
                Catálogo
              </button>

              <button
                type="button"
                onClick={onStartCreateItem}
                className={`transition-colors whitespace-nowrap shrink-0 cursor-pointer pb-0.5 ${
                  currentView === 'P04'
                    ? 'text-white border-b-2 border-amber-400 font-semibold'
                    : 'hover:text-white'
                }`}
              >
                Publicar Insumo
              </button>

              <button
                type="button"
                onClick={() => onNavigate('P08')}
                className={`transition-colors whitespace-nowrap shrink-0 cursor-pointer pb-0.5 ${
                  currentView === 'P08'
                    ? 'text-white border-b-2 border-amber-400 font-semibold'
                    : 'hover:text-white'
                }`}
              >
                Mi Perfil y Reservas
              </button>

              {isAdmin && (
                <button
                  type="button"
                  onClick={() => onNavigate('P09')}
                  className={`transition-colors whitespace-nowrap shrink-0 cursor-pointer pb-0.5 ${
                    currentView === 'P09'
                      ? 'text-white border-b-2 border-amber-400 font-semibold'
                      : 'hover:text-white'
                  }`}
                >
                  Moderación Admin
                </button>
              )}
            </nav>
          ) : (
            <p className="hidden md:block text-xs text-slate-200 whitespace-nowrap">
              Acceso exclusivo para comunidad estudiantil y administrativa ITP
            </p>
          )}

          <div className="flex items-center gap-2 shrink-0">
            {activeUser ? (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onNavigate(isAdmin ? 'P09' : 'P08')}
                  className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-medium text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  title={activeUser.email}
                >
                  <UserCheck className="w-3.5 h-3.5 text-amber-300" aria-hidden="true" />
                  <span className="max-w-[160px] sm:max-w-[260px] truncate">{activeUser.name}</span>
                </button>
                <button
                  type="button"
                  onClick={onLogout}
                  className="p-2 rounded-lg text-slate-200 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                  aria-label="Cerrar sesión"
                  title="Cerrar sesión"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => onNavigate('P01')}
                className="px-4 py-1.5 text-xs font-semibold text-[#1B396A] bg-white rounded-lg hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Iniciar Sesión
              </button>
            )}
          </div>
        </div>

        {activeUser && (
          <nav
            className="md:hidden border-t border-white/15 px-4 py-2 flex items-center gap-4 overflow-x-auto text-xs font-medium text-slate-200"
            aria-label="Navegación móvil"
          >
            <button
              type="button"
              onClick={() => onNavigate('P03')}
              className={`whitespace-nowrap shrink-0 cursor-pointer pb-0.5 ${
                currentView === 'P03' ? 'text-white border-b-2 border-amber-400 font-semibold' : ''
              }`}
            >
              Catálogo
            </button>
            <button
              type="button"
              onClick={onStartCreateItem}
              className={`whitespace-nowrap shrink-0 cursor-pointer pb-0.5 ${
                currentView === 'P04' ? 'text-white border-b-2 border-amber-400 font-semibold' : ''
              }`}
            >
              Publicar Insumo
            </button>
            <button
              type="button"
              onClick={() => onNavigate('P08')}
              className={`whitespace-nowrap shrink-0 cursor-pointer pb-0.5 ${
                currentView === 'P08' ? 'text-white border-b-2 border-amber-400 font-semibold' : ''
              }`}
            >
              Mi Perfil y Reservas
            </button>
            {isAdmin && (
              <button
                type="button"
                onClick={() => onNavigate('P09')}
                className={`whitespace-nowrap shrink-0 cursor-pointer pb-0.5 ${
                  currentView === 'P09' ? 'text-white border-b-2 border-amber-400 font-semibold' : ''
                }`}
              >
                Moderación Admin
              </button>
            )}
          </nav>
        )}
      </div>
    </header>
  );
}
