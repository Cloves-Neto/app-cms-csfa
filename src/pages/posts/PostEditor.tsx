import WrapPages from "@/layouts/WrapPages";
import { usePostEditor, PostEditorHeader, PostEditorForm } from "@/features/post";

export function PostEditorPage() {
  const editor = usePostEditor();

  return (
    <WrapPages
      header={<PostEditorHeader isEditing={editor.isEditing} />}
      content={
        <PostEditorForm
          title={editor.title}
          onTitleChange={editor.handleTitleChange}
          slug={editor.slug}
          onSlugChange={editor.setSlug}
          excerpt={editor.excerpt}
          onExcerptChange={editor.setExcerpt}
          content={editor.content}
          onContentChange={editor.setContent}
          coverPreview={editor.coverPreview}
          onClearCover={editor.handleClearCover}
          onImageUpload={editor.handleImageUpload}
          availableTags={editor.availableTags}
          selectedTagIds={editor.selectedTagIds}
          onToggleTag={editor.toggleTag}
          isEvent={editor.isEvent}
          onIsEventChange={editor.setIsEvent}
          availableAlbums={editor.availableAlbums}
          selectedAlbum={editor.selectedAlbum}
          onSelectAlbum={editor.setSelectedAlbumId}
          isUploadingGallery={editor.isUploadingGallery}
          onUploadGalleryFiles={editor.handleGalleryUpload}
          onUpdateGalleryCaption={editor.handleUpdateGalleryCaption}
          onRemoveGalleryPhoto={editor.handleRemoveGalleryPhoto}
          reviewNotes={editor.reviewNotes}
          isUploading={editor.isUploading}
          isSaving={editor.isSaving}
          isLoading={editor.isLoading}
          canDirectPublish={editor.canDirectPublish}
          onSubmit={editor.handleSubmit}
        />
      }
    />
  );
}

export default PostEditorPage;
