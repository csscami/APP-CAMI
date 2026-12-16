import React, { useState } from 'react';
import { NavTab } from './types/lifeos';
import { formatDateISO } from './data/initialState';
import { useLifeOSStore } from './hooks/useLifeOSStore';
import { TopNav } from './components/TopNav';
import { QuickModals, QuickModalType } from './components/QuickModals';
import { HabitManagerModal } from './components/HabitManagerModal';
import { WelcomeCard } from './components/bento/WelcomeCard';
import { HabitsCard } from './components/bento/HabitsCard';
import { MoodCalendarCard } from './components/bento/MoodCalendarCard';
import { ExpensesCard } from './components/bento/ExpensesCard';
import { TasksCard } from './components/bento/TasksCard';
import { MediaCard } from './components/bento/MediaCard';
import { GoalsCard } from './components/bento/GoalsCard';
import { WeeklyAgendaCard } from './components/bento/WeeklyAgendaCard';
import { AgendaView, TarefasView } from './components/views/AgendaAndGoalsViews';
import { MetasView } from './components/views/MetasView';
import { SaudeView } from './components/views/WellnessViews';
import { FitnessView } from './components/views/FitnessView';
import { NutricaoView } from './components/views/NutricaoView';
import { CasaView } from './components/views/FinanceAndHomeViews';
import { FinancasView } from './components/views/FinancasView';
import {
  DiarioView,
  CarreiraView,
  EntretenimentoView,
} from './components/views/GrowthAndMediaViews';
import { EstudosView } from './components/views/EstudosView';
import { SettingsView } from './components/views/SettingsView';

