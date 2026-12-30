import WrapPages from "@/layouts/WrapPages";
import {
  useTags,
  TagHeader,
  TagFilters,
  TagTable,
  TagFormModal,
  PinnedTagsBar,
} from "@/features/tags";

export function Tags() {
  const t = useTags();

  return (
    <>
      <WrapPages
        header={<TagHeader onNewTagClick={t.openCreateModal} />}
        content={
          <div className="space-y-4 w-full h-full flex flex-col min-h-0">
            <PinnedTagsBar
              pinnedTags={t.pinnedTags}
              maxPinnedTags={t.maxPinnedTags}
              error={t.error}
              onMove={t.handleMovePinnedTag}
              onUnpin={t.handleTogglePin}
            />
            <TagFilters
              searchQuery={t.searchQuery}
              onSearchChange={t.setSearchQuery}
              filterStatus={t.filterStatus}
              onFilterChange={t.setFilterStatus}
              stats={t.stats}
            />
            <div className="flex-1 bg-white rounded-xl border border-[#e2e8f0] shadow-xs flex flex-col justify-between overflow-hidden p-2 sm:p-4 min-h-0">
              <TagTable
                tags={t.paginatedTags}
                totalFilteredCount={t.filteredTags.length}
                isLoading={t.isLoading}
                currentPage={t.currentPage}
                itemsPerPage={t.itemsPerPage}
                onPageChange={t.setCurrentPage}
                onItemsPerPageChange={t.setItemsPerPage}
                onEdit={t.openEditModal}
                onDelete={t.handleDeleteTag}
                onToggleStatus={t.handleToggleStatus}
                onTogglePin={t.handleTogglePin}
                canPinMore={t.pinnedTags.length < t.maxPinnedTags}
              />
            </div>
          </div>
        }
      />
      <TagFormModal
        isOpen={t.isModalOpen}
        onClose={t.closeModal}
        onSave={t.handleSaveTag}
        editingTag={t.editingTag}
      />
    </>
  );
}

export default Tags;
