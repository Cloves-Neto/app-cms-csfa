import WrapPages from "@/layouts/WrapPages";
import {
  useAuditLogs,
  AuditLogHeader,
  AuditLogFilters,
  AuditLogList,
} from "@/features/logs";

export function AuditLogsPage() {
  const {
    filteredLogs,
    total,
    page,
    totalPages,
    moduleFilter,
    searchTerm,
    isLoading,
    setPage,
    setSearchTerm,
    handleModuleFilterChange,
  } = useAuditLogs();

  return (
    <WrapPages
      header={<AuditLogHeader />}
      content={
        <div className="space-y-4 w-full h-full flex flex-col min-h-0">
          <AuditLogFilters
            moduleFilter={moduleFilter}
            onModuleFilterChange={handleModuleFilterChange}
            total={total}
            searchTerm={searchTerm}
            onSearchChange={setSearchTerm}
          />
          <AuditLogList
            logs={filteredLogs}
            isLoading={isLoading}
            page={page}
            totalPages={totalPages}
            onPageChange={setPage}
          />
        </div>
      }
    />
  );
}

export default AuditLogsPage;
