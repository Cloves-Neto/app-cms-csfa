import WrapPages from "@/layouts/WrapPages";
import {
  useCmsGallery,
  GalleryHeader,
  SmartphoneAlbumGrid,
  AlbumDetailView,
  AlbumFormModal,
} from "@/features/gallery";

export function GaleriaPage() {
  const g = useCmsGallery();

  return (
    <>
      <WrapPages
        header={
          <GalleryHeader
            activeAlbum={g.activeAlbum}
            totalAlbums={g.allAlbumsCount}
            isUploading={g.isUploading}
            onBackToAlbums={() => g.setSelectedAlbumId(null)}
            onNewAlbumClick={g.openCreateModal}
            onUploadToActive={(files) => {
              if (g.activeAlbum) {
                g.handleUploadPhotos(g.activeAlbum.id, files);
              }
            }}
          />
        }
        content={
          g.activeAlbum ? (
            <AlbumDetailView
              album={g.activeAlbum}
              isUploading={g.isUploading}
              onUploadFiles={g.handleUploadPhotos}
              onSetCover={g.handleSetCover}
              onUpdateCaption={g.handleUpdateCaption}
              onDeletePhoto={g.handleDeletePhoto}
            />
          ) : (
            <SmartphoneAlbumGrid
              albums={g.albums}
              categories={g.categories}
              selectedCategory={g.selectedCategory}
              searchQuery={g.searchQuery}
              isLoading={g.isLoading}
              onSelectCategory={g.setSelectedCategory}
              onSearchChange={g.setSearchQuery}
              onOpenAlbum={g.setSelectedAlbumId}
              onEditAlbum={g.openEditModal}
              onDeleteAlbum={g.handleDeleteAlbum}
              onCreateClick={g.openCreateModal}
            />
          )
        }
      />

      <AlbumFormModal
        isOpen={g.isModalOpen}
        editingAlbum={g.editingAlbum}
        onClose={() => g.setIsModalOpen(false)}
        onSave={g.handleSaveAlbum}
      />
    </>
  );
}

export default GaleriaPage;
