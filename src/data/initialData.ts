import { CareerOption, SafePoint } from '../types';

export const CAREERS: CareerOption[] = [
  'Ing. en TIC',
  'Ing. Sistemas',
  'Arquitectura',
  'Ing. Civil',
  'Ing. Industrial',
  'Ing. Química',
  'Ing. Mecánica',
  'Administración',
];

export const SAFE_POINTS: SafePoint[] = [
  'Biblioteca ITP',
  'Cafetería Central',
  'Explanada Principal',
  'Edificio de Sistemas/TIC',
];

export const SUGGESTED_IMAGES: {
  id: string;
  label: string;
  category: string;
  url: string;
  sizeKB: number;
}[] = [
  {
    id: 'electronica',
    label: 'Electrónica',
    category: 'Electrónica e Instrumentación',
    url: '/src/assets/images/arduino_kit_studio_1795072393698.jpg',
    sizeKB: 158,
  },
  {
    id: 'libros',
    label: 'Libros',
    category: 'Bibliografía Académica',
    url: '/src/assets/images/calculus_textbook_studio_1795072395034.jpg',
    sizeKB: 146,
  },
  {
    id: 'arquitectura',
    label: 'Arquitectura/Dibujo',
    category: 'Dibujo Técnico y Arquitectura',
    url: '/src/assets/images/architecture_drafting_kit_1795072394237.jpg',
    sizeKB: 172,
  },
  {
    id: 'laboratorio',
    label: 'Laboratorio',
    category: 'Equipo de Laboratorio',
    url: '/src/assets/images/chemistry_lab_coat_1795072394906.jpg',
    sizeKB: 139,
  },
];
