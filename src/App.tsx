import { useState, useCallback, useMemo, useEffect, useRef } from 'react';
import { MotionConfig, motion } from 'motion/react';
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  updateProfile,
} from 'firebase/auth';
import {
  collection,
  doc,
  addDoc,
  setDoc,
  updateDoc,
  deleteField,
  onSnapshot,
  query,
  where,
  runTransaction,
  increment,
  writeBatch,
  getDocs,
} from 'firebase/firestore';
import {
  AcademicItem,
  CareerOption,
  Modality,
  Reservation,
  SafePoint,
  StudentProfile,
  ToastItem,
  UserRole,
  ViewId,
  formatFullName,
} from './types';
import {
  auth,
  db,
  testFirestoreConnection,
  logFirestoreError,
  OperationType,
  getFirebaseAuthErrorMessage,
} from './firebase';
import { InstitutionalHeader } from './components/InstitutionalHeader';
import { ToastContainer } from './components/ToastContainer';
import { P01LoginView } from './components/views/P01LoginView';
import { P02AccessErrorView } from './components/views/P02AccessErrorView';
import { P03CatalogView } from './components/views/P03CatalogView';
import { P04PublishEditView } from './components/views/P04PublishEditView';
import { P05ItemDetailView } from './components/views/P05ItemDetailView';
import { P06ReceiptView } from './components/views/P06ReceiptView';
import { P07ConflictView } from './components/views/P07ConflictView';
import { P08ProfileView } from './components/views/P08ProfileView';
import { P09AdminView } from './components/views/P09AdminView';

const ADMIN_EMAIL = 'l24200868@pachuca.tecnm.mx';
const INSTITUTIONAL_DOMAIN = '@pachuca.tecnm.mx';

function isInstitutionalEmail(email: string): boolean {
  return email.trim().toLowerCase().endsWith(INSTITUTIONAL_DOMAIN);
}

function resolveRole(email: string): UserRole {
  return email.trim().toLowerCase() === ADMIN_EMAIL ? 'admin' : 'estudiante';
}

function mapUserDocToProfile(
  uid: string,
  fallbackEmail: string,
  data: Record<string, unknown>
): StudentProfile {
  const email = String(data.correo ?? fallbackEmail).trim().toLowerCase();
  const lastNamePaterno = String(data.apellidoPaterno ?? '');
  const lastNameMaterno = String(data.apellidoMaterno ?? '');
  const firstNames = String(data.nombres ?? '');
  const computedName =
    String(data.nombreCompleto ?? '').trim() ||
    formatFullName(lastNamePaterno, lastNameMaterno, firstNames) ||
    email;
  const whatsapp = String(data.whatsapp ?? '');
  const whatsappVerified = Boolean(data.whatsappVerificado);

  return {
    id: uid,
    lastNamePaterno,
    lastNameMaterno,
    firstNames,
    name: computedName,
    email,
    career: (data.carrera as CareerOption) || 'Ing. en TIC',
    whatsapp,
    whatsappVerified,
    verifiedWhatsapp: whatsappVerified ? whatsapp : '',
    availability: String(data.disponibilidad ?? 'Lunes a Viernes · 09:00 - 16:00'),
    completedReservations:
      typeof data.reservasCompletadas === 'number' ? data.reservasCompletadas : 0,
    role: resolveRole(email),
  };
}

function mapItemDoc(id: string, data: Record<string, unknown>): AcademicItem {
  const rawSpecs = Array.isArray(data.especificaciones) ? data.especificaciones : [];
  const specs = rawSpecs
    .filter(
      (s): s is { label: string; value: string } =>
        Boolean(s) && typeof s === 'object' && 'label' in s && 'value' in s
    )
    .map((s) => ({ label: String(s.label), value: String(s.value) }));

  return {
    id,
    title: String(data.titulo ?? ''),
    description: String(data.descripcion ?? ''),
    specs,
    career: (data.carrera as CareerOption) || 'Ing. en TIC',
    modality: (data.modalidad as Modality) || 'Venta',
    priceMXN: typeof data.precioMXN === 'number' ? data.precioMXN : null,
    swapProposal: String(data.materialTrueque ?? ''),
    status: (data.estado as AcademicItem['status']) || 'Disponible',
    sellerId: String(data.oferenteUid ?? ''),
    sellerName: String(data.nombreOferente ?? 'Estudiante ITP'),
    sellerCareer: (data.carreraOferente as CareerOption) || 'Ing. en TIC',
    sellerEmail: String(data.correoOferente ?? ''),
    sellerWhatsapp: String(data.whatsappOferente ?? ''),
    sellerCompletedReservations:
      typeof data.reservasCompletadasOferente === 'number' ? data.reservasCompletadasOferente : 0,
    imageUrl: String(data.imagenUrl ?? ''),
    imageSizeKB: typeof data.imagenPesoKB === 'number' ? data.imagenPesoKB : 120,
    condition: String(data.condicion ?? 'Buen estado'),
    campusLocationHint: String(data.puntoSeguroSugerido ?? 'Biblioteca ITP'),
    reportReason: data.motivoReporte ? String(data.motivoReporte) : undefined,
    reportNotes: data.notasReporte ? String(data.notasReporte) : undefined,
    reportedBy: data.reportadoPor ? String(data.reportadoPor) : undefined,
    createdAt: String(data.fechaPublicacion ?? ''),
    createdAtMs: typeof data.creadoEnMs === 'number' ? data.creadoEnMs : 0,
  };
}

