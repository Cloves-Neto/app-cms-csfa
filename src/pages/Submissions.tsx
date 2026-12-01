import WrapPages from "@/layouts/WrapPages";
import {
  useSubmissions,
  SubmissionHeader,
  SubmissionFilters,
  SubmissionList,
  SubmissionDetailModal,
  SubmissionStatusPromptModal,
  SubmissionToast,
} from "@/features/submissions";

export function SubmissionsPage() {
  const s = useSubmissions();

  return (
    <>
      <WrapPages
        header={<SubmissionHeader totalCount={s.counts.totalCount} pendingCount={s.counts.pendingCount} />}
        content={
          <div className="space-y-4 w-full h-full flex flex-col min-h-0">
            <SubmissionFilters
              activeTab={s.activeTab}
              onTabChange={s.setActiveTab}
              selectedStatus={s.selectedStatus}
              onStatusChange={s.setSelectedStatus}
              searchQuery={s.searchQuery}
              onSearchChange={s.setSearchQuery}
              onSearchSubmit={s.handleSearch}
              counts={s.counts}
            />
            <SubmissionList
              submissions={s.submissions}
              isLoading={s.isLoading}
              onOpenDetail={s.handleOpenDetail}
              onDelete={s.handleDelete}
            />
          </div>
        }
      />
      <SubmissionDetailModal
        selectedItem={s.selectedItem}
        internalNotes={s.internalNotes}
        isUpdating={s.isUpdating}
        onInternalNotesChange={s.setInternalNotes}
        onClose={s.handleCloseDetail}
        onStatusClick={s.handleStatusClick}
        onSaveNotes={s.handleSaveNotes}
      />
      <SubmissionStatusPromptModal
        isOpen={s.promptModal.isOpen}
        note={s.promptModal.note}
        isUpdating={s.isUpdating}
        onNoteChange={(note) => s.setPromptModal((prev) => ({ ...prev, note }))}
        onClose={() => s.setPromptModal({ isOpen: false, newStatus: null, note: "" })}
        onConfirm={s.handleConfirmPrompt}
      />
      <SubmissionToast message={s.toastMessage} />
    </>
  );
}

export default SubmissionsPage;
