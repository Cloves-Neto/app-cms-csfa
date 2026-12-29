import { Search } from "lucide-react";

interface SchoolMaterialFiltersProps {
  totalCount: number;
  searchTerm: string;
  onSearchChange: (value: string) => void;
}

export function SchoolMaterialFilters({
  totalCount,
  searchTerm,
  onSearchChange,
}: SchoolMaterialFiltersProps) {
  return (
    <div className="bg-white rounded-xl border border-[#e2e8f0] p-4 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3 shrink-0">
      <div className="flex items-center gap-1.5 overflow-x-auto pb-2 md:pb-0">
        <button className="px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all flex items-center gap-1.5 bg-[#0f1e36] text-white shadow-xs">
          Todos os Materiais
          <span className="text-[11px] px-1.5 py-0.5 rounded-full bg-[#44abff] text-[#0f1e36]">
            {totalCount}
          </span>
        </button>
      </div>

      <div className="relative w-full md:w-72">
        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#64748b]" />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Buscar material..."
          className="w-full pl-8 pr-3 py-2 text-xs rounded-xl bg-gray-50 border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#44abff]/30 text-[#0f1e36]"
        />
      </div>
    </div>
  );
}
