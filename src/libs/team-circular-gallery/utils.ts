import type { GalleryItem } from './types';

export const fallbackItems: GalleryItem[] = [
  {
    id: '01',
    image: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=900&q=80',
    name: 'AYA MORI',
    role: 'Creative Systems Director',
  },
  {
    id: '02',
    image: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=900&q=80',
    name: 'NOAH REID',
    role: 'Spatial Interface Lead',
  },
  {
    id: '03',
    image: 'https://images.unsplash.com/photo-1488426862026-3ee34a7d66df?auto=format&fit=crop&w=900&q=80',
    name: 'LINA PARK',
    role: 'Motion Narrative Architect',
  },
  {
    id: '04',
    image: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=900&q=80',
    name: 'MATEO SILVA',
    role: 'Experience Prototype Engineer',
  },
  {
    id: '05',
    image: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=900&q=80',
    name: 'RINA KO',
    role: 'Visual Language Designer',
  },
  {
    id: '06',
    image: 'https://images.unsplash.com/photo-1504593811423-6dd665756598?auto=format&fit=crop&w=900&q=80',
    name: 'ELIAS WEST',
    role: 'Immersive Frontend Builder',
  },
];

export const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(value, max));

export const lerp = (start: number, end: number, amount: number) => start + (end - start) * amount;

export const normalizePath = (path?: string) =>
  path || 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=900&q=80';
