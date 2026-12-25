import { ExpenseCategory, MoodKey } from '../types/lifeos';

export function formatBRL(value: number): string {
  return value.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function parseCurrencyInput(raw: string): number | null {
  const cleaned = raw.replace(/[^\d.,]/g, '').trim();
  if (!cleaned) return null;

  let normalized = cleaned;
  if (cleaned.includes(',') && cleaned.includes('.')) {
    // Ex: 4.500,50 -> 4500.50
    normalized = cleaned.replace(/\./g, '').replace(',', '.');
  } else if (cleaned.includes(',')) {
    // Ex: 4500,50 -> 4500.50
    normalized = cleaned.replace(',', '.');
  } else if (/^\d{1,3}(\.\d{3})+$/.test(cleaned)) {
    // Ex: 5.000 -> 5000
    normalized = cleaned.replace(/\./g, '');
  }

  const val = Number(normalized);
  if (!Number.isFinite(val) || val <= 0) return null;
  return Math.round(val * 100) / 100;
}

export function formatShortDatePT(isoDate: string): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  if (!y || !m || !d) return isoDate;
  const date = new Date(y, m - 1, d);
  return date.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' });
}

export function getGreetingPT(date: Date = new Date()): string {
  const hour = date.getHours();
  if (hour >= 5 && hour < 12) return 'Bom dia';
  if (hour >= 12 && hour < 18) return 'Boa tarde';
  return 'Boa noite';
}

export function getFullDatePT(date: Date = new Date()): string {
  const formatted = date.toLocaleDateString('pt-BR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });
  return formatted.charAt(0).toUpperCase() + formatted.slice(1);
}

export const MOOD_OPTIONS: {
  key: MoodKey;
  emoji: string;
  label: string;
  accent: string;
}[] = [
  { key: 'radiante', emoji: '😄', label: 'Radiante', accent: '#10B981' },
  { key: 'bem', emoji: '🙂', label: 'Bem', accent: '#38BDF8' },
  { key: 'neutro', emoji: '😐', label: 'Neutro', accent: '#A3A3A3' },
  { key: 'cansado', emoji: '😔', label: 'Cansado', accent: '#F59E0B' },
  { key: 'estressado', emoji: '😤', label: 'Estressado', accent: '#F43F5E' },
];

export const EXPENSE_CATEGORY_META: Record<
  ExpenseCategory,
  { color: string; bgClass: string; textClass: string }
> = {
  'Contas Fixas': {
    color: '#881337',
    bgClass: 'bg-rose-900',
    textClass: 'text-rose-900',
  },
  Mercado: {
    color: '#DB2777',
    bgClass: 'bg-pink-600',
    textClass: 'text-pink-700',
  },
  Saúde: {
    color: '#F59E0B',
    bgClass: 'bg-amber-500',
    textClass: 'text-amber-700',
  },
  Outros: {
    color: '#9333EA',
    bgClass: 'bg-purple-600',
    textClass: 'text-purple-700',
  },
};
