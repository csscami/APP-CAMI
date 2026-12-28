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
  BrisaPurchaseItem,
  BrisaSessionItem,
  CareerItem,
  DebtItem,
  ExpenseCategory,
  ExpenseItem,
  FixedBillItem,
  GoalItem,
  HabitItem,
  HealthLog,
  HomeTaskItem,
  InstallmentItem,
  JournalEntry,
  LifeOSState,
  MealItem,
  MediaItem,
  MoodKey,
  ReminderItem,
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
  stableStringify,
  stripUndefined,
} from '../utils/firestoreSync';
import {
  exportRecreioBackupData,
  importRecreioBackupData,
  recordMediaActivity,
  recordTaskCompleted,
} from '../utils/recreioStorage';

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
      healthLogs: Array.isArray(parsed.healthLogs) ? parsed.healthLogs : fallback.healthLogs,
      habits: Array.isArray(parsed.habits) ? parsed.habits : fallback.habits,
      tasks: Array.isArray(parsed.tasks) ? parsed.tasks : fallback.tasks,
      reminders: Array.isArray(parsed.reminders) ? parsed.reminders : fallback.reminders,
      expenses: Array.isArray(parsed.expenses) ? parsed.expenses : fallback.expenses,
      fixedBills: Array.isArray(parsed.fixedBills) ? parsed.fixedBills : fallback.fixedBills,
      balances: Array.isArray(parsed.balances) ? parsed.balances : fallback.balances,
      debts: Array.isArray(parsed.debts) ? parsed.debts : fallback.debts,
      installments: Array.isArray(parsed.installments) ? parsed.installments : [],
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
      brisaSessions: Array.isArray(parsed.brisaSessions) ? parsed.brisaSessions : [],
      brisaPurchases: Array.isArray(parsed.brisaPurchases) ? parsed.brisaPurchases : [],
    };
  } catch {
    return createInitialState();
  }
}

