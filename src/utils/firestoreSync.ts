import { LifeOSState } from '../types/lifeos';

export const SECTION_KEYS = [
  'profile',
  'habits',
  'tasks',
  'finances',
  'moods',
  'media',
  'goals',
  'events',
  'journal',
  'workouts',
  'meals',
  'home',
  'studies',
  'career',
  'brisa',
] as const;

export type SectionKey = (typeof SECTION_KEYS)[number];

export function stripUndefined<T>(value: T): T {
  if (Array.isArray(value)) {
    return value
      .filter((item) => item !== undefined)
      .map((item) => stripUndefined(item)) as unknown as T;
  }
  if (value !== null && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (v !== undefined) {
        out[k] = stripUndefined(v);
      }
    }
    return out as T;
  }
  return value;
}

export function stableStringify(value: unknown): string {
  const normalize = (v: unknown): unknown => {
    if (Array.isArray(v)) {
      return v.map(normalize);
    }
    if (v !== null && typeof v === 'object') {
      const sorted: Record<string, unknown> = {};
      for (const k of Object.keys(v as Record<string, unknown>).sort()) {
        const entry = (v as Record<string, unknown>)[k];
        if (entry !== undefined) {
          sorted[k] = normalize(entry);
        }
      }
      return sorted;
    }
    return v;
  };
  return JSON.stringify(normalize(value));
}

export function extractSectionPayloads(state: LifeOSState): Record<SectionKey, Record<string, unknown>> {
  return {
    profile: stripUndefined({
      profile: state.profile,
      healthLogs: state.healthLogs ?? [],
    }),
    habits: stripUndefined({ items: state.habits }),
    tasks: stripUndefined({
      items: state.tasks,
      reminders: state.reminders ?? [],
    }),
    finances: stripUndefined({
      expenses: state.expenses,
      fixedBills: state.fixedBills ?? [],
      balances: state.balances ?? [],
      debts: state.debts ?? [],
      installments: state.installments ?? [],
    }),
    moods: stripUndefined({ entries: state.moods }),
    media: stripUndefined({ items: state.media }),
    goals: stripUndefined({ items: state.goals }),
    events: stripUndefined({ items: state.events }),
    journal: stripUndefined({ items: state.journal }),
    workouts: stripUndefined({ items: state.workouts }),
    meals: stripUndefined({ items: state.meals }),
    home: stripUndefined({
      homeItems: state.homeItems,
      shoppingItems: state.shoppingItems ?? [],
    }),
    studies: stripUndefined({
      studies: state.studies,
      studySessions: state.studySessions ?? [],
    }),
    career: stripUndefined({ items: state.career }),
    brisa: stripUndefined({
      sessions: state.brisaSessions ?? [],
      purchases: state.brisaPurchases ?? [],
    }),
  };
}

export function applySectionPayload(
  prev: LifeOSState,
  key: SectionKey,
  payload: Record<string, unknown>
): LifeOSState {
  switch (key) {
    case 'profile':
      return {
        ...prev,
        ...(payload.profile && typeof payload.profile === 'object'
          ? { profile: { ...prev.profile, ...(payload.profile as LifeOSState['profile']) } }
          : {}),
        ...(Array.isArray(payload.healthLogs)
          ? { healthLogs: payload.healthLogs as LifeOSState['healthLogs'] }
          : {}),
      };
    case 'habits':
      return Array.isArray(payload.items) ? { ...prev, habits: payload.items as LifeOSState['habits'] } : prev;
    case 'tasks':
      return {
        ...prev,
        ...(Array.isArray(payload.items) ? { tasks: payload.items as LifeOSState['tasks'] } : {}),
        ...(Array.isArray(payload.reminders)
          ? { reminders: payload.reminders as LifeOSState['reminders'] }
          : {}),
      };
    case 'finances':
      return {
        ...prev,
        expenses: Array.isArray(payload.expenses) ? (payload.expenses as LifeOSState['expenses']) : prev.expenses,
        fixedBills: Array.isArray(payload.fixedBills)
          ? (payload.fixedBills as LifeOSState['fixedBills'])
          : prev.fixedBills,
        balances: Array.isArray(payload.balances) ? (payload.balances as LifeOSState['balances']) : prev.balances,
        debts: Array.isArray(payload.debts) ? (payload.debts as LifeOSState['debts']) : prev.debts,
        installments: Array.isArray(payload.installments)
          ? (payload.installments as LifeOSState['installments'])
          : prev.installments,
      };
    case 'moods':
      return payload.entries && typeof payload.entries === 'object'
        ? { ...prev, moods: payload.entries as LifeOSState['moods'] }
        : prev;
    case 'media':
      return Array.isArray(payload.items) ? { ...prev, media: payload.items as LifeOSState['media'] } : prev;
    case 'goals':
      return Array.isArray(payload.items) ? { ...prev, goals: payload.items as LifeOSState['goals'] } : prev;
    case 'events':
      return Array.isArray(payload.items) ? { ...prev, events: payload.items as LifeOSState['events'] } : prev;
    case 'journal':
      return Array.isArray(payload.items)
        ? { ...prev, journal: payload.items as LifeOSState['journal'] }
        : prev;
    case 'workouts':
      return Array.isArray(payload.items)
        ? { ...prev, workouts: payload.items as LifeOSState['workouts'] }
        : prev;
    case 'meals':
      return Array.isArray(payload.items) ? { ...prev, meals: payload.items as LifeOSState['meals'] } : prev;
    case 'home':
      return {
        ...prev,
        homeItems: Array.isArray(payload.homeItems)
          ? (payload.homeItems as LifeOSState['homeItems'])
          : prev.homeItems,
        shoppingItems: Array.isArray(payload.shoppingItems)
          ? (payload.shoppingItems as LifeOSState['shoppingItems'])
          : prev.shoppingItems,
      };
    case 'studies':
      return {
        ...prev,
        studies: Array.isArray(payload.studies) ? (payload.studies as LifeOSState['studies']) : prev.studies,
        studySessions: Array.isArray(payload.studySessions)
          ? (payload.studySessions as LifeOSState['studySessions'])
          : prev.studySessions,
      };
    case 'career':
      return Array.isArray(payload.items) ? { ...prev, career: payload.items as LifeOSState['career'] } : prev;
    case 'brisa':
      return {
        ...prev,
        ...(Array.isArray(payload.sessions)
          ? { brisaSessions: payload.sessions as LifeOSState['brisaSessions'] }
          : {}),
        ...(Array.isArray(payload.purchases)
          ? { brisaPurchases: payload.purchases as LifeOSState['brisaPurchases'] }
          : {}),
      };
    default:
      return prev;
  }
}
