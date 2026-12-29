import { History, Search, Send } from "lucide-react";
import type { NotificationTab } from "../hooks/useNotifications";

interface NotificationToolbarProps {
  activeTab: NotificationTab;
  onTabChange: (tab: NotificationTab) => void;
  canSend: boolean;
  unreadCount: number;
  readFilter: "ALL" | "READ" | "UNREAD";
  onReadFilterChange: (value: "ALL" | "READ" | "UNREAD") => void;
  dateFilter: string;
  onDateFilterChange: (value: string) => void;
  searchQuery: string;
  onSearchChange: (value: string) => void;
}

export function NotificationToolbar({
  activeTab,
  onTabChange,
  canSend,
  unreadCount,
  readFilter,
  onReadFilterChange,
  dateFilter,
  onDateFilterChange,
  searchQuery,
  onSearchChange,
}: NotificationToolbarProps) {
  return (
    <div className="bg-white rounded-xl border border-[#e2e8f0] p-4 shadow-xs flex flex-col xl:flex-row xl:items-center justify-between gap-3 shrink-0">
      <div className="flex items-center gap-1.5 overflow-x-auto pb-2 xl:pb-0">
        <button
          onClick={() => onTabChange("INBOX")}
          className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all flex items-center gap-1.5 ${
            activeTab === "INBOX" ? "bg-[#0f1e36] text-white shadow-xs" : "bg-gray-50 text-gray-600 hover:bg-gray-100"
          }`}
        >
          Caixa de Entrada
          <span
            className={`text-[11px] px-1.5 py-0.5 rounded-full ${
              activeTab === "INBOX" ? "bg-[#44abff] text-[#0f1e36]" : "bg-gray-200 text-gray-700"
            }`}
          >
            {unreadCount}
          </span>
        </button>

        {canSend && (
          <>
            <button
              onClick={() => onTabChange("SEND")}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all flex items-center gap-1.5 ${
                activeTab === "SEND" ? "bg-[#0f1e36] text-white shadow-xs" : "bg-gray-50 text-gray-600 hover:bg-gray-100"
              }`}
            >
              <Send size={14} />
              Enviar Notificação
            </button>
            <button
              onClick={() => onTabChange("HISTORY")}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all flex items-center gap-1.5 ${
                activeTab === "HISTORY" ? "bg-[#0f1e36] text-white shadow-xs" : "bg-gray-50 text-gray-600 hover:bg-gray-100"
              }`}
            >
              <History size={14} />
              Histórico
            </button>
          </>
        )}
      </div>

      {activeTab === "INBOX" && (
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={readFilter}
            onChange={(e) => onReadFilterChange(e.target.value as "ALL" | "READ" | "UNREAD")}
            className="text-xs p-2 rounded-xl bg-gray-50 border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#44abff]/30 text-[#0f1e36]"
          >
            <option value="ALL">Todas</option>
            <option value="UNREAD">Não lidas</option>
            <option value="READ">Lidas</option>
          </select>

          <input
            type="date"
            value={dateFilter}
            onChange={(e) => onDateFilterChange(e.target.value)}
            className="text-xs p-2 rounded-xl bg-gray-50 border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#44abff]/30 text-[#0f1e36]"
          />

          <div className="relative w-full sm:w-64">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#64748b]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Buscar notificações..."
              className="w-full pl-8 pr-3 py-2 text-xs rounded-xl bg-gray-50 border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#44abff]/30 text-[#0f1e36]"
            />
          </div>
        </div>
      )}
    </div>
  );
}
