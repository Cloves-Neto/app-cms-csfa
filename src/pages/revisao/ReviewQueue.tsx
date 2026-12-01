import WrapPages from "@/layouts/WrapPages";
import {
  useReviewQueue,
  ReviewQueueHeader,
  ReviewQueueList,
  ReviewPreviewModal,
  ReviewReturnModal,
} from "@/features/post";

export function ReviewQueuePage() {
  const q = useReviewQueue();

  return (
    <WrapPages
      header={<ReviewQueueHeader />}
      content={
        <>
          <ReviewQueueList
            queue={q.filteredQueue}
            isLoading={q.isLoading}
            isProcessing={q.isProcessing}
            searchTerm={q.searchTerm}
            onSearchChange={q.setSearchTerm}
            onPreview={q.setPreviewPost}
            onOpenReturn={q.setSelectedPost}
            onApprove={q.handleApprove}
          />
          <ReviewPreviewModal
            post={q.previewPost}
            isProcessing={q.isProcessing}
            onClose={() => q.setPreviewPost(null)}
            onRequestReturn={q.setSelectedPost}
            onApprove={q.handleApprove}
          />
          <ReviewReturnModal
            post={q.selectedPost}
            notes={q.returnNotes}
            isProcessing={q.isProcessing}
            onNotesChange={q.setReturnNotes}
            onClose={q.closeReturnModal}
            onConfirm={q.handleReturn}
          />
        </>
      }
    />
  );
}

export default ReviewQueuePage;
