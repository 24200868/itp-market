export type ViewId =
  | 'P01'
  | 'P02'
  | 'P03'
  | 'P04'
  | 'P05'
  | 'P06'
  | 'P07'
  | 'P08'
  | 'P09';

export type CareerOption =
  | 'Ing. en TIC'
  | 'Ing. Sistemas'
  | 'Arquitectura'
  | 'Ing. Civil'
  | 'Ing. Industrial'
  | 'Ing. Química'
  | 'Ing. Mecánica'
  | 'Administración';

export type Modality = 'Venta' | 'Trueque';

export type ItemStatus =
  | 'Disponible'
  | 'Reservado'
  | 'En revisión'
  | 'Oculto'
  | 'Finalizado';

export type SafePoint =
  | 'Biblioteca ITP'
  | 'Cafetería Central'
  | 'Explanada Principal'
  | 'Edificio de Sistemas/TIC';

export type ReservationStatus = 'Activa' | 'Entregada' | 'Cancelada';

export type UserRole = 'estudiante' | 'admin';

export interface StudentProfile {
  id: string;
  lastNamePaterno: string;
  lastNameMaterno: string;
  firstNames: string;
  name: string;
  email: string;
  career: CareerOption;
  whatsapp: string;
  whatsappVerified: boolean;
  verifiedWhatsapp: string;
  availability: string;
  completedReservations: number;
  role: UserRole;
}

export function formatFullName(
  lastNamePaterno: string,
  lastNameMaterno: string,
  firstNames: string
): string {
  return [lastNamePaterno.trim(), lastNameMaterno.trim(), firstNames.trim()]
    .filter(Boolean)
    .join(' ');
}

export interface AcademicItem {
  id: string;
  title: string;
  description: string;
  specs: { label: string; value: string }[];
  career: CareerOption;
  modality: Modality;
  priceMXN: number | null;
  swapProposal: string;
  status: ItemStatus;
  sellerId: string;
  sellerName: string;
  sellerCareer: CareerOption;
  sellerEmail: string;
  sellerWhatsapp: string;
  sellerCompletedReservations: number;
  imageUrl: string;
  imageSizeKB: number;
  condition: string;
  campusLocationHint: string;
  reportReason?: string;
  reportNotes?: string;
  reportedBy?: string;
  createdAt: string;
  createdAtMs?: number;
}

export interface Reservation {
  id: string;
  folio: string;
  itemId: string;
  itemTitle: string;
  itemImage: string;
  itemModality: Modality;
  itemPriceMXN: number | null;
  itemSwapProposal: string;
  buyerId: string;
  buyerName: string;
  sellerId?: string;
  sellerName: string;
  sellerWhatsapp: string;
  safePoint: SafePoint;
  date: string;
  time: string;
  status: ReservationStatus;
  sendgridNotified: boolean;
  createdAt: string;
}

export interface ToastItem {
  id: string;
  title: string;
  description?: string;
  variant: 'success' | 'warning' | 'error' | 'info';
}
