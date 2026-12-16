import React from 'react';
import {
  Apple,
  BookOpen,
  Coffee,
  Droplets,
  Dumbbell,
  GraduationCap,
  Heart,
  Moon,
  Sparkles,
  Sun,
} from 'lucide-react';
import { HabitIconKey } from '../types/lifeos';

export const HABIT_ICONS: Record<HabitIconKey, React.ComponentType<{ className?: string }>> = {
  water: Droplets,
  book: BookOpen,
  study: GraduationCap,
  fitness: Dumbbell,
  meditate: Sparkles,
  nutrition: Apple,
  sleep: Moon,
  heart: Heart,
  sun: Sun,
  coffee: Coffee,
};

export const HABIT_ICON_OPTIONS: { key: HabitIconKey; label: string }[] = [
  { key: 'water', label: 'Água' },
  { key: 'book', label: 'Leitura' },
  { key: 'study', label: 'Estudos' },
  { key: 'fitness', label: 'Exercício' },
  { key: 'meditate', label: 'Meditação' },
  { key: 'nutrition', label: 'Alimentação' },
  { key: 'sleep', label: 'Descanso' },
  { key: 'heart', label: 'Autocuidado' },
  { key: 'sun', label: 'Sol / Ar livre' },
  { key: 'coffee', label: 'Rotina manhã' },
];

export const HABIT_COLOR_OPTIONS: { hex: string; name: string }[] = [
  { hex: '#EC4899', name: 'Rosa vibrante' },
  { hex: '#DB2777', name: 'Pink intenso' },
  { hex: '#F43F5E', name: 'Framboesa' },
  { hex: '#A855F7', name: 'Lavanda' },
  { hex: '#9333EA', name: 'Roxo' },
  { hex: '#10B981', name: 'Esmeralda' },
  { hex: '#F59E0B', name: 'Âmbar' },
  { hex: '#0EA5E9', name: 'Azul céu' },
];
