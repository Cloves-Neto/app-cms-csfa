import { AlertTriangle, History } from "lucide-react";
import { TableSkeleton } from "@/components/common/Skeleton";
import { EmptyState } from "@/components/common/EmptyState";
import type { AppNotification } from "../services/notification.service";

interface NotificationHistoryListProps {
  history: AppNotification[];
  isLoading: boolean;
  onResend: (item: AppNotification) => void;
  onDelete: (id: string) => void;
}

export function NotificationHistoryList({
  history,
  isLoading,
  onResend,
  onDelete,
}: NotificationHistoryListProps) {
  if (isLoading) {
    return (
      <div className="pt-2">
        <TableSkeleton rows={4} />
      </div>
    );
  }

  if (history.length === 0) {
    return <EmptyState title="Nenhum envio" description="Nenhum envio registrado no momento." />;
  }

  return (
    <div className="space-y-3 text-left">
      {history.map((item) => (
        <div key={item.id} className="p-4 rounded-lg border border-[#e2e8f0] bg-gray-50/50 space-y-1">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-[#0f1e36]">{item.title}</span>
              <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-white border border-gray-200 text-gray-600">
                {item.isGlobal
                  ? "Destino: Todos"
                  : item.targetRoles && item.targetRoles.length > 0
                  ? `Destino: Perfis ${item.targetRoles.join(", ")}`
                  : item.targetUser
                  ? `Destino: ${item.targetUser.firstName || item.targetUser.email}`
                  : "Destino: Indefinido"}
              </span>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-[11px] text-[#64748b]">
                {new Date(item.createdAt).toLocaleDateString("pt-BR")}
              </span>
              <div className="flex items-center gap-2">
                <button onClick={() => onResend(item)} className="text-[#44abff] hover:text-[#0f1e36] p-1" title="Reenviar">
                  <History size={14} />
                </button>
                <button onClick={() => onDelete(item.id)} className="text-red-400 hover:text-red-600 p-1" title="Excluir">
                  <AlertTriangle size={14} />
                </button>
              </div>
            </div>
          </div>
          <p className="text-xs text-gray-600 leading-relaxed">{item.message}</p>
          {item.attachmentUrl && (
            <div className="mt-2 text-[11px] text-blue-500 font-bold">📎 Anexo ({item.attachmentType})</div>
          )}
        </div>
      ))}
    </div>
  );
}
