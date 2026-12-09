import { useState, useEffect, useCallback, useMemo } from "react";
import { logService, type AuditLogItem, type LogService } from "../services/log.service";

export function useAuditLogs(service: LogService = logService) {
  const [logs, setLogs] = useState<AuditLogItem[]>([]);
  const [total, setTotal] = useState<number>(0);
  const [page, setPage] = useState<number>(1);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [moduleFilter, setModuleFilter] = useState<string>("");
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const loadLogs = useCallback(async () => {
    setIsLoading(true);
    const res = await service.getLogs({
      page,
      limit: 20,
      module: moduleFilter || undefined,
    });
    setLogs(res.items || []);
    setTotal(res.total || 0);
    setTotalPages(res.totalPages || Math.ceil((res.total || 0) / 20) || 1);
    setIsLoading(false);
  }, [service, page, moduleFilter]);

  useEffect(() => {
    loadLogs();
  }, [loadLogs]);

  const filteredLogs = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return logs;
    return logs.filter(
      (log) =>
        log.action.toLowerCase().includes(q) ||
        log.module.toLowerCase().includes(q) ||
        (log.details && log.details.toLowerCase().includes(q)) ||
        (log.user?.firstName && log.user.firstName.toLowerCase().includes(q)) ||
        (log.user?.email && log.user.email.toLowerCase().includes(q))
    );
  }, [logs, searchTerm]);

  const handleModuleFilterChange = (mod: string) => {
    setModuleFilter(mod);
    setPage(1);
  };

  return {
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
  };
}
