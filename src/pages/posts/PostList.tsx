import WrapPages from "@/layouts/WrapPages";
import {
  usePosts,
  PostHeader,
  PostListStats,
  PostFilters,
  PostTable,
} from "@/features/post";

/**
 * Página de Postagens & Comunicados (Alinhada ao modelo Stitch).
 */
export function PostList() {
  const {
    paginatedPosts,
    filteredPosts,
    stats,
    isLoading,
    searchQuery,
    filterStatus,
    currentPage,
    itemsPerPage,
    handleSearchChange,
    handleFilterChange,
    handleItemsPerPageChange,
    setCurrentPage,
    handleToggleStatus,
    handleDeletePost,
  } = usePosts();

  return (
    <WrapPages
      header={<PostHeader />}
      actions={<PostListStats stats={stats} />}
      content={
        <div className="space-y-4 w-full h-full flex flex-col min-h-0">
          <PostFilters
            searchQuery={searchQuery}
            onSearchChange={handleSearchChange}
            filterStatus={filterStatus}
            onFilterChange={handleFilterChange}
            stats={stats}
          />

          <div className="flex-1 bg-white rounded-xl border border-[#e2e8f0] shadow-xs flex flex-col justify-between overflow-hidden p-2 sm:p-4 min-h-0">
            <PostTable
              posts={paginatedPosts}
              totalFilteredCount={filteredPosts.length}
              isLoading={isLoading}
              currentPage={currentPage}
              itemsPerPage={itemsPerPage}
              onPageChange={setCurrentPage}
              onItemsPerPageChange={handleItemsPerPageChange}
              onToggleStatus={handleToggleStatus}
              onDelete={handleDeletePost}
            />
          </div>
        </div>
      }
    />
  );
}

export default PostList;
