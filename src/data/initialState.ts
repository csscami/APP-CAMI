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
  const now = new Date();
  const todayISO = formatDateISO(now);
  const yesterdayISO = addDaysISO(now, -1);
  const twoDaysAgoISO = addDaysISO(now, -2);
  const threeDaysAgoISO = addDaysISO(now, -3);
  const tomorrowISO = addDaysISO(now, 1);
  const plus2ISO = addDaysISO(now, 2);
  const plus3ISO = addDaysISO(now, 3);

  // Build sample moods for earlier days of the current month
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth();
  const todayDay = now.getDate();

  const sampleMoods: LifeOSState['moods'] = {};
  const moodSequence = ['bem', 'radiante', 'bem', 'neutro', 'radiante', 'cansado', 'bem', 'radiante'] as const;
  for (let day = 1; day < todayDay; day++) {
    const dStr = formatDateISO(new Date(currentYear, currentMonth, day));
    if (day % 2 === 1 || day > todayDay - 5) {
      sampleMoods[dStr] = {
        date: dStr,
        mood: moodSequence[day % moodSequence.length],
      };
    }
  }
  sampleMoods[todayISO] = { date: todayISO, mood: 'radiante' };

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
      caloriesGoal: 2100,
      monthlyBudget: 4500,
    },
    healthLogs: [
      { date: addDaysISO(now, -6), steps: 7100, sleepHours: 7.0, waterGlasses: 7, energyLevel: 4 },
      { date: addDaysISO(now, -5), steps: 8650, sleepHours: 8.0, waterGlasses: 8, energyLevel: 5 },
      { date: addDaysISO(now, -4), steps: 5400, sleepHours: 6.5, waterGlasses: 6, energyLevel: 3 },
      { date: threeDaysAgoISO, steps: 9120, sleepHours: 7.5, waterGlasses: 8, energyLevel: 5 },
      { date: twoDaysAgoISO, steps: 7850, sleepHours: 8.0, waterGlasses: 7, energyLevel: 4 },
      { date: yesterdayISO, steps: 8240, sleepHours: 7.0, waterGlasses: 8, energyLevel: 4 },
    ],
    habits: [
      {
        id: 'hab-water',
        label: 'Beber água',
        icon: 'water',
        targetDaysPerWeek: 7,
        completedDates: [yesterdayISO, twoDaysAgoISO, threeDaysAgoISO],
        color: '#EC4899',
      },
      {
        id: 'hab-read',
        label: 'Ler 20 min',
        icon: 'book',
        targetDaysPerWeek: 6,
        completedDates: [yesterdayISO, threeDaysAgoISO],
        color: '#A855F7',
      },
      {
        id: 'hab-study',
        label: 'Estudar',
        icon: 'study',
        targetDaysPerWeek: 5,
        completedDates: [yesterdayISO, twoDaysAgoISO],
        color: '#DB2777',
      },
      {
        id: 'hab-fit',
        label: 'Exercitar',
        icon: 'fitness',
        targetDaysPerWeek: 4,
        completedDates: [twoDaysAgoISO],
        color: '#10B981',
      },
      {
        id: 'hab-meditate',
        label: 'Meditar',
        icon: 'meditate',
        targetDaysPerWeek: 7,
        completedDates: [yesterdayISO, twoDaysAgoISO, threeDaysAgoISO],
        color: '#F59E0B',
      },
      {
        id: 'hab-food',
        label: 'Alimentação',
        icon: 'nutrition',
        targetDaysPerWeek: 6,
        completedDates: [yesterdayISO, threeDaysAgoISO],
        color: '#F43F5E',
      },
      {
        id: 'hab-sleep',
        label: 'Dormir cedo',
        icon: 'sleep',
        targetDaysPerWeek: 5,
        completedDates: [twoDaysAgoISO],
        color: '#9333EA',
      },
    ],
    tasks: [
      {
        id: 'task-1',
        title: 'Revisar apresentação de resultados do Q4',
        completed: false,
        priority: 'Alta',
        deadline: 'Hoje',
        category: 'Carreira',
        createdAt: todayISO,
      },
      {
        id: 'task-2',
        title: 'Enviar comprovantes do plano de saúde',
        completed: false,
        priority: 'Alta',
        deadline: 'Atrasada',
        category: 'Finanças',
        createdAt: yesterdayISO,
      },
      {
        id: 'task-3',
        title: 'Comprar café em grãos e frutas da semana',
        completed: false,
        priority: 'Média',
        deadline: 'Hoje',
        category: 'Casa',
        createdAt: todayISO,
      },
      {
        id: 'task-4',
        title: 'Praticar 30 min de módulos de TypeScript',
        completed: false,
        priority: 'Média',
        deadline: 'Amanhã',
        category: 'Estudos',
        createdAt: todayISO,
      },
      {
        id: 'task-5',
        title: 'Organizar livros da estante do escritório',
        completed: false,
        priority: 'Baixa',
        deadline: 'Esta semana',
        category: 'Casa',
        createdAt: twoDaysAgoISO,
      },
      {
        id: 'task-6',
        title: 'Confirmar consulta odontológica de rotina',
        completed: true,
        priority: 'Média',
        deadline: 'Hoje',
        category: 'Saúde',
        createdAt: yesterdayISO,
      },
    ],
    expenses: [
      {
        id: 'exp-1',
        description: 'Aluguel e condomínio',
        amount: 1650,
        category: 'Contas Fixas',
        date: formatDateISO(new Date(currentYear, currentMonth, 5)),
      },
      {
        id: 'exp-2',
        description: 'Internet fibra e energia elétrica',
        amount: 290,
        category: 'Contas Fixas',
        date: formatDateISO(new Date(currentYear, currentMonth, 8)),
      },
      {
        id: 'exp-3',
        description: 'Supermercado semanal e feira',
        amount: 485,
        category: 'Mercado',
        date: yesterdayISO,
      },
      {
        id: 'exp-4',
        description: 'Farmácia e suplementos',
        amount: 215,
        category: 'Saúde',
        date: twoDaysAgoISO,
      },
      {
        id: 'exp-5',
        description: 'Café especial e livraria',
        amount: 148,
        category: 'Outros',
        date: todayISO,
      },
    ],
    fixedBills: [
      {
        id: 'fb-1',
        title: 'Aluguel e condomínio',
        amount: 1650,
        dueDay: 5,
        paid: true,
      },
      {
        id: 'fb-2',
        title: 'Internet fibra e energia',
        amount: 290,
        dueDay: 10,
        paid: true,
      },
      {
        id: 'fb-3',
        title: 'Academia e streaming',
        amount: 160,
        dueDay: 20,
        paid: false,
      },
    ],
    balances: [
      {
        id: 'bal-1',
        name: 'Conta corrente',
        amount: 2450,
      },
      {
        id: 'bal-2',
        name: 'Reserva / Caixinha',
        amount: 5200,
      },
    ],
    debts: [
      {
        id: 'dbt-1',
        what: 'Fatura do cartão de crédito',
        who: 'Banco Digital',
        amount: 840,
        dueDate: formatDateISO(new Date(currentYear, currentMonth, 22)),
        paid: false,
      },
      {
        id: 'dbt-2',
        what: 'Jantar dividido fim de semana',
        who: 'Ana',
        amount: 95,
        paid: false,
      },
    ],
    installments: [],
    moods: sampleMoods,
    media: [
      {
        id: 'med-book',
        type: 'Livro',
        title: 'Ritmos da Arquitetura Cotidiana',
        creator: 'Sarah J. Elias',
        coverUrl: '/src/assets/images/cover_book_habitos_1797451632353.jpg',
        currentProgress: 186,
        totalProgress: 310,
        unitLabel: 'págs',
        status: 'Em andamento',
      },
      {
        id: 'med-series',
        type: 'Série',
        title: 'Ruptura (Temporada 2)',
        creator: 'Dan Erickson',
        coverUrl: '/src/assets/images/cover_series_ruptura_1797451633545.jpg',
        currentProgress: 6,
        totalProgress: 10,
        unitLabel: 'eps',
        status: 'Em andamento',
      },
      {
        id: 'med-film',
        type: 'Filme',
        title: 'Vidas Passadas',
        creator: 'Celine Song',
        coverUrl: '/src/assets/images/cover_filme_horizonte_1797451634680.jpg',
        currentProgress: 74,
        totalProgress: 106,
        unitLabel: 'min',
        status: 'Em andamento',
      },
    ],
    goals: [
      {
        id: 'goal-1',
        title: 'Consolidar reserva de emergência',
        category: 'Finanças',
        progress: 72,
        nextAction: 'Transferir R$ 600 para Tesouro Selic sexta-feira',
        targetDate: '31 Dez',
        milestones: [
          { id: 'm1', label: 'Mapear gastos fixos mensais', done: true },
          { id: 'm2', label: 'Atingir 4 meses de custo de vida', done: true },
          { id: 'm3', label: 'Aporte final de dezembro', done: false },
        ],
      },
      {
        id: 'goal-2',
        title: 'Concluir certificação em Arquitetura Web',
        category: 'Estudos',
        progress: 55,
        nextAction: 'Finalizar módulo 6 e publicar estudo de caso',
        targetDate: '28 Dez',
        milestones: [
          { id: 'm4', label: 'Módulos 1 a 4 concluídos', done: true },
          { id: 'm5', label: 'Projeto prático de acessibilidade', done: false },
        ],
      },
      {
        id: 'goal-3',
        title: 'Correr 5 km abaixo de 27 minutos',
        category: 'Saúde',
        progress: 80,
        nextAction: 'Treino intervalado de 30 min quinta-feira às 07h',
        targetDate: '30 Dez',
        milestones: [
          { id: 'm6', label: 'Completar 5 km contínuos', done: true },
          { id: 'm7', label: 'Baixar pace para 5:24/km', done: false },
        ],
      },
    ],
    events: [
      {
        id: 'evt-1',
        date: todayISO,
        time: '09:30',
        title: 'Alinhamento semanal de produto',
        category: 'Trabalho',
        durationMinutes: 45,
        completed: true,
      },
      {
        id: 'evt-2',
        date: todayISO,
        time: '15:00',
        title: 'Revisão de design e métricas',
        category: 'Trabalho',
        durationMinutes: 60,
        completed: false,
      },
      {
        id: 'evt-3',
        date: todayISO,
        time: '18:30',
        title: 'Treino funcional no parque',
        category: 'Saúde',
        durationMinutes: 50,
        completed: false,
      },
      {
        id: 'evt-4',
        date: tomorrowISO,
        time: '10:00',
        title: '1:1 com liderança',
        category: 'Trabalho',
        durationMinutes: 30,
        completed: false,
      },
      {
        id: 'evt-5',
        date: plus2ISO,
        time: '19:00',
        title: 'Grupo de leitura mensal',
        category: 'Pessoal',
        durationMinutes: 75,
        completed: false,
      },
      {
        id: 'evt-6',
        date: plus3ISO,
        time: '08:30',
        title: 'Sessão focada de estudos',
        category: 'Estudos',
        durationMinutes: 90,
        completed: false,
      },
    ],
    journal: [
      {
        id: 'jrn-1',
        date: todayISO,
        title: 'Manhã produtiva e foco claro',
        content:
          'Consegui estruturar a apresentação antes do almoço sem checar notificações. A caminhada logo cedo ajudou muito na clareza mental.',
        mood: 'radiante',
      },
      {
        id: 'jrn-2',
        date: yesterdayISO,
        title: 'Ajustando o ritmo da semana',
        content:
          'Dia intenso com duas reuniões longas. Precisei simplificar a lista de tarefas para priorizar apenas o essencial e dormir no horário.',
        mood: 'bem',
      },
    ],
    workouts: [
      {
        id: 'wrk-1',
        date: todayISO,
        name: 'Corrida leve 5 km',
        type: 'Corrida',
        focus: 'Cardio',
        durationMin: 29,
        calories: 340,
        notes: 'Ritmo leve e constante no parque',
        completed: true,
      },
      {
        id: 'wrk-2',
        date: twoDaysAgoISO,
        name: 'Treino de força — Superiores e Core',
        type: 'Força',
        focus: 'Superior',
        durationMin: 45,
        calories: 280,
        notes: 'Puxada frontal, desenvolvimento e prancha',
        completed: true,
      },
      {
        id: 'wrk-3',
        date: yesterdayISO,
        name: 'Treino B — Inferiores e Glúteos',
        type: 'Força',
        focus: 'Inferior',
        durationMin: 50,
        calories: 320,
        notes: 'Agachamento livre, leg press e elevação pélvica',
        completed: true,
      },
      {
        id: 'wrk-4',
        date: tomorrowISO,
        name: 'Mobilidade e alongamento guiado',
        type: 'Mobilidade',
        focus: 'Mobilidade',
        durationMin: 25,
        calories: 110,
        completed: false,
      },
    ],
    meals: [
      {
        id: 'meal-1',
        date: todayISO,
        period: 'Café da manhã',
        description: 'Ovos mexidos, pão integral e mamão com aveia',
        calories: 420,
        proteinGrams: 24,
      },
      {
        id: 'meal-2',
        date: todayISO,
        period: 'Almoço',
        description: 'Salmão grelhado, arroz integral, brócolis e salada verde',
        calories: 640,
        proteinGrams: 42,
      },
      {
        id: 'meal-3',
        date: todayISO,
        period: 'Lanche',
        description: 'Iogurte natural com castanhas e café preto',
        calories: 230,
        proteinGrams: 14,
      },
    ],
    homeItems: [
      { id: 'home-1', title: 'Trocar filtro do purificador de água', area: 'Cozinha', done: false, recurring: 'Trimestral' },
      { id: 'home-3', title: 'Regar plantas da varanda', area: 'Sala', done: true, recurring: '2x por semana' },
      { id: 'home-4', title: 'Organizar cabos da mesa de trabalho', area: 'Manutenção', done: false },
      { id: 'home-5', title: 'Trocar roupa de cama', area: 'Quarto', done: false, recurring: 'Semanal' },
    ],
    shoppingItems: [
      { id: 'shop-1', name: 'Detergente neutro', quantity: '2 un', category: 'Limpeza', bought: false },
      { id: 'shop-2', name: 'Papel toalha', quantity: '1 pacote', category: 'Limpeza', bought: false },
      { id: 'shop-3', name: 'Café em grãos', quantity: '500 g', category: 'Mercado', bought: false },
      { id: 'shop-4', name: 'Bananas e maçãs', quantity: '1 kg', category: 'Hortifrúti', bought: false },
      { id: 'shop-5', name: 'Azeite de oliva extra virgem', quantity: '1 un', category: 'Mercado', bought: true },
    ],
    studies: [
      {
        id: 'std-1',
        subject: 'Arquitetura Frontend & Acessibilidade',
        topic: 'Padrões ARIA e foco por teclado em modais',
        hoursLogged: 11,
        targetHours: 20,
        status: 'Ativo',
        notes: 'Praticar gestão de foco e contraste WCAG AA.',
      },
      {
        id: 'std-2',
        subject: 'Inglês Corporativo C1',
        topic: 'Apresentações executivas e negociação',
        hoursLogged: 16,
        targetHours: 24,
        status: 'Ativo',
        notes: 'Revisar vocabulário de métricas trimestrais.',
      },
    ],
    studySessions: [
      {
        id: 'ss-1',
        date: twoDaysAgoISO,
        studyId: 'std-1',
        subject: 'Arquitetura Frontend & Acessibilidade',
        topic: 'Navegação por teclado e roles ARIA',
        durationMinutes: 60,
        completed: true,
      },
      {
        id: 'ss-2',
        date: yesterdayISO,
        studyId: 'std-2',
        subject: 'Inglês Corporativo C1',
        topic: 'Vocabulário de métricas e KPIs',
        durationMinutes: 45,
        completed: true,
      },
      {
        id: 'ss-3',
        date: todayISO,
        studyId: 'std-1',
        subject: 'Arquitetura Frontend & Acessibilidade',
        topic: 'Revisão de foco em modais e formulários',
        durationMinutes: 50,
        plannedTime: '19:30',
        completed: false,
      },
      {
        id: 'ss-4',
        date: tomorrowISO,
        studyId: 'std-2',
        subject: 'Inglês Corporativo C1',
        topic: 'Simulado de apresentação executiva',
        durationMinutes: 40,
        plannedTime: '08:30',
        completed: false,
      },
    ],
    career: [
      {
        id: 'car-1',
        title: 'Redesenho do fluxo de onboarding',
        type: 'Projeto',
        status: 'Em foco',
        notes: 'Apresentar protótipo validado para squad de produto.',
        dueDate: '20 Dez',
      },
      {
        id: 'car-2',
        title: 'Mentoria quinzenal com equipe júnior',
        type: 'Networking',
        status: 'Em foco',
        notes: 'Preparar feedback estruturado de code review.',
        dueDate: '18 Dez',
      },
      {
        id: 'car-3',
        title: 'Documentar sistema de tokens visuais',
        type: 'Habilidade',
        status: 'Planejado',
        notes: 'Padronizar tipografia e escalas de espaçamento.',
        dueDate: '29 Dez',
      },
    ],
    reminders: [
      {
        id: 'rem-1',
        text: 'Levar garrafinha de água na bolsa',
        done: false,
        pinned: true,
        createdAt: todayISO,
      },
      {
        id: 'rem-2',
        text: 'Confirmar horário da consulta desta semana',
        done: false,
        pinned: false,
        createdAt: todayISO,
      },
    ],
    brisaSessions: [],
    brisaPurchases: [],
  };
}
