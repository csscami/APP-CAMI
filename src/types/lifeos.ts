export type NavTab =
  | 'Início'
  | 'Agenda'
  | 'Metas'
  | 'Tarefas'
  | 'Saúde'
  | 'Fitness'
  | 'Nutrição'
  | 'Finanças'
  | 'Casa'
  | 'Diário'
  | 'Brisa'
  | 'Estudos'
  | 'Carreira'
  | 'Entretenimento'
  | 'Tarot'
  | 'Sudoku'
  | 'Recreio'
  | 'Ajustes';

export const NAV_TABS: NavTab[] = [
  'Início',
  'Agenda',
  'Metas',
  'Tarefas',
  'Saúde',
  'Fitness',
  'Nutrição',
  'Finanças',
  'Casa',
  'Diário',
  'Brisa',
  'Estudos',
  'Carreira',
  'Entretenimento',
  'Tarot',
  'Sudoku',
  'Recreio',
  'Ajustes',
];

export type TaskPriority = 'Alta' | 'Média' | 'Baixa';
export type TaskDeadline = 'Hoje' | 'Atrasada' | 'Amanhã' | 'Esta semana';

export interface TaskItem {
  id: string;
  title: string;
  completed: boolean;
  priority: TaskPriority;
  deadline: TaskDeadline;
  category: string;
  createdAt: string;
}

export interface ReminderItem {
  id: string;
  text: string;
  done: boolean;
  pinned?: boolean;
  createdAt: string; // YYYY-MM-DD
}

export type HabitIconKey =
  | 'water'
  | 'book'
  | 'study'
  | 'fitness'
  | 'meditate'
  | 'nutrition'
  | 'sleep'
  | 'heart'
  | 'sun'
  | 'coffee';

export interface HabitItem {
  id: string;
  label: string;
  icon: HabitIconKey;
  targetDaysPerWeek: number;
  completedDates: string[]; // YYYY-MM-DD
  color: string;
}

export type MoodKey = 'radiante' | 'bem' | 'neutro' | 'cansado' | 'estressado';

export interface MoodEntry {
  date: string; // YYYY-MM-DD
  mood: MoodKey;
  note?: string;
}

export type ExpenseCategory = 'Contas Fixas' | 'Mercado' | 'Saúde' | 'Outros';

export interface ExpenseItem {
  id: string;
  description: string;
  amount: number;
  category: ExpenseCategory;
  date: string; // YYYY-MM-DD
}

export interface FixedBillItem {
  id: string;
  title: string;
  amount: number;
  dueDay: number; // 1..31
  paid: boolean;
}

export interface BalanceAccountItem {
  id: string;
  name: string;
  amount: number;
}

export interface DebtItem {
  id: string;
  what: string;
  who: string;
  amount: number;
  dueDate?: string;
  paid: boolean;
}

export interface InstallmentItem {
  id: string;
  title: string;
  where?: string;
  installmentAmount: number;
  paidInstallments: number;
  totalInstallments: number;
  dueDay?: number;
}

export type MediaType = 'Livro' | 'Série' | 'Filme';

export type MediaStatus = 'Não iniciado' | 'Em andamento' | 'Finalizado';

export interface MediaComment {
  id: string;
  text: string;
  date: string; // YYYY-MM-DD
  progressRef?: number;
}

export interface MediaItem {
  id: string;
  type: MediaType;
  title: string;
  creator: string;
  coverUrl: string;
  currentProgress: number;
  totalProgress: number;
  unitLabel: string; // 'págs' | 'eps' | 'min'
  status: MediaStatus | 'Concluído' | 'Na fila';
  rating?: number; // 1..5
  comments?: MediaComment[];
  wishlistNote?: string;
}

export interface GoalItem {
  id: string;
  title: string;
  category: string;
  progress: number; // 0 to 100
  nextAction: string;
  nextActionDone?: boolean;
  targetDate: string;
  milestones: { id: string; label: string; done: boolean }[];
}