export function useLifeOSStore() {
  const [state, setState] = useState<LifeOSState>(loadState);
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>('local');
  const [syncError, setSyncError] = useState<string | null>(null);

  const latestStateRef = useRef<LifeOSState>(state);
  latestStateRef.current = state;

  const cloudReadyRef = useRef(false);
  const existingSectionDocsRef = useRef<Set<SectionKey>>(new Set());
  const lastSyncedJsonRef = useRef<Partial<Record<SectionKey, string>>>({});
  const dirtySectionsRef = useRef<Set<SectionKey>>(new Set());
  const inFlightCountsRef = useRef<Partial<Record<SectionKey, number>>>({});
  const writeChainsRef = useRef<Partial<Record<SectionKey, Promise<void>>>>({});
  const pendingTimersRef = useRef<Partial<Record<SectionKey, number>>>({});
  const prevSectionJsonRef = useRef<Partial<Record<SectionKey, string>>>({});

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

  // Helper: write a single section document cleanly, serialized per section key
  const writeSectionDoc = useCallback(
    async (uid: string, key: SectionKey, payload: Record<string, unknown>, serializedOverride?: string) => {
      const sanitizedPayload = stripUndefined(payload);
      const sentSerialized = serializedOverride ?? stableStringify(sanitizedPayload);
      const sectionPath = `users/${uid}/sections/${key}`;
      const sectionRef = doc(db, 'users', uid, 'sections', key);

      inFlightCountsRef.current[key] = (inFlightCountsRef.current[key] ?? 0) + 1;

      const prevChain = writeChainsRef.current[key] ?? Promise.resolve();
      const nextChain = prevChain
        .catch(() => {
          // Allow subsequent writes to proceed even if a previous write failed
        })
        .then(async () => {
          const isUpdate = existingSectionDocsRef.current.has(key);
          try {
            if (isUpdate) {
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
            lastSyncedJsonRef.current[key] = sentSerialized;

            // Only clear dirty flag if local state still matches what we just persisted
            const latestPayload = extractSectionPayloads(latestStateRef.current)[key];
            if (stableStringify(latestPayload) === sentSerialized) {
              dirtySectionsRef.current.delete(key);
            }
            setSyncStatus('synced');
            setSyncError(null);
          } catch (error) {
            // Keep key marked dirty so it retries on next change or manual sync
            dirtySectionsRef.current.add(key);
            setSyncStatus('error');
            setSyncError('Erro ao salvar alterações na nuvem.');
            handleFirestoreError(
              error,
              isUpdate ? OperationType.UPDATE : OperationType.CREATE,
              sectionPath
            );
          }
        })
        .finally(() => {
          const nextCount = Math.max(0, (inFlightCountsRef.current[key] ?? 1) - 1);
          inFlightCountsRef.current[key] = nextCount;
        });

      writeChainsRef.current[key] = nextChain;
      return nextChain;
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
      dirtySectionsRef.current.clear();
      inFlightCountsRef.current = {};
      writeChainsRef.current = {};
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
            const serialized = stableStringify(payload);
            prevSectionJsonRef.current[key] = serialized;
            await writeSectionDoc(uid, key, payload, serialized);
          })
        );
      } else {
        // Cloud data exists: hydrate local state from cloud, preserving any edits made during bootstrap
        let merged = { ...latestStateRef.current };
        initialSnap.docs.forEach((docSnap) => {
          const key = docSnap.id as SectionKey;
          if (!SECTION_KEYS.includes(key)) return;
          const docData = docSnap.data() as { payload?: Record<string, unknown> };
          if (!docData?.payload || typeof docData.payload !== 'object') return;
          const sanitized = stripUndefined(docData.payload);
          const serialized = stableStringify(sanitized);
          existingSectionDocsRef.current.add(key);

          // Do not overwrite sections the user edited while cloud bootstrap was in flight
          if (dirtySectionsRef.current.has(key)) return;

          lastSyncedJsonRef.current[key] = serialized;
          prevSectionJsonRef.current[key] = serialized;
          merged = applySectionPayload(merged, key, sanitized);
        });
        setState(merged);
      }

      if (cancelled) return;

      cloudReadyRef.current = true;

      // Flush any sections edited during bootstrap immediately
      const postBootstrapPayloads = extractSectionPayloads(latestStateRef.current);
      const dirtyAtBootstrap = Array.from(dirtySectionsRef.current);
      if (dirtyAtBootstrap.length > 0) {
        await Promise.all(
          dirtyAtBootstrap.map((key) => {
            const payload = postBootstrapPayloads[key];
            const serialized = stableStringify(payload);
            return writeSectionDoc(uid, key, payload, serialized).catch(() => {
              // Handled inside writeSectionDoc
            });
          })
        );
      }

      if (cancelled) return;
      if (dirtySectionsRef.current.size === 0) {
        setSyncStatus('synced');
      }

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

            existingSectionDocsRef.current.add(key);

            // Never clobber local edits that are still dirty, debounced, or in flight
            if (
              dirtySectionsRef.current.has(key) ||
              pendingTimersRef.current[key] !== undefined ||
              (inFlightCountsRef.current[key] ?? 0) > 0
            ) {
              return;
            }

            const sanitized = stripUndefined(docData.payload);
            const serialized = stableStringify(sanitized);

            if (lastSyncedJsonRef.current[key] === serialized) return;
            lastSyncedJsonRef.current[key] = serialized;
            prevSectionJsonRef.current[key] = serialized;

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

  // Push changed local sections to Firestore with short debounce (and track pre-bootstrap edits)
  useEffect(() => {
    const uid = user?.uid;
    const payloads = extractSectionPayloads(state);

    for (const key of SECTION_KEYS) {
      const payload = payloads[key];
      const serialized = stableStringify(payload);
      const prevLocal = prevSectionJsonRef.current[key];

      if (prevLocal === undefined) {
        prevSectionJsonRef.current[key] = serialized;
        continue;
      }

      if (prevLocal === serialized && !dirtySectionsRef.current.has(key)) {
        continue;
      }

      prevSectionJsonRef.current[key] = serialized;

      if (!cloudReadyRef.current || !uid || !user?.emailVerified) {
        if (uid && user?.emailVerified) {
          dirtySectionsRef.current.add(key);
        }
        continue;
      }

      if (lastSyncedJsonRef.current[key] === serialized) {
        dirtySectionsRef.current.delete(key);
        continue;
      }

      dirtySectionsRef.current.add(key);
      const existingTimer = pendingTimersRef.current[key];
      if (existingTimer !== undefined) {
        window.clearTimeout(existingTimer);
      }

      pendingTimersRef.current[key] = window.setTimeout(() => {
        delete pendingTimersRef.current[key];
        const latestPayload = extractSectionPayloads(latestStateRef.current)[key];
        const latestSerialized = stableStringify(latestPayload);
        void writeSectionDoc(uid, key, latestPayload, latestSerialized).catch(() => {
          // Handled inside writeSectionDoc
        });
      }, 250);
    }
  }, [state, user?.uid, user?.emailVerified, writeSectionDoc]);

  // Flush pending debounced writes before tab hide / reload so nothing is lost
  useEffect(() => {
    const flushPendingWrites = () => {
      const uid = user?.uid;
      if (!cloudReadyRef.current || !uid || !user?.emailVerified) return;
      const payloads = extractSectionPayloads(latestStateRef.current);
      for (const key of SECTION_KEYS) {
        const timer = pendingTimersRef.current[key];
        if (timer !== undefined) {
          window.clearTimeout(timer);
          delete pendingTimersRef.current[key];
        }
        if (dirtySectionsRef.current.has(key)) {
          const payload = payloads[key];
          const serialized = stableStringify(payload);
          void writeSectionDoc(uid, key, payload, serialized).catch(() => {
            // Handled inside writeSectionDoc
          });
        }
      }
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        flushPendingWrites();
      }
    };

    window.addEventListener('pagehide', flushPendingWrites);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      window.removeEventListener('pagehide', flushPendingWrites);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [user?.uid, user?.emailVerified, writeSectionDoc]);

  const clearSyncError = useCallback(() => {
    setSyncError(null);
  }, []);

  const signInWithGoogle = useCallback(async (): Promise<{ ok: boolean; error?: string }> => {
    setAuthBusy(true);
    try {
      setSyncError(null);
      await signInWithPopup(auth, googleProvider);
      return { ok: true };
    } catch (error) {
      const code = (error as { code?: string })?.code ?? '';
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        return { ok: false };
      }
      const host = typeof window !== 'undefined' ? window.location.hostname : '';
      let msg = 'Não foi possível entrar com o Google. Tente novamente.';
      if (code === 'auth/unauthorized-domain') {
        msg = `O domínio "${host}" não está autorizado no Firebase. Adicione-o em Authentication > Settings > Authorized domains no Console do Firebase.`;
      } else if (code === 'auth/popup-blocked') {
        msg =
          'O navegador bloqueou a janela do Google. Abra o link direto no Safari ou Chrome (fora do WhatsApp), permita pop-ups e tente novamente.';
      } else if (code === 'auth/web-storage-unsupported') {
        msg =
          'Este navegador bloqueou cookies/armazenamento necessários para o login. Desative o bloqueio de cookies ou abra direto no Safari/Chrome.';
      } else if (code === 'auth/operation-not-allowed') {
        msg = 'O login com Google não está ativado no Firebase Authentication deste projeto.';
      } else if (code === 'auth/network-request-failed') {
        msg = 'Falha de conexão ao tentar entrar com o Google. Verifique sua internet.';
      } else if (code) {
        msg = `Não foi possível entrar com o Google (${code}). Tente abrir o app direto no Safari ou Chrome.`;
      }
      setSyncError(msg);
      return { ok: false, error: msg };
    } finally {
      setAuthBusy(false);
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
        const serialized = stableStringify(payload);
        dirtySectionsRef.current.add(key);
        await writeSectionDoc(uid, key, payload, serialized);
      })
    );
    if (dirtySectionsRef.current.size === 0) {
      setSyncStatus('synced');
    }
  }, [user?.uid, user?.emailVerified, writeSectionDoc]);

  const updateProfile = useCallback((patch: Partial<UserProfile>) => {
    const todayISO = formatDateISO(new Date());
    setState((prev) => {
      const nextProfile = { ...prev.profile, ...patch };
      const touchedHealth =
        patch.stepsToday !== undefined ||
        patch.sleepHours !== undefined ||
        patch.waterGlasses !== undefined;
      if (!touchedHealth) {
        return {
          ...prev,
          profile: nextProfile,
        };
      }
      const existingLogs = prev.healthLogs ?? [];
      const existingToday = existingLogs.find((l) => l.date === todayISO);
      const nextSteps = patch.stepsToday !== undefined ? patch.stepsToday : (existingToday?.steps ?? 0);
      const nextSleep = patch.sleepHours !== undefined ? patch.sleepHours : (existingToday?.sleepHours ?? 0);
      const nextWater = patch.waterGlasses !== undefined ? patch.waterGlasses : (existingToday?.waterGlasses ?? 0);
      const syncedProfile = {
        ...nextProfile,
        stepsToday: nextSteps,
        sleepHours: nextSleep,
        waterGlasses: nextWater,
      };
      const updatedToday: HealthLog = {
        date: todayISO,
        steps: nextSteps,
        sleepHours: nextSleep,
        waterGlasses: nextWater,
        ...(existingToday?.energyLevel ? { energyLevel: existingToday.energyLevel } : {}),
        ...(existingToday?.note ? { note: existingToday.note } : {}),
      };
      const nextLogs = existingToday
        ? existingLogs.map((l) => (l.date === todayISO ? updatedToday : l))
        : [updatedToday, ...existingLogs];
      return {
        ...prev,
        profile: syncedProfile,
        healthLogs: nextLogs,
      };
    });
  }, []);

  const upsertHealthLog = useCallback((entry: HealthLog) => {
    const todayISO = formatDateISO(new Date());
    setState((prev) => {
      const existingLogs = prev.healthLogs ?? [];
      const exists = existingLogs.some((l) => l.date === entry.date);
      const nextLogs = exists
        ? existingLogs.map((l) => (l.date === entry.date ? entry : l))
        : [...existingLogs, entry].sort((a, b) => a.date.localeCompare(b.date));

      const nextProfile =
        entry.date === todayISO
          ? {
              ...prev.profile,
              stepsToday: entry.steps,
              sleepHours: entry.sleepHours,
              waterGlasses: entry.waterGlasses,
            }
          : prev.profile;

      return {
        ...prev,
        profile: nextProfile,
        healthLogs: nextLogs,
      };
    });
  }, []);

  const clearHealthLog = useCallback((dateISO: string) => {
    const todayISO = formatDateISO(new Date());
    setState((prev) => {
      const nextLogs = (prev.healthLogs ?? []).filter((l) => l.date !== dateISO);
      const nextProfile =
        dateISO === todayISO
          ? {
              ...prev.profile,
              stepsToday: 0,
              sleepHours: 0,
              waterGlasses: 0,
            }
          : prev.profile;

      return {
        ...prev,
        profile: nextProfile,
        healthLogs: nextLogs,
      };
    });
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
        id: `task-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        title: input.title.trim(),
        completed: false,
        priority: input.priority,
        deadline: input.deadline,
        category: input.category.trim() || 'Pessoal',
        createdAt: formatDateISO(new Date()),
      };
      setState((prev) => ({ ...prev, tasks: [newTask, ...prev.tasks] }));
    },
    []
  );

  const toggleTask = useCallback((taskId: string) => {
    setState((prev) => {
      const target = prev.tasks.find((t) => t.id === taskId);
      if (target && !target.completed) {
        window.setTimeout(
          () => recordTaskCompleted(target.id, target.title, target.priority),
          0
        );
      }
      return {
        ...prev,
        tasks: prev.tasks.map((t) => (t.id === taskId ? { ...t, completed: !t.completed } : t)),
      };
    });
  }, []);

  const deleteTask = useCallback((taskId: string) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.filter((t) => t.id !== taskId),
    }));
  }, []);

  const addReminder = useCallback((text: string, pinned = false) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const newReminder: ReminderItem = {
      id: `rem-${Date.now()}`,
      text: trimmed.slice(0, 240),
      done: false,
      pinned,
      createdAt: formatDateISO(new Date()),
    };
    setState((prev) => ({
      ...prev,
      reminders: [newReminder, ...(prev.reminders ?? [])],
    }));
  }, []);

  const toggleReminder = useCallback((reminderId: string) => {
    setState((prev) => ({
      ...prev,
      reminders: (prev.reminders ?? []).map((r) =>
        r.id === reminderId ? { ...r, done: !r.done } : r
      ),
    }));
  }, []);

  const togglePinReminder = useCallback((reminderId: string) => {
    setState((prev) => ({
      ...prev,
      reminders: (prev.reminders ?? []).map((r) =>
        r.id === reminderId ? { ...r, pinned: !r.pinned } : r
      ),
    }));
  }, []);

  const deleteReminder = useCallback((reminderId: string) => {
    setState((prev) => ({
      ...prev,
      reminders: (prev.reminders ?? []).filter((r) => r.id !== reminderId),
    }));
  }, []);

  const clearDoneReminders = useCallback(() => {
    setState((prev) => ({
      ...prev,
      reminders: (prev.reminders ?? []).filter((r) => !r.done),
    }));
  }, []);

  const addExpense = useCallback(
    (input: { description: string; amount: number; category: ExpenseCategory; date?: string }) => {
      const safeAmount = Number.isFinite(input.amount) ? Math.max(0, input.amount) : 0;
      const newExpense: ExpenseItem = {
        id: `exp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        description: input.description.trim(),
        amount: safeAmount,
        category: input.category,
        date: input.date?.trim() || formatDateISO(new Date()),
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

  const addInstallment = useCallback((input: Omit<InstallmentItem, 'id'>) => {
    const total = Math.max(1, Math.round(input.totalInstallments || 1));
    const paid = Math.min(total, Math.max(0, Math.round(input.paidInstallments || 0)));
    const newItem: InstallmentItem = {
      id: `inst-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title: input.title.trim(),
      ...(input.where?.trim() ? { where: input.where.trim() } : {}),
      installmentAmount: Number.isFinite(input.installmentAmount)
        ? Math.max(0, Math.round(input.installmentAmount * 100) / 100)
        : 0,
      paidInstallments: paid,
      totalInstallments: total,
      ...(input.dueDay && input.dueDay >= 1 && input.dueDay <= 31
        ? { dueDay: Math.round(input.dueDay) }
        : {}),
    };
    setState((prev) => ({
      ...prev,
      installments: [newItem, ...(prev.installments ?? [])],
    }));
  }, []);

  const updateInstallment = useCallback(
    (id: string, patch: Partial<Omit<InstallmentItem, 'id'>>) => {
      setState((prev) => ({
        ...prev,
        installments: (prev.installments ?? []).map((item) => {
          if (item.id !== id) return item;
          const total = Math.max(
            1,
            Math.round(patch.totalInstallments ?? item.totalInstallments)
          );
          const paid = Math.min(
            total,
            Math.max(0, Math.round(patch.paidInstallments ?? item.paidInstallments))
          );
          return {
            ...item,
            ...patch,
            totalInstallments: total,
            paidInstallments: paid,
          };
        }),
      }));
    },
    []
  );

  const payNextInstallment = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      installments: (prev.installments ?? []).map((item) =>
        item.id === id
          ? {
              ...item,
              paidInstallments: Math.min(item.totalInstallments, item.paidInstallments + 1),
            }
          : item
      ),
    }));
  }, []);

  const undoInstallmentPayment = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      installments: (prev.installments ?? []).map((item) =>
        item.id === id
          ? { ...item, paidInstallments: Math.max(0, item.paidInstallments - 1) }
          : item
      ),
    }));
  }, []);

  const deleteInstallment = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      installments: (prev.installments ?? []).filter((item) => item.id !== id),
    }));
  }, []);

  const updateMediaProgress = useCallback((mediaId: string, newProgress: number) => {
    setState((prev) => ({
      ...prev,
      media: prev.media.map((m) => {
        if (m.id !== mediaId) return m;
        const clamped = Math.max(0, Math.min(m.totalProgress, Math.round(newProgress)));
        if (clamped !== m.currentProgress && clamped > 0) {
          window.setTimeout(() => recordMediaActivity(m.id, m.title), 0);
        }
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

  const addMediaComment = useCallback(
    (mediaId: string, text: string, progressRef?: number) => {
      const trimmed = text.trim();
      if (!trimmed) return;
      const newComment = {
        id: `mc-${Date.now()}`,
        text: trimmed,
        date: formatDateISO(new Date()),
        ...(progressRef !== undefined && !Number.isNaN(progressRef) && progressRef > 0
          ? { progressRef: Math.round(progressRef) }
          : {}),
      };
      setState((prev) => ({
        ...prev,
        media: prev.media.map((m) =>
          m.id === mediaId
            ? { ...m, comments: [newComment, ...(m.comments ?? [])] }
            : m
        ),
      }));
    },
    []
  );

  const deleteMediaComment = useCallback((mediaId: string, commentId: string) => {
    setState((prev) => ({
      ...prev,
      media: prev.media.map((m) =>
        m.id === mediaId
          ? { ...m, comments: (m.comments ?? []).filter((c) => c.id !== commentId) }
          : m
      ),
    }));
  }, []);

  const updateMediaRating = useCallback((mediaId: string, rating: number | undefined) => {
    setState((prev) => ({
      ...prev,
      media: prev.media.map((m) => {
        if (m.id !== mediaId) return m;
        if (rating === undefined) {
          const { rating: _removed, ...rest } = m;
          return rest;
        }
        return { ...m, rating: Math.max(1, Math.min(5, Math.round(rating))) };
      }),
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

  const updateCareerItem = useCallback((id: string, patch: Partial<Omit<CareerItem, 'id'>>) => {
    setState((prev) => ({
      ...prev,
      career: prev.career.map((c) => (c.id === id ? { ...c, ...patch } : c)),
    }));
  }, []);

  const updateCareerStatus = useCallback((id: string, status: CareerItem['status']) => {
    setState((prev) => ({
      ...prev,
      career: prev.career.map((c) => (c.id === id ? { ...c, status } : c)),
    }));
  }, []);

  const deleteCareerItem = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      career: prev.career.filter((c) => c.id !== id),
    }));
  }, []);

  const addBrisaSession = useCallback((input: Omit<BrisaSessionItem, 'id'>) => {
    const newSession: BrisaSessionItem = {
      ...input,
      id: `bs-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      date: input.date?.trim() || formatDateISO(new Date()),
      time: input.time?.trim() || '00:00',
      grams: Number.isFinite(input.grams) ? Math.max(0, Math.round(input.grams * 100) / 100) : 0,
      material: input.material.trim() || 'Outro',
      effects: Array.isArray(input.effects) ? input.effects : [],
    };
    setState((prev) => ({
      ...prev,
      brisaSessions: [newSession, ...(prev.brisaSessions ?? [])],
    }));
  }, []);

  const updateBrisaSession = useCallback(
    (id: string, patch: Partial<Omit<BrisaSessionItem, 'id'>>) => {
      setState((prev) => ({
        ...prev,
        brisaSessions: (prev.brisaSessions ?? []).map((s) =>
          s.id === id ? { ...s, ...patch } : s
        ),
      }));
    },
    []
  );

  const toggleBrisaSessionFavorite = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      brisaSessions: (prev.brisaSessions ?? []).map((s) =>
        s.id === id ? { ...s, favorite: !s.favorite } : s
      ),
    }));
  }, []);

  const deleteBrisaSession = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      brisaSessions: (prev.brisaSessions ?? []).filter((s) => s.id !== id),
    }));
  }, []);

  const addBrisaPurchase = useCallback((input: Omit<BrisaPurchaseItem, 'id'>) => {
    const newPurchase: BrisaPurchaseItem = {
      ...input,
      id: `bp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      date: input.date?.trim() || formatDateISO(new Date()),
      time: input.time?.trim() || '00:00',
      material: input.material.trim() || 'Outro',
      grams: Number.isFinite(input.grams) ? Math.max(0, Math.round(input.grams * 100) / 100) : 0,
      price: Number.isFinite(input.price) ? Math.max(0, Math.round(input.price * 100) / 100) : 0,
    };
    setState((prev) => ({
      ...prev,
      brisaPurchases: [newPurchase, ...(prev.brisaPurchases ?? [])],
    }));
  }, []);

  const updateBrisaPurchase = useCallback(
    (id: string, patch: Partial<Omit<BrisaPurchaseItem, 'id'>>) => {
      setState((prev) => ({
        ...prev,
        brisaPurchases: (prev.brisaPurchases ?? []).map((p) =>
          p.id === id ? { ...p, ...patch } : p
        ),
      }));
    },
    []
  );

  const toggleBrisaPurchaseFavorite = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      brisaPurchases: (prev.brisaPurchases ?? []).map((p) =>
        p.id === id ? { ...p, favorite: !p.favorite } : p
      ),
    }));
  }, []);

  const deleteBrisaPurchase = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      brisaPurchases: (prev.brisaPurchases ?? []).filter((p) => p.id !== id),
    }));
  }, []);

  const exportBackupJSON = useCallback((): string => {
    return JSON.stringify(
      {
        ...state,
        recreio: exportRecreioBackupData(),
      },
      null,
      2
    );
  }, [state]);

  const importBackupJSON = useCallback((jsonText: string): { ok: boolean; error?: string } => {
    try {
      const parsed = JSON.parse(jsonText) as Partial<LifeOSState> & { recreio?: unknown };
      if (!parsed || typeof parsed !== 'object' || !parsed.profile || !Array.isArray(parsed.tasks)) {
        return { ok: false, error: 'Arquivo JSON inválido para o formato do Cami.' };
      }
      const fallback = createInitialState();
      setState({
        profile: { ...fallback.profile, ...parsed.profile },
        healthLogs: Array.isArray(parsed.healthLogs) ? parsed.healthLogs : fallback.healthLogs,
        habits: Array.isArray(parsed.habits) ? parsed.habits : fallback.habits,
        tasks: Array.isArray(parsed.tasks) ? parsed.tasks : fallback.tasks,
        reminders: Array.isArray(parsed.reminders) ? parsed.reminders : fallback.reminders,
        expenses: Array.isArray(parsed.expenses) ? parsed.expenses : fallback.expenses,
        fixedBills: Array.isArray(parsed.fixedBills) ? parsed.fixedBills : fallback.fixedBills,
        balances: Array.isArray(parsed.balances) ? parsed.balances : fallback.balances,
        debts: Array.isArray(parsed.debts) ? parsed.debts : fallback.debts,
        installments: Array.isArray(parsed.installments) ? parsed.installments : [],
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
        brisaSessions: Array.isArray(parsed.brisaSessions) ? parsed.brisaSessions : [],
        brisaPurchases: Array.isArray(parsed.brisaPurchases) ? parsed.brisaPurchases : [],
      });
      if (parsed.recreio) {
        importRecreioBackupData(parsed.recreio);
      }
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
    upsertHealthLog,
    clearHealthLog,
    toggleHabitToday,
    addHabit,
    updateHabit,
    deleteHabit,
    setMoodForDate,
    addTask,
    toggleTask,
    deleteTask,
    addReminder,
    toggleReminder,
    togglePinReminder,
    deleteReminder,
    clearDoneReminders,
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
    addInstallment,
    updateInstallment,
    payNextInstallment,
    undoInstallmentPayment,
    deleteInstallment,
    updateMediaProgress,
    addMedia,
    deleteMedia,
    addMediaComment,
    deleteMediaComment,
    updateMediaRating,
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
    updateCareerItem,
    updateCareerStatus,
    deleteCareerItem,
    addBrisaSession,
    updateBrisaSession,
    toggleBrisaSessionFavorite,
    deleteBrisaSession,
    addBrisaPurchase,
    updateBrisaPurchase,
    toggleBrisaPurchaseFavorite,
    deleteBrisaPurchase,
    exportBackupJSON,
    importBackupJSON,
    resetToDefault,
    user,
    authReady,
    authBusy,
    syncStatus,
    syncError,
    clearSyncError,
    signInWithGoogle,
    signOutCloud,
    pushLocalStateToCloud,
  };
}
