import { useEffect, useState, useCallback, useRef } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  User,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  BalanceAccountItem,
  CareerItem,
  DebtItem,
  ExpenseCategory,
  ExpenseItem,
  FixedBillItem,
  GoalItem,
  HabitItem,
  HomeTaskItem,
  JournalEntry,
  LifeOSState,
  MealItem,
  MediaItem,
  MoodKey,
  ScheduleEvent,
  ShoppingItem,
  StudyItem,
  StudySession,
  TaskDeadline,
  TaskItem,
  TaskPriority,
  UserProfile,
  WorkoutItem,
} from '../types/lifeos';
import { createInitialState, formatDateISO } from '../data/initialState';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from '../firebase';
import {
  applySectionPayload,
  extractSectionPayloads,
  SECTION_KEYS,
  SectionKey,
  stripUndefined,
} from '../utils/firestoreSync';

const STORAGE_KEY = 'life_os_ptbr_state_v1';
export type SyncStatus = 'local' | 'connecting' | 'synced' | 'error';

function loadState(): LifeOSState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw) as Partial<LifeOSState>;
    const fallback = createInitialState();
    const mergedProfile = { ...fallback.profile, ...(parsed.profile ?? {}) };
    if (mergedProfile.name === 'Camila') {
      mergedProfile.name = 'Camille';
    }
    const rawHomeItems = Array.isArray(parsed.homeItems) ? parsed.homeItems : fallback.homeItems;
    const hasSavedShopping = Array.isArray(parsed.shoppingItems);
    const migratedCompras: ShoppingItem[] = !hasSavedShopping
      ? rawHomeItems
          .filter((h) => h.area === 'Compras')
          .map((h) => ({
            id: `shop-${h.id}`,
            name: h.title,
            category: 'Casa' as const,
            bought: h.done,
          }))
      : [];

    return {
      profile: mergedProfile,
      habits: Array.isArray(parsed.habits) ? parsed.habits : fallback.habits,
      tasks: Array.isArray(parsed.tasks) ? parsed.tasks : fallback.tasks,
      expenses: Array.isArray(parsed.expenses) ? parsed.expenses : fallback.expenses,
      fixedBills: Array.isArray(parsed.fixedBills) ? parsed.fixedBills : fallback.fixedBills,
      balances: Array.isArray(parsed.balances) ? parsed.balances : fallback.balances,
      debts: Array.isArray(parsed.debts) ? parsed.debts : fallback.debts,
      moods: parsed.moods && typeof parsed.moods === 'object' ? parsed.moods : fallback.moods,
      media: Array.isArray(parsed.media) ? parsed.media : fallback.media,
      goals: Array.isArray(parsed.goals) ? parsed.goals : fallback.goals,
      events: Array.isArray(parsed.events) ? parsed.events : fallback.events,
      journal: Array.isArray(parsed.journal) ? parsed.journal : fallback.journal,
      workouts: Array.isArray(parsed.workouts) ? parsed.workouts : fallback.workouts,
      meals: Array.isArray(parsed.meals) ? parsed.meals : fallback.meals,
      homeItems: hasSavedShopping
        ? rawHomeItems
        : rawHomeItems.filter((h) => h.area !== 'Compras'),
      shoppingItems: hasSavedShopping
        ? parsed.shoppingItems
        : migratedCompras.length > 0
        ? [...migratedCompras, ...(fallback.shoppingItems ?? []).filter((f) => f.id !== 'shop-1' && f.id !== 'shop-2')]
        : fallback.shoppingItems,
      studies: Array.isArray(parsed.studies) ? parsed.studies : fallback.studies,
      studySessions: Array.isArray(parsed.studySessions) ? parsed.studySessions : fallback.studySessions,
      career: Array.isArray(parsed.career) ? parsed.career : fallback.career,
    };
  } catch {
    return createInitialState();
  }
}