export interface ScheduleEvent {
  id: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  title: string;
  category: 'Trabalho' | 'Pessoal' | 'Saúde' | 'Estudos';
  durationMinutes: number;
  completed?: boolean;
}

export interface JournalEntry {
  id: string;
  date: string;
  title: string;
  content: string;
  mood: MoodKey;
}

export type WorkoutFocus = 'Superior' | 'Inferior' | 'Full Body' | 'Cardio' | 'Mobilidade';

export interface WorkoutItem {
  id: string;
  date: string;
  name: string;
  type: 'Força' | 'Cardio' | 'Mobilidade' | 'Corrida';
  focus?: WorkoutFocus;
  durationMin: number;
  calories: number;
  notes?: string;
  completed: boolean;
}

export interface MealItem {
  id: string;
  date: string;
  period: 'Café da manhã' | 'Almoço' | 'Lanche' | 'Jantar';
  description: string;
  calories: number;
  proteinGrams: number;
  completed?: boolean;
}

export type ShoppingCategory = 'Mercado' | 'Hortifrúti' | 'Limpeza' | 'Higiene' | 'Casa' | 'Outros';

export interface ShoppingItem {
  id: string;
  name: string;
  quantity?: string;
  category: ShoppingCategory;
  bought: boolean;
}

export interface HomeTaskItem {
  id: string;
  title: string;
  area: 'Cozinha' | 'Sala' | 'Quarto' | 'Compras' | 'Manutenção';
  done: boolean;
  recurring?: string;
}

export interface StudyItem {
  id: string;
  subject: string;
  topic: string;
  hoursLogged: number;
  targetHours: number;
  status: 'Ativo' | 'Revisão' | 'Concluído';
  notes: string;
}

export interface StudySession {
  id: string;
  date: string; // YYYY-MM-DD
  studyId?: string;
  subject: string;
  topic: string;
  durationMinutes: number;
  plannedTime?: string; // HH:MM
  completed: boolean;
}

export interface CareerItem {
  id: string;
  title: string;
  type: 'Projeto' | 'Habilidade' | 'Networking';
  status: 'Em foco' | 'Planejado' | 'Concluído';
  notes: string;
  dueDate: string;
}

export interface HealthLog {
  date: string; // YYYY-MM-DD
  steps: number;
  sleepHours: number;
  waterGlasses: number;
  energyLevel?: 1 | 2 | 3 | 4 | 5;
  note?: string;
}

export interface UserProfile {
  name: string;
  panelName?: string;
  stepsToday: number;
  stepsGoal: number;
  sleepHours: number;
  sleepGoal: number;
  waterGlasses: number;
  waterGoal: number;
  caloriesGoal: number;
  monthlyBudget: number;
}

export type BrisaSessionType = 'Baseado' | 'Bong' | 'Pipe' | 'Vaporizador' | 'Comestível';

export interface BrisaSessionItem {
  id: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  type: BrisaSessionType;
  grams: number;
  material: string;
  effects: string[];
  favorite?: boolean;
  notes?: string;
}

export interface BrisaPurchaseItem {
  id: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  title?: string;
  material: string;
  grams: number;
  price: number;
  favorite?: boolean;
  notes?: string;
}

export interface LifeOSState {
  profile: UserProfile;
  healthLogs?: HealthLog[];
  habits: HabitItem[];
  tasks: TaskItem[];
  reminders?: ReminderItem[];
  expenses: ExpenseItem[];
  fixedBills?: FixedBillItem[];
  balances?: BalanceAccountItem[];
  debts?: DebtItem[];
  installments?: InstallmentItem[];
  moods: Record<string, MoodEntry>;
  media: MediaItem[];
  goals: GoalItem[];
  events: ScheduleEvent[];
  journal: JournalEntry[];
  workouts: WorkoutItem[];
  meals: MealItem[];
  homeItems: HomeTaskItem[];
  shoppingItems?: ShoppingItem[];
  studies: StudyItem[];
  studySessions?: StudySession[];
  career: CareerItem[];
  brisaSessions?: BrisaSessionItem[];
  brisaPurchases?: BrisaPurchaseItem[];
}
