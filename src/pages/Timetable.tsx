import {
  useTimetable,
  TimetableHeaderAndNextCard,
  TimetableWeekBoard,
  LessonNotesDrawer,
  ClassGroupFormModal,
  ScheduleSlotFormModal,
  PeriodTemplatesModal,
  TimetableCsvImportModal,
} from "@/features/timetable";

export default function TimetablePage() {
  const t = useTimetable();

  return (
    <div className="space-y-5 sm:space-y-6 pb-12 sm:pb-16 overflow-y-auto pr-1">
      {t.feedback && (
        <div
          className={`px-4 py-3 rounded-2xl text-xs font-bold border ${
            t.feedback.type === "success"
              ? "bg-emerald-50 text-emerald-700 border-emerald-200"
              : "bg-rose-50 text-rose-700 border-rose-200"
          }`}
        >
          {t.feedback.text}
        </div>
      )}

      <TimetableHeaderAndNextCard
        canManage={t.canManage}
        currentClass={t.currentClass}
        nextClass={t.nextClass}
        onOpenNewSlot={() => {
          t.setEditingSlot(null);
          t.setIsSlotModalOpen(true);
        }}
        onOpenNewClassGroup={() => t.setIsClassGroupModalOpen(true)}
        onOpenPeriods={() => t.setIsPeriodModalOpen(true)}
        onOpenCsvImport={() => t.setIsCsvModalOpen(true)}
        onDistribute={t.handleDistribute}
      />

      <TimetableWeekBoard
        canManage={t.canManage}
        weekDates={t.weekDates}
        canGoPrevWeek={t.canGoPrevWeek}
        canGoNextWeek={t.canGoNextWeek}
        onPrevWeek={t.goPrevWeek}
        onNextWeek={t.goNextWeek}
        onTodayWeek={t.goTodayWeek}
        teachers={t.teachers}
        classGroups={t.classGroups}
        periods={t.periods}
        selectedTeacherId={t.selectedTeacherId}
        selectedClassGroupId={t.selectedClassGroupId}
        onTeacherChange={t.setSelectedTeacherId}
        onClassGroupChange={t.setSelectedClassGroupId}
        slots={t.slots}
        notes={t.notes}
        onSelectLessonForNote={(slot, lessonDate) => t.setActiveLessonForNote({ slot, lessonDate })}
        onEditSlot={(slot) => {
          t.setEditingSlot(slot);
          t.setIsSlotModalOpen(true);
        }}
        onDeleteSlot={t.handleDeleteSlot}
      />

      <LessonNotesDrawer
        activeLesson={t.activeLessonForNote}
        notes={t.notes}
        onClose={() => t.setActiveLessonForNote(null)}
        onAddNote={t.handleAddNote}
        onDeleteNote={t.handleDeleteNote}
      />

      <ClassGroupFormModal
        isOpen={t.isClassGroupModalOpen}
        onClose={() => t.setIsClassGroupModalOpen(false)}
        grades={t.grades}
        onSave={t.handleCreateClassGroup}
      />

      <ScheduleSlotFormModal
        isOpen={t.isSlotModalOpen}
        onClose={() => {
          t.setIsSlotModalOpen(false);
          t.setEditingSlot(null);
        }}
        classGroups={t.classGroups}
        grades={t.grades}
        teachers={t.teachers}
        periods={t.periods}
        weekDates={t.weekDates}
        editingSlot={t.editingSlot}
        onSave={t.handleCreateSlot}
        onUpdate={t.handleUpdateSlot}
      />

      <PeriodTemplatesModal
        isOpen={t.isPeriodModalOpen}
        onClose={() => t.setIsPeriodModalOpen(false)}
        periods={t.periods}
        onCreate={t.handleCreatePeriod}
        onDelete={t.handleDeletePeriod}
      />

      <TimetableCsvImportModal
        isOpen={t.isCsvModalOpen}
        onClose={() => t.setIsCsvModalOpen(false)}
        onImport={t.handleImportCsv}
      />
    </div>
  );
}
