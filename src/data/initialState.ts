import { LifeOSState } from '../types/lifeos';

export function formatDateISO(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addDaysISO(baseDate: Date, offsetDays: number): string {
  const d = new Date(baseDate);
  d.setDate(d.getDate() + offsetDays);
  return formatDateISO(d);
}

export function createInitialState(): LifeOSState {
  return {
    profile: {
      name: 'Camille',
      panelName: 'Cami',
      stepsToday: 0,
      stepsGoal: 8000,
      sleepHours: 0,
      sleepGoal: 8,
      waterGlasses: 0,
      waterGoal: 8,
      caloriesGoal: 2000,
      monthlyBudget: 0,
    },
    healthLogs: [],
    habits: [],
    tasks: [],
    expenses: [],
    fixedBills: [],
    balances: [],
    debts: [],
    installments: [],
    moods: {},
    media: [],
    goals: [],
    events: [],
    journal: [],
    workouts: [],
    meals: [],
    homeItems: [],
    shoppingItems: [],
    studies: [],
    studySessions: [],
    career: [],
    reminders: [],
    brisaSessions: [],
    brisaPurchases: [],
  };
}