export function useLifeOSStore() {
  const [state, setState] = useState<LifeOSState>(loadState);
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>('local');
  const [syncError, setSyncError] = useState<string | null>(null);

  const latestStateRef = useRef<LifeOSState>(state);
  latestStateRef.current = state;

  const cloudReadyRef = useRef(false);
  const existingSectionDocsRef = useRef<Set<SectionKey>>(new Set());
  const lastSyncedJsonRef = useRef<Partial<Record<SectionKey, string>>>({});
  const pendingTimersRef = useRef<Partial<Record<SectionKey, number>>>({});

  // Persist local cache
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [state]);

  // Auth gate
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  // Helper: write a single section document cleanly
  const writeSectionDoc = useCallback(
    async (uid: string, key: SectionKey, payload: Record<string, unknown>) => {
      const sectionPath = `users/${uid}/sections/${key}`;
      const sectionRef = doc(db, 'users', uid, 'sections', key);
      const sanitizedPayload = stripUndefined(payload);
      try {
        if (existingSectionDocsRef.current.has(key)) {
          await updateDoc(sectionRef, {
            payload: sanitizedPayload,
            updatedAt: serverTimestamp(),
          });
        } else {
          await setDoc(sectionRef, {
            ownerId: uid,
            sectionKey: key,
            payload: sanitizedPayload,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          existingSectionDocsRef.current.add(key);
        }
        setSyncStatus('synced');
        setSyncError(null);
      } catch (error) {
        setSyncStatus('error');
        setSyncError('Erro ao salvar alterações na nuvem.');
        handleFirestoreError(
          error,
          existingSectionDocsRef.current.has(key) ? OperationType.UPDATE : OperationType.CREATE,
          sectionPath
        );
      }
    },
    []
  );

  // Bootstrap cloud state & subscribe to real-time updates
  useEffect(() => {
    const uid = user?.uid;
    const verified = user?.emailVerified;

    if (!authReady || !uid || !verified) {
      cloudReadyRef.current = false;
      existingSectionDocsRef.current.clear();
      lastSyncedJsonRef.current = {};
      Object.values(pendingTimersRef.current).forEach((t) => {
        if (t !== undefined) window.clearTimeout(t);
      });
      pendingTimersRef.current = {};
      setSyncStatus('local');
      setSyncError(null);
      return;
    }

    let cancelled = false;
    let unsubscribeSections: (() => void) | undefined;

    const bootstrapAndListen = async () => {
      setSyncStatus('connecting');
      setSyncError(null);

      // 1. Ensure parent /users/{uid} exists (Master Gate)
      const userDocPath = `users/${uid}`;
      const userDocRef = doc(db, 'users', uid);
      let userSnap;
      try {
        userSnap = await getDoc(userDocRef);
      } catch (error) {
        setSyncStatus('error');
        setSyncError('Não foi possível acessar seu perfil na nuvem.');
        handleFirestoreError(error, OperationType.GET, userDocPath);
      }

      if (cancelled) return;

      if (!userSnap.exists()) {
        const displayName = (
          user.displayName ||
          latestStateRef.current.profile.name ||
          'Camille'
        ).slice(0, 120);
        try {
          await setDoc(userDocRef, {
            ownerId: uid,
            displayName,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch (error) {
          setSyncStatus('error');
          setSyncError('Não foi possível criar seu perfil na nuvem.');
          handleFirestoreError(error, OperationType.CREATE, userDocPath);
        }
      }

      if (cancelled) return;

      // 2. One-time initial read of /users/{uid}/sections
      const sectionsPath = `users/${uid}/sections`;
      const sectionsQuery = query(
        collection(db, 'users', uid, 'sections'),
        where('ownerId', '==', uid),
        limit(30)
      );

      let initialSnap;
      try {
        initialSnap = await getDocs(sectionsQuery);
      } catch (error) {
        setSyncStatus('error');
        setSyncError('Não foi possível carregar os dados da nuvem.');
        handleFirestoreError(error, OperationType.LIST, sectionsPath);
      }

      if (cancelled) return;

      if (initialSnap.empty) {
        // First sign-in: upload current local state so nothing is lost
        const payloads = extractSectionPayloads(latestStateRef.current);
        await Promise.all(
          SECTION_KEYS.map(async (key) => {
            const payload = payloads[key];
            lastSyncedJsonRef.current[key] = JSON.stringify(payload);
            await writeSectionDoc(uid, key, payload);
          })
        );
      } else {
        // Cloud data exists: hydrate local state from cloud
        let merged = { ...latestStateRef.current };
        initialSnap.docs.forEach((docSnap) => {
          const key = docSnap.id as SectionKey;
          if (!SECTION_KEYS.includes(key)) return;
          const docData = docSnap.data() as { payload?: Record<string, unknown> };
          if (!docData?.payload || typeof docData.payload !== 'object') return;
          const sanitized = stripUndefined(docData.payload);
          existingSectionDocsRef.current.add(key);
          lastSyncedJsonRef.current[key] = JSON.stringify(sanitized);
          merged = applySectionPayload(merged, key, sanitized);
        });
        setState(merged);
      }

      if (cancelled) return;

      cloudReadyRef.current = true;
      setSyncStatus('synced');

      // 3. Real-time sync listener across devices
      unsubscribeSections = onSnapshot(
        sectionsQuery,
        (snapshot) => {
          snapshot.docChanges().forEach((change) => {
            if (change.doc.metadata.hasPendingWrites) return;
            if (change.type !== 'added' && change.type !== 'modified') return;
            const key = change.doc.id as SectionKey;
            if (!SECTION_KEYS.includes(key)) return;
            const docData = change.doc.data() as { payload?: Record<string, unknown> };
            if (!docData?.payload || typeof docData.payload !== 'object') return;

            const sanitized = stripUndefined(docData.payload);
            const serialized = JSON.stringify(sanitized);
            existingSectionDocsRef.current.add(key);

            if (lastSyncedJsonRef.current[key] === serialized) return;
            lastSyncedJsonRef.current[key] = serialized;

            setState((prev) => applySectionPayload(prev, key, sanitized));
          });
        },
        (error) => {
          setSyncStatus('error');
          setSyncError('Conexão em tempo real interrompida.');
          handleFirestoreError(error, OperationType.LIST, sectionsPath);
        }
      );
    };

    void bootstrapAndListen().catch((err) => {
      if (!cancelled) {
        setSyncStatus('error');
        setSyncError(err instanceof Error ? err.message : 'Erro na sincronização.');
      }
    });

    return () => {
      cancelled = true;
      cloudReadyRef.current = false;
      unsubscribeSections?.();
      Object.values(pendingTimersRef.current).forEach((t) => {
        if (t !== undefined) window.clearTimeout(t);
      });
      pendingTimersRef.current = {};
    };
  }, [authReady, user, writeSectionDoc]);

  // Push changed local sections to Firestore with short debounce
  useEffect(() => {
    const uid = user?.uid;
    if (!cloudReadyRef.current || !uid || !user?.emailVerified) return;

    const payloads = extractSectionPayloads(state);
    for (const key of SECTION_KEYS) {
      const payload = payloads[key];
      const serialized = JSON.stringify(payload);
      if (lastSyncedJsonRef.current[key] === serialized) continue;

      lastSyncedJsonRef.current[key] = serialized;
      const existingTimer = pendingTimersRef.current[key];
      if (existingTimer !== undefined) {
        window.clearTimeout(existingTimer);
      }

      pendingTimersRef.current[key] = window.setTimeout(() => {
        delete pendingTimersRef.current[key];
        void writeSectionDoc(uid, key, payload).catch(() => {
          // Handled inside writeSectionDoc
        });
      }, 350);
    }
  }, [state, user?.uid, user?.emailVerified, writeSectionDoc]);

  const signInWithGoogle = useCallback(async (): Promise<{ ok: boolean; error?: string }> => {
    try {
      setSyncError(null);
      await signInWithPopup(auth, googleProvider);
      return { ok: true };
    } catch (error) {
      const code = (error as { code?: string })?.code;
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        return { ok: false };
      }
      const msg = 'Não foi possível entrar com o Google. Tente novamente.';
      setSyncError(msg);
      return { ok: false, error: msg };
    }
  }, []);

  const signOutCloud = useCallback(async () => {
    try {
      await signOut(auth);
      setSyncStatus('local');
      setSyncError(null);
    } catch {
      setSyncError('Erro ao sair da conta.');
    }
  }, []);

  const pushLocalStateToCloud = useCallback(async () => {
    const uid = user?.uid;
    if (!uid || !user?.emailVerified) return;
    setSyncStatus('connecting');
    const payloads = extractSectionPayloads(latestStateRef.current);
    await Promise.all(
      SECTION_KEYS.map(async (key) => {
        const payload = payloads[key];
        lastSyncedJsonRef.current[key] = JSON.stringify(payload);
        await writeSectionDoc(uid, key, payload);
      })
    );
    setSyncStatus('synced');
  }, [user?.uid, user?.emailVerified, writeSectionDoc]);

  const updateProfile = useCallback((patch: Partial<UserProfile>) => {
    setState((prev) => ({
      ...prev,
      profile: { ...prev.profile, ...patch },
    }));
  }, []);

  const toggleHabitToday = useCallback((habitId: string, dateStr?: string) => {
    const targetDate = dateStr ?? formatDateISO(new Date());
    setState((prev) => ({
      ...prev,
      habits: prev.habits.map((h) => {
        if (h.id !== habitId) return h;
        const exists = h.completedDates.includes(targetDate);
        return {
          ...h,
          completedDates: exists
            ? h.completedDates.filter((d) => d !== targetDate)
            : [...h.completedDates, targetDate],
        };
      }),
    }));
  }, []);

  const addHabit = useCallback((habit: Omit<HabitItem, 'id' | 'completedDates'>) => {
    setState((prev) => ({
      ...prev,
      habits: [
        ...prev.habits,
        {
          ...habit,
          id: `hab-${Date.now()}`,
          completedDates: [],
        },
      ],
    }));
  }, []);

  const updateHabit = useCallback(
    (habitId: string, patch: Partial<Pick<HabitItem, 'label' | 'icon' | 'targetDaysPerWeek' | 'color'>>) => {
      setState((prev) => ({
        ...prev,
        habits: prev.habits.map((h) => (h.id === habitId ? { ...h, ...patch } : h)),
      }));
    },
    []
  );

  const deleteHabit = useCallback((habitId: string) => {
    setState((prev) => ({
      ...prev,
      habits: prev.habits.filter((h) => h.id !== habitId),
    }));
  }, []);

  const setMoodForDate = useCallback((dateStr: string, mood: MoodKey, note?: string) => {
    setState((prev) => ({
      ...prev,
      moods: {
        ...prev.moods,
        [dateStr]: { date: dateStr, mood, note },
      },
    }));
  }, []);

  const addTask = useCallback(
    (input: { title: string; priority: TaskPriority; deadline: TaskDeadline; category: string }) => {
      const newTask: TaskItem = {
        id: `task-${Date.now()}`,
        title: input.title.trim(),
        completed: false,
        priority: input.priority,
        deadline: input.deadline,
        category: input.category || 'Pessoal',
        createdAt: formatDateISO(new Date()),
      };
      setState((prev) => ({ ...prev, tasks: [newTask, ...prev.tasks] }));
    },
    []
  );

  const toggleTask = useCallback((taskId: string) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) => (t.id === taskId ? { ...t, completed: !t.completed } : t)),
    }));
  }, []);

  const deleteTask = useCallback((taskId: string) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.filter((t) => t.id !== taskId),
    }));
  }, []);

  const addExpense = useCallback(
    (input: { description: string; amount: number; category: ExpenseCategory; date?: string }) => {
      const newExpense: ExpenseItem = {
        id: `exp-${Date.now()}`,
        description: input.description.trim(),
        amount: Math.max(0, input.amount),
        category: input.category,
        date: input.date ?? formatDateISO(new Date()),
      };
      setState((prev) => ({ ...prev, expenses: [newExpense, ...prev.expenses] }));
    },
    []
  );

  const deleteExpense = useCallback((expenseId: string) => {
    setState((prev) => ({
      ...prev,
      expenses: prev.expenses.filter((e) => e.id !== expenseId),
    }));
  }, []);

  const updateExpense = useCallback((expenseId: string, patch: Partial<Omit<ExpenseItem, 'id'>>) => {
    setState((prev) => ({
      ...prev,
      expenses: prev.expenses.map((e) => (e.id === expenseId ? { ...e, ...patch } : e)),
    }));
  }, []);

  const addFixedBill = useCallback((input: Omit<FixedBillItem, 'id'>) => {
    setState((prev) => ({
      ...prev,
      fixedBills: [...(prev.fixedBills ?? []), { ...input, id: `fb-${Date.now()}` }],
    }));
  }, []);

  const toggleFixedBillPaid = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      fixedBills: (prev.fixedBills ?? []).map((b) => (b.id === id ? { ...b, paid: !b.paid } : b)),
    }));
  }, []);

  const updateFixedBill = useCallback((id: string, patch: Partial<Omit<FixedBillItem, 'id'>>) => {
    setState((prev) => ({
      ...prev,
      fixedBills: (prev.fixedBills ?? []).map((b) => (b.id === id ? { ...b, ...patch } : b)),
    }));
  }, []);

  const deleteFixedBill = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      fixedBills: (prev.fixedBills ?? []).filter((b) => b.id !== id),
    }));
  }, []);

  const addBalance = useCallback((input: Omit<BalanceAccountItem, 'id'>) => {
    setState((prev) => ({
      ...prev,
      balances: [...(prev.balances ?? []), { ...input, id: `bal-${Date.now()}` }],
    }));
  }, []);

  const updateBalance = useCallback((id: string, patch: Partial<Omit<BalanceAccountItem, 'id'>>) => {
    setState((prev) => ({
      ...prev,
      balances: (prev.balances ?? []).map((b) => (b.id === id ? { ...b, ...patch } : b)),
    }));
  }, []);

  const deleteBalance = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      balances: (prev.balances ?? []).filter((b) => b.id !== id),
    }));
  }, []);

  const addDebt = useCallback((input: Omit<DebtItem, 'id'>) => {
    setState((prev) => ({
      ...prev,
      debts: [{ ...input, id: `dbt-${Date.now()}` }, ...(prev.debts ?? [])],
    }));
  }, []);

  const toggleDebtPaid = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      debts: (prev.debts ?? []).map((d) => (d.id === id ? { ...d, paid: !d.paid } : d)),
    }));
  }, []);

  const updateDebt = useCallback((id: string, patch: Partial<Omit<DebtItem, 'id'>>) => {
    setState((prev) => ({
      ...prev,
      debts: (prev.debts ?? []).map((d) => (d.id === id ? { ...d, ...patch } : d)),
    }));
  }, []);

  const deleteDebt = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      debts: (prev.debts ?? []).filter((d) => d.id !== id),
    }));
  }, []);

  const updateMediaProgress = useCallback((mediaId: string, newProgress: number) => {
    setState((prev) => ({
      ...prev,
      media: prev.media.map((m) => {
        if (m.id !== mediaId) return m;
        const clamped = Math.max(0, Math.min(m.totalProgress, Math.round(newProgress)));
        const nextStatus =
          clamped <= 0
            ? 'Não iniciado'
            : clamped >= m.totalProgress
            ? 'Finalizado'
            : 'Em andamento';
        return {
          ...m,
          currentProgress: clamped,
          status: nextStatus,
        };
      }),
    }));
  }, []);

  const addMedia = useCallback((item: Omit<MediaItem, 'id'>) => {
    setState((prev) => ({
      ...prev,
      media: [{ ...item, id: `med-${Date.now()}` }, ...prev.media],
    }));
  }, []);

  const deleteMedia = useCallback((mediaId: string) => {
    setState((prev) => ({
      ...prev,
      media: prev.media.filter((m) => m.id !== mediaId),
    }));
  }, []);

  const updateGoal = useCallback((goalId: string, patch: Partial<GoalItem>) => {
    setState((prev) => ({
      ...prev,
      goals: prev.goals.map((g) => (g.id === goalId ? { ...g, ...patch } : g)),
    }));
  }, []);

  const toggleGoalMilestone = useCallback((goalId: string, milestoneId: string) => {
    setState((prev) => ({
      ...prev,
      goals: prev.goals.map((g) => {
        if (g.id !== goalId) return g;
        const updatedMilestones = g.milestones.map((m) =>
          m.id === milestoneId ? { ...m, done: !m.done } : m
        );
        return { ...g, milestones: updatedMilestones };
      }),
    }));
  }, []);

  const addGoal = useCallback((input: { title: string; category: string; nextAction: string; targetDate: string }) => {
    const newGoal: GoalItem = {
      id: `goal-${Date.now()}`,
      title: input.title,
      category: input.category,
      progress: 0,
      nextAction: input.nextAction,
      targetDate: input.targetDate || '31 Dez',
      milestones: [],
    };
    setState((prev) => ({ ...prev, goals: [newGoal, ...prev.goals] }));
  }, []);

  const deleteGoal = useCallback((goalId: string) => {
    setState((prev) => ({ ...prev, goals: prev.goals.filter((g) => g.id !== goalId) }));
  }, []);

  const addEvent = useCallback(
    (input: Omit<ScheduleEvent, 'id'>) => {
      const evt: ScheduleEvent = {
        ...input,
        id: `evt-${Date.now()}`,
      };
      setState((prev) => ({
        ...prev,
        events: [...prev.events, evt].sort((a, b) => a.time.localeCompare(b.time)),
      }));
    },
    []
  );

  const toggleEventCompleted = useCallback((eventId: string) => {
    setState((prev) => ({
      ...prev,
      events: prev.events.map((e) => (e.id === eventId ? { ...e, completed: !e.completed } : e)),
    }));
  }, []);

  const deleteEvent = useCallback((eventId: string) => {
    setState((prev) => ({ ...prev, events: prev.events.filter((e) => e.id !== eventId) }));
  }, []);

  const addJournalEntry = useCallback((input: Omit<JournalEntry, 'id'>) => {
    setState((prev) => ({
      ...prev,
      journal: [{ ...input, id: `jrn-${Date.now()}` }, ...prev.journal],
    }));
  }, []);

  const deleteJournalEntry = useCallback((entryId: string) => {
    setState((prev) => ({ ...prev, journal: prev.journal.filter((j) => j.id !== entryId) }));
  }, []);

  const addWorkout = useCallback((input: Omit<WorkoutItem, 'id'>) => {
    setState((prev) => ({
      ...prev,
      workouts: [{ ...input, id: `wrk-${Date.now()}` }, ...prev.workouts],
    }));
  }, []);

  const toggleWorkout = useCallback((workoutId: string) => {
    setState((prev) => ({
      ...prev,
      workouts: prev.workouts.map((w) => (w.id === workoutId ? { ...w, completed: !w.completed } : w)),
    }));
  }, []);

  const updateWorkout = useCallback((workoutId: string, patch: Partial<Omit<WorkoutItem, 'id'>>) => {
    setState((prev) => ({
      ...prev,
      workouts: prev.workouts.map((w) => (w.id === workoutId ? { ...w, ...patch } : w)),
    }));
  }, []);

  const deleteWorkout = useCallback((workoutId: string) => {
    setState((prev) => ({
      ...prev,
      workouts: prev.workouts.filter((w) => w.id !== workoutId),
    }));
  }, []);

  const addMeal = useCallback((input: Omit<MealItem, 'id'>) => {
    setState((prev) => ({
      ...prev,
      meals: [{ ...input, id: `meal-${Date.now()}` }, ...prev.meals],
    }));
  }, []);

  const deleteMeal = useCallback((mealId: string) => {
    setState((prev) => ({ ...prev, meals: prev.meals.filter((m) => m.id !== mealId) }));
  }, []);

  const toggleMeal = useCallback((mealId: string) => {
    const todayISO = formatDateISO(new Date());
    setState((prev) => ({
      ...prev,
      meals: prev.meals.map((m) => {
        if (m.id !== mealId) return m;
        const currentCompleted = m.completed ?? m.date <= todayISO;
        return { ...m, completed: !currentCompleted };
      }),
    }));
  }, []);

  const updateMeal = useCallback((mealId: string, patch: Partial<Omit<MealItem, 'id'>>) => {
    setState((prev) => ({
      ...prev,
      meals: prev.meals.map((m) => (m.id === mealId ? { ...m, ...patch } : m)),
    }));
  }, []);

  const addHomeItem = useCallback((input: Omit<HomeTaskItem, 'id'>) => {
    setState((prev) => ({
      ...prev,
      homeItems: [{ ...input, id: `home-${Date.now()}` }, ...prev.homeItems],
    }));
  }, []);

  const toggleHomeItem = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      homeItems: prev.homeItems.map((item) => (item.id === id ? { ...item, done: !item.done } : item)),
    }));
  }, []);

  const deleteHomeItem = useCallback((id: string) => {
    setState((prev) => ({ ...prev, homeItems: prev.homeItems.filter((item) => item.id !== id) }));
  }, []);

  const addShoppingItem = useCallback((input: Omit<ShoppingItem, 'id'>) => {
    setState((prev) => ({
      ...prev,
      shoppingItems: [{ ...input, id: `shop-${Date.now()}` }, ...(prev.shoppingItems ?? [])],
    }));
  }, []);

  const toggleShoppingItem = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      shoppingItems: (prev.shoppingItems ?? []).map((item) =>
        item.id === id ? { ...item, bought: !item.bought } : item
      ),
    }));
  }, []);

  const updateShoppingItem = useCallback((id: string, patch: Partial<Omit<ShoppingItem, 'id'>>) => {
    setState((prev) => ({
      ...prev,
      shoppingItems: (prev.shoppingItems ?? []).map((item) =>
        item.id === id ? { ...item, ...patch } : item
      ),
    }));
  }, []);

  const deleteShoppingItem = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      shoppingItems: (prev.shoppingItems ?? []).filter((item) => item.id !== id),
    }));
  }, []);

  const uncheckAllShoppingItems = useCallback(() => {
    setState((prev) => ({
      ...prev,
      shoppingItems: (prev.shoppingItems ?? []).map((item) => ({ ...item, bought: false })),
    }));
  }, []);

  const clearBoughtShoppingItems = useCallback(() => {
    setState((prev) => ({
      ...prev,
      shoppingItems: (prev.shoppingItems ?? []).filter((item) => !item.bought),
    }));
  }, []);

  const addStudy = useCallback((input: Omit<StudyItem, 'id'>) => {
    setState((prev) => ({
      ...prev,
      studies: [{ ...input, id: `std-${Date.now()}` }, ...prev.studies],
    }));
  }, []);

  const updateStudy = useCallback((id: string, patch: Partial<Omit<StudyItem, 'id'>>) => {
    setState((prev) => ({
      ...prev,
      studies: prev.studies.map((s) => (s.id === id ? { ...s, ...patch } : s)),
    }));
  }, []);

  const deleteStudy = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      studies: prev.studies.filter((s) => s.id !== id),
    }));
  }, []);

  const incrementStudyHours = useCallback((id: string, delta: number, dateStr?: string) => {
    const targetDate = dateStr ?? formatDateISO(new Date());
    setState((prev) => {
      const targetStudy = prev.studies.find((s) => s.id === id);
      const updatedStudies = prev.studies.map((s) =>
        s.id === id ? { ...s, hoursLogged: Math.max(0, +(s.hoursLogged + delta).toFixed(2)) } : s
      );
      const newSessions =
        delta > 0 && targetStudy
          ? [
              {
                id: `ss-${Date.now()}`,
                date: targetDate,
                studyId: targetStudy.id,
                subject: targetStudy.subject,
                topic: targetStudy.topic || 'Sessão de estudo',
                durationMinutes: Math.max(1, Math.round(delta * 60)),
                completed: true,
              },
              ...(prev.studySessions ?? []),
            ]
          : prev.studySessions ?? [];

      return {
        ...prev,
        studies: updatedStudies,
        studySessions: newSessions,
      };
    });
  }, []);

  const addStudySession = useCallback((input: Omit<StudySession, 'id'>) => {
    setState((prev) => {
      const newSession: StudySession = { ...input, id: `ss-${Date.now()}` };
      const deltaHours = input.completed ? input.durationMinutes / 60 : 0;
      const updatedStudies =
        input.completed && input.studyId
          ? prev.studies.map((s) =>
              s.id === input.studyId
                ? { ...s, hoursLogged: Math.max(0, +(s.hoursLogged + deltaHours).toFixed(2)) }
                : s
            )
          : prev.studies;
      return {
        ...prev,
        studies: updatedStudies,
        studySessions: [newSession, ...(prev.studySessions ?? [])],
      };
    });
  }, []);

  const toggleStudySession = useCallback((sessionId: string) => {
    setState((prev) => {
      const existing = (prev.studySessions ?? []).find((ss) => ss.id === sessionId);
      if (!existing) return prev;
      const nextCompleted = !existing.completed;
      const deltaHours = (existing.durationMinutes / 60) * (nextCompleted ? 1 : -1);
      const updatedStudies = existing.studyId
        ? prev.studies.map((s) =>
            s.id === existing.studyId
              ? { ...s, hoursLogged: Math.max(0, +(s.hoursLogged + deltaHours).toFixed(2)) }
              : s
          )
        : prev.studies;
      return {
        ...prev,
        studies: updatedStudies,
        studySessions: (prev.studySessions ?? []).map((ss) =>
          ss.id === sessionId ? { ...ss, completed: nextCompleted } : ss
        ),
      };
    });
  }, []);

  const deleteStudySession = useCallback((sessionId: string) => {
    setState((prev) => ({
      ...prev,
      studySessions: (prev.studySessions ?? []).filter((ss) => ss.id !== sessionId),
    }));
  }, []);

  const addCareerItem = useCallback((input: Omit<CareerItem, 'id'>) => {
    setState((prev) => ({
      ...prev,
      career: [{ ...input, id: `car-${Date.now()}` }, ...prev.career],
    }));
  }, []);

  const updateCareerStatus = useCallback((id: string, status: CareerItem['status']) => {
    setState((prev) => ({
      ...prev,
      career: prev.career.map((c) => (c.id === id ? { ...c, status } : c)),
    }));
  }, []);

  const exportBackupJSON = useCallback((): string => {
    return JSON.stringify(state, null, 2);
  }, [state]);

  const importBackupJSON = useCallback((jsonText: string): { ok: boolean; error?: string } => {
    try {
      const parsed = JSON.parse(jsonText) as Partial<LifeOSState>;
      if (!parsed || typeof parsed !== 'object' || !parsed.profile || !Array.isArray(parsed.tasks)) {
        return { ok: false, error: 'Arquivo JSON inválido para o formato do Cami.' };
      }
      const fallback = createInitialState();
      setState({
        profile: { ...fallback.profile, ...parsed.profile },
        habits: Array.isArray(parsed.habits) ? parsed.habits : fallback.habits,
        tasks: Array.isArray(parsed.tasks) ? parsed.tasks : fallback.tasks,
        expenses: Array.isArray(parsed.expenses) ? parsed.expenses : fallback.expenses,
        fixedBills: Array.isArray(parsed.fixedBills) ? parsed.fixedBills : fallback.fixedBills,
        balances: Array.isArray(parsed.balances) ? parsed.balances : fallback.balances,
        debts: Array.isArray(parsed.debts) ? parsed.debts : fallback.debts,
        moods: parsed.moods && typeof parsed.moods === 'object' ? parsed.moods : fallback.moods,
        media: Array.isArray(parsed.media) ? parsed.media : fallback.media,
        goals: Array.isArray(parsed.goals) ? parsed.goals : fallback.goals,
        events: Array.isArray(parsed.events) ? parsed.events : fallback.events,
        journal: Array.isArray(parsed.journal) ? parsed.journal : fallback.journal,
        workouts: Array.isArray(parsed.workouts) ? parsed.workouts : fallback.workouts,
        meals: Array.isArray(parsed.meals) ? parsed.meals : fallback.meals,
        homeItems: Array.isArray(parsed.homeItems) ? parsed.homeItems : fallback.homeItems,
        shoppingItems: Array.isArray(parsed.shoppingItems) ? parsed.shoppingItems : fallback.shoppingItems,
        studies: Array.isArray(parsed.studies) ? parsed.studies : fallback.studies,
        studySessions: Array.isArray(parsed.studySessions) ? parsed.studySessions : fallback.studySessions,
        career: Array.isArray(parsed.career) ? parsed.career : fallback.career,
      });
      return { ok: true };
    } catch {
      return { ok: false, error: 'Não foi possível ler o JSON. Verifique a formatação.' };
    }
  }, []);

  const resetToDefault = useCallback(() => {
    const fresh = createInitialState();
    setState(fresh);
  }, []);

  return {
    state,
    updateProfile,
    toggleHabitToday,
    addHabit,
    updateHabit,
    deleteHabit,
    setMoodForDate,
    addTask,
    toggleTask,
    deleteTask,
    addExpense,
    deleteExpense,
    updateExpense,
    addFixedBill,
    toggleFixedBillPaid,
    updateFixedBill,
    deleteFixedBill,
    addBalance,
    updateBalance,
    deleteBalance,
    addDebt,
    toggleDebtPaid,
    updateDebt,
    deleteDebt,
    updateMediaProgress,
    addMedia,
    deleteMedia,
    updateGoal,
    toggleGoalMilestone,
    addGoal,
    deleteGoal,
    addEvent,
    toggleEventCompleted,
    deleteEvent,
    addJournalEntry,
    deleteJournalEntry,
    addWorkout,
    toggleWorkout,
    updateWorkout,
    deleteWorkout,
    addMeal,
    deleteMeal,
    toggleMeal,
    updateMeal,
    addHomeItem,
    toggleHomeItem,
    deleteHomeItem,
    addShoppingItem,
    toggleShoppingItem,
    updateShoppingItem,
    deleteShoppingItem,
    uncheckAllShoppingItems,
    clearBoughtShoppingItems,
    addStudy,
    updateStudy,
    deleteStudy,
    incrementStudyHours,
    addStudySession,
    toggleStudySession,
    deleteStudySession,
    addCareerItem,
    updateCareerStatus,
    exportBackupJSON,
    importBackupJSON,
    resetToDefault,
    user,
    authReady,
    syncStatus,
    syncError,
    signInWithGoogle,
    signOutCloud,
    pushLocalStateToCloud,
  };
}