function mapReservationDoc(id: string, data: Record<string, unknown>): Reservation {
  return {
    id,
    folio: String(data.folio ?? ''),
    itemId: String(data.articuloId ?? ''),
    itemTitle: String(data.tituloArticulo ?? ''),
    itemImage: String(data.imagenArticulo ?? ''),
    itemModality: (data.modalidad as Modality) || 'Venta',
    itemPriceMXN: typeof data.precioMXN === 'number' ? data.precioMXN : null,
    itemSwapProposal: String(data.materialTrueque ?? ''),
    buyerId: String(data.compradorUid ?? ''),
    buyerName: String(data.nombreComprador ?? ''),
    sellerId: data.oferenteUid ? String(data.oferenteUid) : undefined,
    sellerName: String(data.nombreOferente ?? ''),
    sellerWhatsapp: String(data.whatsappOferente ?? ''),
    safePoint: (data.puntoSeguro as SafePoint) || 'Biblioteca ITP',
    date: String(data.fecha ?? ''),
    time: String(data.horario ?? ''),
    status: (data.estado as Reservation['status']) || 'Activa',
    sendgridNotified: Boolean(data.sendgridNotified ?? true),
    createdAt: String(data.creadoEn ?? ''),
  };
}

export default function App() {
  const [authLoading, setAuthLoading] = useState(true);
  const [currentView, setCurrentView] = useState<ViewId>('P01');
  const [activeUser, setActiveUser] = useState<StudentProfile | null>(null);
  const [attemptedEmail, setAttemptedEmail] = useState<string>('');

  const [items, setItems] = useState<AcademicItem[]>([]);
  const [reservations, setReservations] = useState<Reservation[]>([]);

  const [selectedItemId, setSelectedItemId] = useState<string>('');
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [activeReceiptId, setActiveReceiptId] = useState<string | null>(null);
  const [conflictItemTitle, setConflictItemTitle] = useState<string>('');

  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const isRegisteringRef = useRef(false);
  const currentViewRef = useRef<ViewId>(currentView);
  currentViewRef.current = currentView;

  const pushToast = useCallback(
    (title: string, description?: string, variant: ToastItem['variant'] = 'info') => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev, { id, title, description, variant }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4200);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Verificar conexión inicial con Cloud Firestore
  useEffect(() => {
    void testFirestoreConnection();
  }, []);

  // Suscripción a Firebase Authentication y perfil en Firestore (usuarios/{uid})
  useEffect(() => {
    let unsubscribeProfile: (() => void) | null = null;

    const unsubscribeAuth = onAuthStateChanged(auth, async (user) => {
      if (unsubscribeProfile) {
        unsubscribeProfile();
        unsubscribeProfile = null;
      }

      if (!user) {
        setActiveUser(null);
        setReservations([]);
        setAuthLoading(false);
        if (currentViewRef.current !== 'P02') {
          setCurrentView('P01');
        }
        return;
      }

      const normalizedEmail = (user.email ?? '').trim().toLowerCase();
      if (!isInstitutionalEmail(normalizedEmail)) {
        setAttemptedEmail(user.email ?? '');
        try {
          await signOut(auth);
        } catch {
          // Ignorar error secundario al cerrar sesión no institucional
        }
        setActiveUser(null);
        setCurrentView('P02');
        setAuthLoading(false);
        return;
      }

      const userDocRef = doc(db, 'usuarios', user.uid);
      unsubscribeProfile = onSnapshot(
        userDocRef,
        async (snap) => {
          if (!snap.exists()) {
            if (isRegisteringRef.current) {
              return;
            }
            const fallbackName = user.displayName?.trim() || normalizedEmail.split('@')[0];
            const defaultDoc = {
              apellidoPaterno: '',
              apellidoMaterno: '',
              nombres: fallbackName,
              nombreCompleto: fallbackName,
              correo: normalizedEmail,
              carrera: 'Ing. en TIC' as CareerOption,
              rol: resolveRole(normalizedEmail),
              whatsapp: '',
              whatsappVerificado: false,
              reservasCompletadas: 0,
              disponibilidad: 'Lunes a Viernes · 09:00 - 16:00',
            };
            try {
              await setDoc(userDocRef, defaultDoc, { merge: true });
            } catch (err) {
              logFirestoreError(err, OperationType.WRITE, `usuarios/${user.uid}`);
            }
            setAuthLoading(false);
            return;
          }

          const rawData = snap.data() as Record<string, unknown>;
          const expectedRole = resolveRole(normalizedEmail);
          if (rawData.rol !== expectedRole) {
            updateDoc(userDocRef, { rol: expectedRole }).catch((err) =>
              logFirestoreError(err, OperationType.UPDATE, `usuarios/${user.uid}`)
            );
          }

          const profile = mapUserDocToProfile(user.uid, normalizedEmail, rawData);
          setActiveUser(profile);
          setAuthLoading(false);

          if (currentViewRef.current === 'P01' || currentViewRef.current === 'P02') {
            setCurrentView(profile.role === 'admin' ? 'P09' : 'P03');
          }
        },
        (err) => {
          logFirestoreError(err, OperationType.GET, `usuarios/${user.uid}`);
          setAuthLoading(false);
        }
      );
    });

    return () => {
      unsubscribeAuth();
      if (unsubscribeProfile) unsubscribeProfile();
    };
  }, []);

  // Suscripción en tiempo real a la colección `articulos`
  useEffect(() => {
    if (!activeUser) {
      setItems([]);
      return;
    }

    const unsubscribeItems = onSnapshot(
      collection(db, 'articulos'),
      (snapshot) => {
        const loaded = snapshot.docs.map((d) =>
          mapItemDoc(d.id, d.data() as Record<string, unknown>)
        );
        loaded.sort((a, b) => (b.createdAtMs ?? 0) - (a.createdAtMs ?? 0));
        setItems(loaded);
      },
      (err) => {
        logFirestoreError(err, OperationType.LIST, 'articulos');
      }
    );

    return () => unsubscribeItems();
  }, [activeUser?.id]);

  // Suscripción en tiempo real a `reservas` del usuario autenticado
  useEffect(() => {
    if (!activeUser) {
      setReservations([]);
      return;
    }

    const q = query(collection(db, 'reservas'), where('compradorUid', '==', activeUser.id));
    const unsubscribeReservations = onSnapshot(
      q,
      (snapshot) => {
        const list = snapshot.docs.map((d) => ({
          data: mapReservationDoc(d.id, d.data() as Record<string, unknown>),
          ms: typeof d.data().creadoEnMs === 'number' ? d.data().creadoEnMs : 0,
        }));
        list.sort((a, b) => b.ms - a.ms);
        setReservations(list.map((entry) => entry.data));
      },
      (err) => {
        logFirestoreError(err, OperationType.LIST, 'reservas');
      }
    );

    return () => unsubscribeReservations();
  }, [activeUser?.id]);

  // Protección de vista P09 únicamente para rol === 'admin'
  useEffect(() => {
    if (currentView === 'P09' && activeUser && activeUser.role !== 'admin') {
      setCurrentView('P03');
    }
  }, [activeUser, currentView]);

  const navigateTo = useCallback(
    (view: ViewId) => {
      if (!activeUser && view !== 'P01' && view !== 'P02') {
        setCurrentView('P01');
        return;
      }

      if (view === 'P09' && activeUser?.role !== 'admin') {
        pushToast(
          'Acceso restringido',
          'El Panel de Moderación (P09) es exclusivo para el Administrador ITP.',
          'warning'
        );
        setCurrentView('P03');
        return;
      }

      if (view === 'P04') {
        setEditingItemId(null);
      }

      if (view === 'P05') {
        const currentSelected = items.find((i) => i.id === selectedItemId);
        if (!currentSelected) {
          const firstVisible = items.find((i) => i.status === 'Disponible') ?? items[0];
          if (firstVisible) setSelectedItemId(firstVisible.id);
        }
      }

      setCurrentView(view);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [activeUser, items, pushToast, selectedItemId]
  );

  const handleAttemptLogin = useCallback(
    async (email: string, password: string) => {
      const normalized = email.trim().toLowerCase();
      if (!isInstitutionalEmail(normalized)) {
        setAttemptedEmail(email.trim());
        setCurrentView('P02');
        pushToast(
          'Acceso denegado por dominio',
          'Solo se permiten cuentas institucionales @pachuca.tecnm.mx.',
          'error'
        );
        return;
      }

      try {
        const cred = await signInWithEmailAndPassword(auth, normalized, password);
        const role = resolveRole(normalized);
        pushToast(
          role === 'admin'
            ? 'Sesión iniciada como Administrador ITP'
            : 'Sesión institucional verificada',
          `Cuenta autenticada: ${cred.user.email ?? normalized}`,
          'success'
        );
      } catch (err) {
        const msg = getFirebaseAuthErrorMessage(err);
        pushToast('Error al iniciar sesión', msg, 'error');
        throw new Error(msg);
      }
    },
    [pushToast]
  );

  const handleRegisterAccount = useCallback(
    async (payload: {
      lastNamePaterno: string;
      lastNameMaterno: string;
      firstNames: string;
      email: string;
      career: CareerOption;
      password: string;
    }) => {
      const normalized = payload.email.trim().toLowerCase();
      if (!isInstitutionalEmail(normalized)) {
        setAttemptedEmail(payload.email.trim());
        setCurrentView('P02');
        pushToast(
          'Registro denegado por dominio',
          'Solo se permiten cuentas institucionales @pachuca.tecnm.mx.',
          'error'
        );
        return;
      }

      const nombreCompleto = formatFullName(
        payload.lastNamePaterno,
        payload.lastNameMaterno,
        payload.firstNames
      );
      const rol = resolveRole(normalized);

      isRegisteringRef.current = true;
      try {
        const cred = await createUserWithEmailAndPassword(auth, normalized, payload.password);
        await updateProfile(cred.user, { displayName: nombreCompleto });
        await setDoc(doc(db, 'usuarios', cred.user.uid), {
          apellidoPaterno: payload.lastNamePaterno.trim(),
          apellidoMaterno: payload.lastNameMaterno.trim(),
          nombres: payload.firstNames.trim(),
          nombreCompleto,
          correo: normalized,
          carrera: payload.career,
          rol,
          whatsapp: '',
          whatsappVerificado: false,
          reservasCompletadas: 0,
          disponibilidad: 'Lunes a Viernes · 09:00 - 16:00',
        });

        pushToast(
          `Cuenta registrada: ${nombreCompleto}`,
          'Tu perfil institucional fue creado en Firebase Authentication y Firestore.',
          'success'
        );
      } catch (err) {
        const msg = getFirebaseAuthErrorMessage(err);
        pushToast('Error al crear cuenta', msg, 'error');
        throw new Error(msg);
      } finally {
        isRegisteringRef.current = false;
      }
    },
    [pushToast]
  );

  const handleLogout = useCallback(async () => {
    try {
      await signOut(auth);
      setActiveReceiptId(null);
      setEditingItemId(null);
      setCurrentView('P01');
      pushToast('Sesión cerrada', 'Has salido de tu cuenta institucional.', 'info');
    } catch {
      pushToast('Error al cerrar sesión', 'Intenta nuevamente.', 'error');
    }
  }, [pushToast]);

  const handleSelectItemForDetail = useCallback((itemId: string) => {
    setSelectedItemId(itemId);
    setCurrentView('P05');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleReportItem = useCallback(
    async (itemId: string, reason: string, notes: string) => {
      if (!activeUser) return;
      try {
        await updateDoc(doc(db, 'articulos', itemId), {
          estado: 'En revisión',
          motivoReporte: reason,
          notasReporte: notes,
          reportadoPor: activeUser.email,
        });
        pushToast(
          'Publicación enviada a revisión',
          'El Administrador ITP evaluará el reporte en el Panel P09.',
          'warning'
        );
      } catch (err) {
        logFirestoreError(err, OperationType.UPDATE, `articulos/${itemId}`);
        pushToast('Error al reportar', 'No se pudo registrar el reporte en Firestore.', 'error');
      }
    },
    [activeUser, pushToast]
  );

  const handleSaveItem = useCallback(
    async (payload: {
      id?: string;
      title: string;
      description: string;
      career: CareerOption;
      modality: Modality;
      priceMXN: number | null;
      swapProposal: string;
      condition: string;
      campusLocationHint: SafePoint;
      imageUrl: string;
      imageSizeKB: number;
    }) => {
      if (!activeUser) return;

      const specs = [
        { label: 'Carrera sugerida', value: payload.career },
        { label: 'Modalidad', value: payload.modality },
        { label: 'Optimización imagen', value: `${payload.imageSizeKB} KB (< 200 KB)` },
      ];

      try {
        if (payload.id) {
          await updateDoc(doc(db, 'articulos', payload.id), {
            titulo: payload.title,
            descripcion: payload.description,
            carrera: payload.career,
            modalidad: payload.modality,
            precioMXN: payload.priceMXN,
            materialTrueque: payload.swapProposal,
            condicion: payload.condition,
            puntoSeguroSugerido: payload.campusLocationHint,
            imagenUrl: payload.imageUrl,
            imagenPesoKB: payload.imageSizeKB,
            especificaciones: specs,
          });
          pushToast(
            'Publicación actualizada',
            `"${payload.title}" se actualizó en Cloud Firestore.`,
            'success'
          );
        } else {
          const today = new Date().toISOString().slice(0, 10);
          await addDoc(collection(db, 'articulos'), {
            titulo: payload.title,
            descripcion: payload.description,
            especificaciones: specs,
            carrera: payload.career,
            modalidad: payload.modality,
            precioMXN: payload.priceMXN,
            materialTrueque: payload.swapProposal,
            estado: 'Disponible',
            oferenteUid: activeUser.id,
            nombreOferente: activeUser.name,
            carreraOferente: activeUser.career,
            correoOferente: activeUser.email,
            whatsappOferente: activeUser.verifiedWhatsapp,
            reservasCompletadasOferente: activeUser.completedReservations,
            imagenUrl: payload.imageUrl,
            imagenPesoKB: payload.imageSizeKB,
            condicion: payload.condition,
            puntoSeguroSugerido: payload.campusLocationHint,
            fechaPublicacion: today,
            creadoEnMs: Date.now(),
          });
          pushToast(
            'Insumo publicado en vivo',
            `"${payload.title}" ya está disponible en el Catálogo P03.`,
            'success'
          );
        }

        setEditingItemId(null);
        setCurrentView('P03');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } catch (err) {
        logFirestoreError(err, OperationType.WRITE, 'articulos');
        pushToast(
          'Error al guardar insumo',
          'Verifica que la imagen no supere el límite de Firestore e intenta de nuevo.',
          'error'
        );
      }
    },
    [activeUser, pushToast]
  );

  const handleWithdrawItem = useCallback(
    async (itemId: string) => {
      try {
        await updateDoc(doc(db, 'articulos', itemId), { estado: 'Finalizado' });
        setEditingItemId(null);
        setCurrentView('P03');
        pushToast(
          'Publicación retirada',
          'El insumo fue marcado como entregado/retirado del catálogo activo.',
          'info'
        );
      } catch (err) {
        logFirestoreError(err, OperationType.UPDATE, `articulos/${itemId}`);
        pushToast('Error al retirar', 'No se pudo actualizar el estado en Firestore.', 'error');
      }
    },
    [pushToast]
  );

  const handleConfirmReservation = useCallback(
    async (payload: { itemId: string; safePoint: SafePoint; date: string; time: string }) => {
      if (!activeUser) return;

      const targetFromState = items.find((i) => i.id === payload.itemId);
      setConflictItemTitle(targetFromState?.title ?? '');

      try {
        const createdReservationId = await runTransaction(db, async (transaction) => {
          const articuloRef = doc(db, 'articulos', payload.itemId);
          const articuloSnap = await transaction.get(articuloRef);

          if (!articuloSnap.exists()) {
            throw new Error('CONFLICT_NOT_AVAILABLE');
          }

          const articuloData = articuloSnap.data();
          if (articuloData.estado !== 'Disponible') {
            throw new Error('CONFLICT_NOT_AVAILABLE');
          }

          // Leer teléfono verificado actual del oferente antes de cualquier escritura
          const oferenteUid = articuloData.oferenteUid ? String(articuloData.oferenteUid) : '';
          let resolvedWhatsapp = String(articuloData.whatsappOferente ?? '');
          if (oferenteUid) {
            const sellerSnap = await transaction.get(doc(db, 'usuarios', oferenteUid));
            if (sellerSnap.exists()) {
              const sellerData = sellerSnap.data();
              if (sellerData.whatsappVerificado && sellerData.whatsapp) {
                resolvedWhatsapp = String(sellerData.whatsapp);
              }
            }
          }

          const folioNum = Math.floor(1000 + Math.random() * 9000);
          const folio = `ITP-2026-${folioNum}`;
          const newResRef = doc(collection(db, 'reservas'));
          const nowIso = new Date().toISOString();

          transaction.update(articuloRef, { estado: 'Reservado' });
          transaction.set(newResRef, {
            folio,
            articuloId: payload.itemId,
            tituloArticulo: String(articuloData.titulo ?? ''),
            imagenArticulo: String(articuloData.imagenUrl ?? ''),
            modalidad: (articuloData.modalidad as Modality) || 'Venta',
            precioMXN: typeof articuloData.precioMXN === 'number' ? articuloData.precioMXN : null,
            materialTrueque: String(articuloData.materialTrueque ?? ''),
            compradorUid: activeUser.id,
            nombreComprador: activeUser.name,
            oferenteUid,
            nombreOferente: String(articuloData.nombreOferente ?? 'Estudiante ITP'),
            whatsappOferente: resolvedWhatsapp,
            puntoSeguro: payload.safePoint,
            fecha: payload.date,
            horario: payload.time,
            estado: 'Activa',
            sendgridNotified: true,
            creadoEn: nowIso,
            creadoEnMs: Date.now(),
          });

          return { id: newResRef.id, folio };
        });

        setActiveReceiptId(createdReservationId.id);
        setCurrentView('P06');
        window.scrollTo({ top: 0, behavior: 'smooth' });
        pushToast(
          `Reserva confirmada · Folio ${createdReservationId.folio}`,
          `Apartado atómico completado. Punto seguro: ${payload.safePoint}.`,
          'success'
        );
      } catch (err) {
        if (err instanceof Error && err.message === 'CONFLICT_NOT_AVAILABLE') {
          setSelectedItemId(payload.itemId);
          setCurrentView('P07');
          window.scrollTo({ top: 0, behavior: 'smooth' });
          pushToast(
            'Conflicto de concurrencia detectado',
            'Otro estudiante completó el apartado segundos antes. No se generó duplicado.',
            'warning'
          );
          return;
        }

        logFirestoreError(err, OperationType.WRITE, `articulos/${payload.itemId}`);
        pushToast(
          'Error al confirmar reserva',
          'No se pudo completar la transacción en Cloud Firestore.',
          'error'
        );
      }
    },
    [activeUser, items, pushToast]
  );

  const handleVerifyWhatsapp = useCallback(
    async (verifiedPhone: string) => {
      if (!activeUser) return;

      try {
        await updateDoc(doc(db, 'usuarios', activeUser.id), {
          whatsapp: verifiedPhone,
          whatsappVerificado: true,
        });

        // Sincronizar WhatsApp en publicaciones propias del usuario
        const ownItemsSnap = await getDocs(
          query(collection(db, 'articulos'), where('oferenteUid', '==', activeUser.id))
        );
        if (!ownItemsSnap.empty) {
          const batch = writeBatch(db);
          ownItemsSnap.docs.forEach((d) => {
            batch.update(d.ref, { whatsappOferente: verifiedPhone });
          });
          await batch.commit();
        }

        const digits = verifiedPhone.replace(/\D/g, '').slice(-10);
        const formatted = `+52 ${digits.slice(0, 3)} ${digits.slice(3, 6)} ${digits.slice(6, 10)}`;
        pushToast(
          `Número ${formatted} verificado`,
          'Guardado en Firestore y sincronizado para futuras reservas.',
          'success'
        );
      } catch (err) {
        logFirestoreError(err, OperationType.UPDATE, `usuarios/${activeUser.id}`);
        throw new Error('No se pudo guardar la verificación de WhatsApp en Firestore.');
      }
    },
    [activeUser, pushToast]
  );

  const handleSaveProfile = useCallback(
    async (updated: {
      lastNamePaterno: string;
      lastNameMaterno: string;
      firstNames: string;
      name: string;
      career: CareerOption;
      whatsapp: string;
      availability: string;
    }) => {
      if (!activeUser) return;

      try {
        await updateDoc(doc(db, 'usuarios', activeUser.id), {
          apellidoPaterno: updated.lastNamePaterno,
          apellidoMaterno: updated.lastNameMaterno,
          nombres: updated.firstNames,
          nombreCompleto: updated.name,
          carrera: updated.career,
          whatsapp: updated.whatsapp,
          whatsappVerificado: true,
          disponibilidad: updated.availability,
        });

        if (auth.currentUser) {
          await updateProfile(auth.currentUser, { displayName: updated.name }).catch(() => undefined);
        }

        const ownItemsSnap = await getDocs(
          query(collection(db, 'articulos'), where('oferenteUid', '==', activeUser.id))
        );
        if (!ownItemsSnap.empty) {
          const batch = writeBatch(db);
          ownItemsSnap.docs.forEach((d) => {
            batch.update(d.ref, {
              nombreOferente: updated.name,
              carreraOferente: updated.career,
              whatsappOferente: updated.whatsapp,
            });
          });
          await batch.commit();
        }

        pushToast(
          'Perfil estudiantil actualizado',
          'Tus datos institucionales y WhatsApp verificado se guardaron en Firestore.',
          'success'
        );
      } catch (err) {
        logFirestoreError(err, OperationType.UPDATE, `usuarios/${activeUser.id}`);
        pushToast(
          'Error al actualizar perfil',
          'No se pudieron guardar los cambios en Firestore.',
          'error'
        );
      }
    },
    [activeUser, pushToast]
  );

  const handleConfirmDelivery = useCallback(
    async (reservationId: string) => {
      if (!activeUser) return;
      const target = reservations.find((r) => r.id === reservationId);
      if (!target || target.status !== 'Activa') return;

      try {
        const batch = writeBatch(db);
        batch.update(doc(db, 'reservas', reservationId), { estado: 'Entregada' });
        if (target.itemId) {
          batch.update(doc(db, 'articulos', target.itemId), { estado: 'Finalizado' });
        }
        batch.update(doc(db, 'usuarios', activeUser.id), {
          reservasCompletadas: increment(1),
        });
        await batch.commit();

        pushToast(
          'Entrega confirmada con éxito',
          `Folio ${target.folio} completado. +1 a tus Reservas Exitosas Completadas.`,
          'success'
        );
      } catch (err) {
        logFirestoreError(err, OperationType.UPDATE, `reservas/${reservationId}`);
        pushToast(
          'Error al confirmar entrega',
          'No se pudo registrar la entrega en Firestore.',
          'error'
        );
      }
    },
    [activeUser, pushToast, reservations]
  );

  const handleCancelReservation = useCallback(
    async (reservationId: string) => {
      const target = reservations.find((r) => r.id === reservationId);
      if (!target || target.status !== 'Activa') return;

      try {
        const batch = writeBatch(db);
        batch.update(doc(db, 'reservas', reservationId), { estado: 'Cancelada' });
        if (target.itemId) {
          batch.update(doc(db, 'articulos', target.itemId), { estado: 'Disponible' });
        }
        await batch.commit();

        pushToast(
          'Apartado cancelado',
          `"${target.itemTitle}" volvió al estado Disponible en el Catálogo P03.`,
          'info'
        );
      } catch (err) {
        logFirestoreError(err, OperationType.UPDATE, `reservas/${reservationId}`);
        pushToast(
          'Error al cancelar apartado',
          'No se pudo actualizar la reserva en Firestore.',
          'error'
        );
      }
    },
    [pushToast, reservations]
  );

  const handleAdminHideItem = useCallback(
    async (itemId: string) => {
      if (activeUser?.role !== 'admin') return;
      try {
        await updateDoc(doc(db, 'articulos', itemId), { estado: 'Oculto' });
        pushToast(
          'Publicación dada de baja',
          'El insumo fue ocultado y retirado del Catálogo P03.',
          'warning'
        );
      } catch (err) {
        logFirestoreError(err, OperationType.UPDATE, `articulos/${itemId}`);
        pushToast('Error de moderación', 'No se pudo ocultar la publicación.', 'error');
      }
    },
    [activeUser?.role, pushToast]
  );

  const handleAdminApproveItem = useCallback(
    async (itemId: string) => {
      if (activeUser?.role !== 'admin') return;
      try {
        await updateDoc(doc(db, 'articulos', itemId), {
          estado: 'Disponible',
          motivoReporte: deleteField(),
          notasReporte: deleteField(),
          reportadoPor: deleteField(),
        });
        pushToast(
          'Publicación aprobada',
          'El insumo se mantiene visible y Disponible en el Catálogo P03.',
          'success'
        );
      } catch (err) {
        logFirestoreError(err, OperationType.UPDATE, `articulos/${itemId}`);
        pushToast('Error de moderación', 'No se pudo aprobar la publicación.', 'error');
      }
    },
    [activeUser?.role, pushToast]
  );

  const selectedItem = useMemo(
    () => items.find((i) => i.id === selectedItemId) ?? items[0] ?? null,
    [items, selectedItemId]
  );

  const editingItem = useMemo(
    () => (editingItemId ? items.find((i) => i.id === editingItemId) ?? null : null),
    [editingItemId, items]
  );

  const activeReceipt = useMemo(
    () =>
      (activeReceiptId ? reservations.find((r) => r.id === activeReceiptId) : undefined) ??
      reservations[0] ??
      null,
    [activeReceiptId, reservations]
  );

  const myPublishedItems = useMemo(
    () => (activeUser ? items.filter((item) => item.sellerId === activeUser.id) : []),
    [activeUser, items]
  );

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-slate-900">
        <InstitutionalHeader
          currentView={currentView}
          activeUser={activeUser}
          onNavigate={navigateTo}
          onStartCreateItem={() => {
            if (!activeUser) {
              setCurrentView('P01');
              return;
            }
            setEditingItemId(null);
            setCurrentView('P04');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onLogout={handleLogout}
        />

        <main className="flex-1">
          {authLoading ? (
            <div className="max-w-md mx-auto px-4 py-24 text-center">
              <div className="w-10 h-10 mx-auto rounded-full border-4 border-slate-200 border-t-[#1B396A] animate-spin" />
              <p className="mt-4 text-sm font-medium text-slate-600">
                Conectando con sesión institucional TecNM / ITP...
              </p>
            </div>
          ) : (
            <motion.div
              key={currentView}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            >
              {currentView === 'P01' && (
                <P01LoginView
                  onAttemptLogin={handleAttemptLogin}
                  onRegisterAccount={handleRegisterAccount}
                />
              )}

              {currentView === 'P02' && (
                <P02AccessErrorView
                  attemptedEmail={attemptedEmail}
                  onBackToLogin={() => {
                    setCurrentView('P01');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                />
              )}

              {currentView === 'P03' && activeUser && (
                <P03CatalogView
                  items={items}
                  onSelectItem={handleSelectItemForDetail}
                  onStartPublish={() => {
                    setEditingItemId(null);
                    setCurrentView('P04');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  onReportItem={handleReportItem}
                />
              )}

              {currentView === 'P04' && activeUser && (
                <P04PublishEditView
                  key={editingItem?.id ?? 'new-item'}
                  editingItem={editingItem}
                  onSaveItem={handleSaveItem}
                  onWithdrawItem={handleWithdrawItem}
                  onCancel={() => navigateTo('P03')}
                />
              )}

              {currentView === 'P05' && activeUser && (
                selectedItem ? (
                  <P05ItemDetailView
                    item={selectedItem}
                    onBackToCatalog={() => navigateTo('P03')}
                    onConfirmReservation={handleConfirmReservation}
                  />
                ) : (
                  <section className="max-w-2xl mx-auto px-4 py-16 text-center">
                    <div className="bg-white border border-slate-200 rounded-2xl p-8 shadow-sm space-y-4">
                      <p className="text-base font-bold text-slate-900">
                        Este insumo ya no se encuentra disponible en el catálogo.
                      </p>
                      <button
                        type="button"
                        onClick={() => navigateTo('P03')}
                        className="px-5 py-2.5 rounded-xl bg-[#1B396A] text-white text-sm font-semibold cursor-pointer"
                      >
                        Volver al Catálogo (P03)
                      </button>
                    </div>
                  </section>
                )
              )}

              {currentView === 'P06' && activeUser && (
                activeReceipt ? (
                  <P06ReceiptView
                    reservation={activeReceipt}
                    onGoToProfile={() => navigateTo('P08')}
                    onCopySuccess={() =>
                      pushToast(
                        'Mensaje copiado al portapapeles',
                        `Incluye tu folio ${activeReceipt.folio} listo para enviar por WhatsApp.`,
                        'success'
                      )
                    }
                  />
                ) : (
                  <section className="max-w-2xl mx-auto px-4 py-16 text-center">
                    <div className="bg-white border border-slate-200 rounded-2xl p-8 shadow-sm space-y-4">
                      <p className="text-base font-bold text-slate-900">
                        No se encontró un comprobante de reserva activo.
                      </p>
                      <button
                        type="button"
                        onClick={() => navigateTo('P03')}
                        className="px-5 py-2.5 rounded-xl bg-[#1B396A] text-white text-sm font-semibold cursor-pointer"
                      >
                        Ir al Catálogo (P03)
                      </button>
                    </div>
                  </section>
                )
              )}

              {currentView === 'P07' && activeUser && (
                <P07ConflictView
                  itemTitle={conflictItemTitle || selectedItem?.title}
                  onBackToCatalog={() => navigateTo('P03')}
                />
              )}

              {currentView === 'P08' && activeUser && (
                <P08ProfileView
                  profile={activeUser}
                  reservations={reservations}
                  myItems={myPublishedItems}
                  onVerifyWhatsapp={handleVerifyWhatsapp}
                  onSaveProfile={handleSaveProfile}
                  onConfirmDelivery={handleConfirmDelivery}
                  onCancelReservation={handleCancelReservation}
                  onEditItem={(itemId) => {
                    setEditingItemId(itemId);
                    setCurrentView('P04');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  onRetireItem={async (itemId) => {
                    await handleWithdrawItem(itemId);
                    setCurrentView('P08');
                  }}
                  onViewReceipt={(reservationId) => {
                    setActiveReceiptId(reservationId);
                    setCurrentView('P06');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                />
              )}

              {currentView === 'P09' && activeUser?.role === 'admin' && (
                <P09AdminView
                  items={items}
                  onHideItem={handleAdminHideItem}
                  onApproveItem={handleAdminApproveItem}
                />
              )}
            </motion.div>
          )}
        </main>

        <footer className="bg-white border-t border-slate-200 mt-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
            <p className="font-medium text-slate-700">
              ITP Market · Plataforma Institucional de Intercambio Académico
            </p>
            <p>Instituto Tecnológico de Pachuca (TecNM) · Entregas seguras dentro del campus</p>
          </div>
        </footer>

        <ToastContainer toasts={toasts} onDismiss={dismissToast} />
      </div>
    </MotionConfig>
  );
}
