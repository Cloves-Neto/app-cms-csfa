import WrapPages from "@/layouts/WrapPages";
import {
  useAgenda,
  AgendaHeader,
  AgendaStatsCards,
  CalendarMonthView,
  DayEventsDrawer,
  AgendaFormModal,
  AgendaImportModal,
  AgendaSkeleton,
} from "@/features/agenda";

export function Agenda() {
  const a = useAgenda();

  return (
    <>
      <WrapPages
        header={
          <AgendaHeader
            onNewEventClick={() => a.setIsManageModalOpen(true)}
            onImportCsvClick={() => a.setIsImportModalOpen(true)}
            onDownloadTemplate={a.handleDownloadTemplate}
          />
        }
        actions={<AgendaStatsCards stats={a.stats} />}
        content={
          <div className="w-full h-full bg-white p-4 sm:p-6 rounded-3xl border border-gray-200/80 shadow-xs flex flex-col justify-between overflow-hidden">
            {a.isLoading ? (
              <AgendaSkeleton />
            ) : (
              <CalendarMonthView
                currentMonthName={a.currentMonthName}
                year={a.currentYear}
                calendarDays={a.calendarDays}
                selectedDay={a.selectedDay}
                onDayClick={a.handleDayClick}
                onPrevMonth={a.handlePrevMonth}
                onNextMonth={a.handleNextMonth}
              />
            )}
          </div>
        }
      />
      <DayEventsDrawer
        isOpen={a.isEventDrawerOpen}
        onClose={() => a.setIsEventDrawerOpen(false)}
        selectedDay={a.selectedDay}
        events={a.selectedDayEvents}
        monthName={a.currentMonthName}
        year={a.currentYear}
        onDeleteEvent={a.handleDeleteEvent}
      />
      <AgendaFormModal
        isOpen={a.isManageModalOpen}
        onClose={() => a.setIsManageModalOpen(false)}
        onSave={a.handleCreateEvent}
        monthName={a.currentMonthName}
        monthIndex={a.currentMonthIndex}
        year={a.currentYear}
      />
      <AgendaImportModal
        isOpen={a.isImportModalOpen}
        onClose={() => a.setIsImportModalOpen(false)}
        onImportSuccess={a.handleImportSuccess}
      />
    </>
  );
}

export default Agenda;
