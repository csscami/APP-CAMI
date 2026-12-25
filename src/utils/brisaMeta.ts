import { BrisaSessionItem, BrisaSessionType } from '../types/lifeos';
import { addDaysISO, formatDateISO } from '../data/initialState';

export const BRISA_SESSION_TYPES: BrisaSessionType[] = [
  'Baseado',
  'Bong',
  'Pipe',
  'Vaporizador',
  'Comestível',
];

export const BRISA_MATERIALS: string[] = [
  'Prensado',
  'Flor',
  'Colômbia',
  'Skunk',
  'Haxixe',
  'Outro',
];

export const BRISA_EFFECTS: string[] = [
  'Relaxado',
  'Feliz',
  'Focado',
  'Risada',
  'Sono',
  'Criativo',
  'Fome',
  'Calmo',
  'Ansioso',
  'Pesado',
];

export const BRISA_GRAM_PRESETS = [0.3, 0.5, 1, 1.3, 1.6, 2];

export const BRISA_WEEKDAY_INITIALS = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'] as const;
export const BRISA_WEEKDAY_NAMES_PT = [
  'domingo',
  'segunda',
  'terça',
  'quarta',
  'quinta',
  'sexta',
  'sábado',
] as const;

export function formatGramsPT(grams: number): string {
  const safe = Number.isFinite(grams) ? Math.max(0, grams) : 0;
  const formatted = Number.isInteger(safe)
    ? String(safe)
    : safe.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 2 });
  return `${formatted} g`;
}

export function getCurrentTimeHHMM(date: Date = new Date()): string {
  const h = String(date.getHours()).padStart(2, '0');
  const m = String(date.getMinutes()).padStart(2, '0');
  return `${h}:${m}`;
}

export function formatBrisaGroupDate(isoDate: string, todayISO: string): string {
  if (isoDate === todayISO) return 'Hoje';
  const todayDate = new Date(`${todayISO}T12:00:00`);
  const yesterdayISO = addDaysISO(todayDate, -1);
  if (isoDate === yesterdayISO) return 'Ontem';
  const [y, m, d] = isoDate.split('-').map(Number);
  if (!y || !m || !d) return isoDate;
  const dt = new Date(y, m - 1, d);
  const label = dt.toLocaleDateString('pt-BR', {
    day: 'numeric',
    month: 'short',
    year: y !== todayDate.getFullYear() ? 'numeric' : undefined,
  });
  return label.charAt(0).toUpperCase() + label.slice(1);
}

export interface BrisaPatterns {
  weekdayCounts: number[];
  hourCounts: number[];
  maxWeekdayCount: number;
  maxHourCount: number;
  mostActiveWeekdayLabel: string | null;
  peakHour: number | null;
}

export function computeBrisaPatterns(sessions: BrisaSessionItem[]): BrisaPatterns {
  const weekdayCounts = [0, 0, 0, 0, 0, 0, 0];
  const hourCounts = Array.from({ length: 24 }, () => 0);

  for (const s of sessions) {
    if (s.date) {
      const [y, m, d] = s.date.split('-').map(Number);
      if (y && m && d) {
        const dt = new Date(y, m - 1, d);
        const wd = dt.getDay();
        if (wd >= 0 && wd <= 6) weekdayCounts[wd] += 1;
      }
    }
    if (s.time) {
      const hourPart = parseInt(s.time.split(':')[0] ?? '', 10);
      if (!Number.isNaN(hourPart) && hourPart >= 0 && hourPart <= 23) {
        hourCounts[hourPart] += 1;
      }
    }
  }

  const maxWeekdayCount = Math.max(0, ...weekdayCounts);
  const maxHourCount = Math.max(0, ...hourCounts);

  const mostActiveIdx =
    maxWeekdayCount > 0 ? weekdayCounts.findIndex((c) => c === maxWeekdayCount) : -1;
  const peakHour = maxHourCount > 0 ? hourCounts.findIndex((c) => c === maxHourCount) : null;

  return {
    weekdayCounts,
    hourCounts,
    maxWeekdayCount,
    maxHourCount,
    mostActiveWeekdayLabel: mostActiveIdx >= 0 ? BRISA_WEEKDAY_NAMES_PT[mostActiveIdx] : null,
    peakHour,
  };
}

export function getHourCellColor(count: number, maxCount: number): string {
  if (count <= 0 || maxCount <= 0) return '#E8ECE6';
  const ratio = count / maxCount;
  if (ratio >= 0.85) return '#163A22';
  if (ratio >= 0.6) return '#2F5E3B';
  if (ratio >= 0.35) return '#5D8566';
  return '#99B39D';
}

export function getTodayISO(): string {
  return formatDateISO(new Date());
}