export default function App() {
  const [activeTab, setActiveTab] = useState<NavTab>('Início');
  const [quickModal, setQuickModal] = useState<QuickModalType>(null);
  const [defaultEventDate, setDefaultEventDate] = useState<string | undefined>(undefined);
  const [habitManagerOpen, setHabitManagerOpen] = useState(false);
  const [habitManagerMode, setHabitManagerMode] = useState<'list' | 'add'>('list');
  const [habitManagerEditId, setHabitManagerEditId] = useState<string | null>(null);

  const {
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
  } = useLifeOSStore();

  const todayISO = formatDateISO(new Date());
  const eventsTodayCount = state.events.filter((e) => e.date === todayISO).length;
  const pendingTasksCount = state.tasks.filter((t) => !t.completed).length;
  const habitsDoneToday = state.habits.filter((h) => h.completedDates.includes(todayISO)).length;

  const openAddBlockForDate = (dateISO: string) => {
    setDefaultEventDate(dateISO);
    setQuickModal('event');
  };

  const openHabitManager = (editHabitId?: string, addMode = false) => {
    setHabitManagerEditId(editHabitId ?? null);
    setHabitManagerMode(addMode ? 'add' : 'list');
    setHabitManagerOpen(true);
  };

  return (
    <div className="min-h-screen bg-[#FDF5F7] text-[#26131D] flex flex-col">
      <TopNav
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        user={user}
        syncStatus={syncStatus}
        onSignInGoogle={() => void signInWithGoogle()}
      />

      <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {activeTab === 'Início' && (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5 items-start">
            {/* Coluna Esquerda: Boas-vindas, Entretenimento e Gastos */}
            <div className="flex flex-col gap-5">
              <WelcomeCard
                profile={state.profile}
                eventsTodayCount={eventsTodayCount}
                pendingTasksCount={pendingTasksCount}
                habitsDoneToday={habitsDoneToday}
                totalHabits={state.habits.length}
                onUpdateProfile={updateProfile}
                onOpenSettings={() => setActiveTab('Ajustes')}
              />

              <MediaCard
                media={state.media}
                onUpdateProgress={updateMediaProgress}
              />

              <ExpensesCard
                expenses={state.expenses}
                monthlyBudget={state.profile.monthlyBudget}
                onUpdateBudget={(monthlyBudget) => updateProfile({ monthlyBudget })}
                onOpenAddExpense={() => setQuickModal('expense')}
              />
            </div>

            {/* Coluna Centro: Hábitos + Botões Rápidos, Tarefas e Metas */}
            <div className="flex flex-col gap-5">
              <HabitsCard
                habits={state.habits}
                onToggleHabit={(id) => toggleHabitToday(id)}
                onOpenQuickModal={(type) => {
                  setDefaultEventDate(undefined);
                  setQuickModal(type);
                }}
                onOpenHabitManager={(editId) => openHabitManager(editId)}
                onDeleteHabit={deleteHabit}
              />

              <TasksCard
                tasks={state.tasks}
                onToggleTask={toggleTask}
                onDeleteTask={deleteTask}
                onOpenAddTask={() => setQuickModal('task')}
              />

              <GoalsCard
                goals={state.goals}
                onUpdateGoal={updateGoal}
                onToggleMilestone={toggleGoalMilestone}
              />
            </div>

            {/* Coluna Direita: Calendário Mensal e Agenda Semanal */}
            <div className="md:col-span-2 xl:col-span-1 grid grid-cols-1 md:grid-cols-2 items-start xl:flex xl:flex-col xl:items-stretch gap-5">
              <MoodCalendarCard
                moods={state.moods}
                events={state.events}
                tasks={state.tasks}
                onSelectMood={(dateStr, mood) => setMoodForDate(dateStr, mood)}
                onToggleTask={toggleTask}
                onOpenAddBlock={openAddBlockForDate}
              />

              <WeeklyAgendaCard
                events={state.events}
                onToggleEvent={toggleEventCompleted}
                onDeleteEvent={deleteEvent}
                onOpenAddBlock={openAddBlockForDate}
              />
            </div>
          </div>
        )}

        {activeTab === 'Agenda' && (
          <AgendaView
            events={state.events}
            tasks={state.tasks}
            moods={state.moods}
            onAddEvent={addEvent}
            onToggleEvent={toggleEventCompleted}
            onDeleteEvent={deleteEvent}
            onSelectMood={(dateStr, mood) => setMoodForDate(dateStr, mood)}
            onToggleTask={toggleTask}
          />
        )}

        {activeTab === 'Metas' && (
          <MetasView
            goals={state.goals}
            onAddGoal={addGoal}
            onUpdateGoal={updateGoal}
            onToggleMilestone={toggleGoalMilestone}
            onDeleteGoal={deleteGoal}
          />
        )}

        {activeTab === 'Tarefas' && (
          <TarefasView
            tasks={state.tasks}
            onAddTask={addTask}
            onToggleTask={toggleTask}
            onDeleteTask={deleteTask}
          />
        )}

        {activeTab === 'Saúde' && (
          <SaudeView
            profile={state.profile}
            habits={state.habits}
            onUpdateProfile={updateProfile}
            onToggleHabit={(id) => toggleHabitToday(id)}
            onOpenHabitManager={openHabitManager}
            onDeleteHabit={deleteHabit}
          />
        )}

        {activeTab === 'Fitness' && (
          <FitnessView
            workouts={state.workouts}
            onAddWorkout={addWorkout}
            onToggleWorkout={toggleWorkout}
            onUpdateWorkout={updateWorkout}
            onDeleteWorkout={deleteWorkout}
          />
        )}

        {activeTab === 'Nutrição' && (
          <NutricaoView
            meals={state.meals}
            caloriesGoal={state.profile.caloriesGoal}
            onUpdateCaloriesGoal={(caloriesGoal) => updateProfile({ caloriesGoal })}
            onAddMeal={addMeal}
            onToggleMeal={toggleMeal}
            onUpdateMeal={updateMeal}
            onDeleteMeal={deleteMeal}
          />
        )}

        {activeTab === 'Finanças' && (
          <FinancasView
            expenses={state.expenses}
            fixedBills={state.fixedBills ?? []}
            balances={state.balances ?? []}
            debts={state.debts ?? []}
            monthlyBudget={state.profile.monthlyBudget}
            onUpdateBudget={(monthlyBudget) => updateProfile({ monthlyBudget })}
            onAddExpense={addExpense}
            onUpdateExpense={updateExpense}
            onDeleteExpense={deleteExpense}
            onAddFixedBill={addFixedBill}
            onToggleFixedBillPaid={toggleFixedBillPaid}
            onUpdateFixedBill={updateFixedBill}
            onDeleteFixedBill={deleteFixedBill}
            onAddBalance={addBalance}
            onUpdateBalance={updateBalance}
            onDeleteBalance={deleteBalance}
            onAddDebt={addDebt}
            onToggleDebtPaid={toggleDebtPaid}
            onUpdateDebt={updateDebt}
            onDeleteDebt={deleteDebt}
          />
        )}

        {activeTab === 'Casa' && (
          <CasaView
            items={state.homeItems}
            shoppingItems={state.shoppingItems ?? []}
            onAddHomeItem={addHomeItem}
            onToggleHomeItem={toggleHomeItem}
            onDeleteHomeItem={deleteHomeItem}
            onAddShoppingItem={addShoppingItem}
            onToggleShoppingItem={toggleShoppingItem}
            onUpdateShoppingItem={updateShoppingItem}
            onDeleteShoppingItem={deleteShoppingItem}
            onUncheckAllShoppingItems={uncheckAllShoppingItems}
            onClearBoughtShoppingItems={clearBoughtShoppingItems}
          />
        )}

        {activeTab === 'Diário' && (
          <DiarioView
            entries={state.journal}
            onAddEntry={addJournalEntry}
            onDeleteEntry={deleteJournalEntry}
          />
        )}

        {activeTab === 'Estudos' && (
          <EstudosView
            studies={state.studies}
            studySessions={state.studySessions ?? []}
            onAddStudy={addStudy}
            onUpdateStudy={updateStudy}
            onDeleteStudy={deleteStudy}
            onIncrementHours={incrementStudyHours}
            onAddStudySession={addStudySession}
            onToggleStudySession={toggleStudySession}
            onDeleteStudySession={deleteStudySession}
          />
        )}

        {activeTab === 'Carreira' && (
          <CarreiraView
            items={state.career}
            onAddCareer={addCareerItem}
            onUpdateStatus={updateCareerStatus}
          />
        )}

        {activeTab === 'Entretenimento' && (
          <EntretenimentoView
            media={state.media}
            onUpdateProgress={updateMediaProgress}
            onAddMedia={addMedia}
            onDeleteMedia={deleteMedia}
          />
        )}

        {activeTab === 'Ajustes' && (
          <SettingsView
            profile={state.profile}
            user={user}
            authReady={authReady}
            syncStatus={syncStatus}
            syncError={syncError}
            onUpdateProfile={updateProfile}
            onSignInGoogle={signInWithGoogle}
            onSignOutCloud={signOutCloud}
            onPushLocalToCloud={pushLocalStateToCloud}
            onExportJSON={exportBackupJSON}
            onImportJSON={importBackupJSON}
            onResetDefault={resetToDefault}
          />
        )}
      </main>

      <QuickModals
        modalType={quickModal}
        defaultEventDate={defaultEventDate}
        onClose={() => setQuickModal(null)}
        onAddTask={addTask}
        onAddEvent={addEvent}
        onAddExpense={addExpense}
        onAddJournal={addJournalEntry}
        onAddHabit={addHabit}
      />

      <HabitManagerModal
        isOpen={habitManagerOpen}
        habits={state.habits}
        initialMode={habitManagerMode}
        initialEditHabitId={habitManagerEditId}
        onClose={() => setHabitManagerOpen(false)}
        onAddHabit={addHabit}
        onUpdateHabit={updateHabit}
        onDeleteHabit={deleteHabit}
      />
    </div>
  );
}
