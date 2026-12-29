import WrapPages from "@/layouts/WrapPages";
import {
  useBanners,
  BannerHeader,
  BannerFilters,
  BannerTable,
  BannerFormModal,
} from "@/features/banners";

export function Banners() {
  const b = useBanners();

  return (
    <>
      <WrapPages
        header={<BannerHeader onNewBannerClick={b.openCreateModal} />}
        content={
          <div className="space-y-4 w-full h-full flex flex-col min-h-0">
            <BannerFilters
              searchQuery={b.searchQuery}
              onSearchChange={b.setSearchQuery}
              filterStatus={b.filterStatus}
              onFilterChange={b.setFilterStatus}
              viewMode={b.viewMode}
              onViewModeChange={b.setViewMode}
              stats={b.stats}
            />
            <div className="flex-1 bg-white rounded-xl border border-[#e2e8f0] shadow-xs flex flex-col justify-between overflow-hidden p-2 sm:p-4 min-h-0">
              <BannerTable
                banners={b.paginatedBanners}
                totalFilteredCount={b.filteredBanners.length}
                isLoading={b.isLoading}
                viewMode={b.viewMode}
                currentPage={b.currentPage}
                itemsPerPage={b.itemsPerPage}
                onPageChange={b.setCurrentPage}
                onItemsPerPageChange={b.setItemsPerPage}
                onEdit={b.openEditModal}
                onDelete={b.handleDeleteBanner}
                onToggleStatus={b.handleToggleStatus}
                onReorder={b.handleReorder}
              />
            </div>
          </div>
        }
      />
      <BannerFormModal
        isOpen={b.isModalOpen}
        onClose={b.closeModal}
        onSave={b.handleSaveBanner}
        onSaveAsTemplate={b.handleSaveAsTemplate}
        editingBanner={b.editingBanner}
      />
    </>
  );
}

export default Banners;
