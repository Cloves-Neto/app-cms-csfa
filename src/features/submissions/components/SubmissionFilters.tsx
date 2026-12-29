import type { FormEvent } from "react";
import { Search } from "lucide-react";
import type { SubmissionStatus, SubmissionType } from "../types/submission.types";

interface SubmissionFiltersProps {
  activeTab: SubmissionType | "ALL";
  onTabChange: (tab: SubmissionType | "ALL") => void;
  selectedStatus: SubmissionStatus | "ALL";
  onStatusChange: (status: SubmissionStatus | "ALL") => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onSearchSubmit: (e: FormEvent) => void;
  counts: {
    totalCount: number;
    contactCount: number;
    careersCount: number;
    admissionsCount: number;
  };
}

export function SubmissionFilters({
  activeTab,
  onTabChange,
  selectedStatus,
  onStatusChange,
  searchQuery,
  onSearchChange,
  onSearchSubmit,
  counts,
}: SubmissionFiltersProps) {
  const tabs = [
    { id: "ALL", label: "Todos", count: counts.totalCount },
    { id: "CONTACT", label: "Fale Conosco", count: counts.contactCount },
    { id: "CAREERS", label: "Trabalhe Conosco", count: counts.careersCount },
    { id: "ADMISSIONS", label: "Matrículas", count: counts.admissionsCount },
  ];

  return (
    <div className="bg-white rounded-xl border border-[#e2e8f0] p-4 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3 shrink-0">
      <div className="flex items-center gap-1.5 overflow-x-auto pb-2 md:pb-0">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => onTabChange(tab.id as SubmissionType | "ALL")}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all flex items-center gap-1.5 ${
              activeTab === tab.id
                ? "bg-[#0f1e36] text-white shadow-xs"
                : "bg-gray-50 text-gray-600 hover:bg-gray-100"
            }`}
          >
            {tab.label}
            <span
              className={`text-[11px] px-1.5 py-0.5 rounded-full ${
                activeTab === tab.id ? "bg-[#44abff] text-[#0f1e36]" : "bg-gray-200 text-gray-700"
              }`}
            >
              {tab.count}
            </span>
          </button>
        ))}
      </div>

      <div className="flex items-center gap-2 w-full md:w-auto">
        <select
          value={selectedStatus}
          onChange={(e) => onStatusChange(e.target.value as SubmissionStatus | "ALL")}
          className="text-xs px-3 py-2 rounded-xl bg-gray-50 border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#44abff]/30 text-[#0f1e36] font-semibold"
        >
          <option value="ALL">Todos os Status</option>
          <option value="PENDING">Pendentes</option>
          <option value="REVIEWED">Em Análise</option>
          <option value="CONTACTED">Contatados</option>
          <option value="ARCHIVED">Arquivados</option>
        </select>

        <form onSubmit={onSearchSubmit} className="relative flex-1 md:w-56">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#64748b]" />
          <input
            type="text"
            placeholder="Buscar por nome, e-mail..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full pl-8 pr-3 py-2 text-xs rounded-xl bg-gray-50 border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#44abff]/30 text-[#0f1e36]"
          />
        </form>
      </div>
    </div>
  );
}
