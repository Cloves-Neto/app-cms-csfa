import { Search } from "lucide-react";

interface AuditLogFiltersProps {
  moduleFilter: string;
  onModuleFilterChange: (value: string) => void;
  total: number;
  searchTerm: string;
  onSearchChange: (value: string) => void;
}

export function AuditLogFilters({
  moduleFilter,
  onModuleFilterChange,
  total,
  searchTerm,
  onSearchChange,
}: AuditLogFiltersProps) {
  return (
    <div className="bg-white rounded-xl border border-[#e2e8f0] p-4 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3 shrink-0">
      <div className="flex items-center gap-1.5 overflow-x-auto pb-2 md:pb-0">
        <select
          value={moduleFilter}
          onChange={(e) => onModuleFilterChange(e.target.value)}
          className="px-3.5 py-2 rounded-xl text-xs font-bold bg-gray-50 text-gray-600 hover:bg-gray-100 border-none outline-none focus:ring-0 cursor-pointer"
        >
          <option value="">Todos os Módulos</option>
          <option value="AUTH">Autenticação</option>
          <option value="POSTS">Postagens</option>
          <option value="BANNERS">Banners</option>
          <option value="AGENDA">Agenda Escolar</option>
          <option value="USERS">Usuários</option>
          <option value="NOTIFICATIONS">Notificações</option>
          <option value="SYSTEM">Sistema</option>
        </select>
      </div>

      <div className="flex items-center gap-3 w-full md:w-auto">
        <span className="text-[11px] text-[#64748b] font-medium whitespace-nowrap">Total: {total}</span>
        <div className="relative w-full md:w-72">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#64748b]" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Buscar nos logs..."
            className="w-full pl-8 pr-3 py-2 text-xs rounded-xl bg-gray-50 border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#44abff]/30 text-[#0f1e36]"
          />
        </div>
      </div>
    </div>
  );
}
