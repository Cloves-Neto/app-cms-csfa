import { TableSkeleton } from "@/components/common/Skeleton";
import { EmptyState } from "@/components/common/EmptyState";
import type { AppNotification } from "../services/notification.service";
import { getNotificationTypeIcon } from "./NotificationHeader";

interface NotificationInboxListProps {
  notifications: AppNotification[];
  isLoading: boolean;
  onSelect: (item: AppNotification) => void;
}

export function NotificationInboxList({ notifications, isLoading, onSelect }: NotificationInboxListProps) {
  if (isLoading) {
    return (
      <div className="pt-2">
        <TableSkeleton rows={4} />
      </div>
    );
  }

  if (notifications.length === 0) {
    return <EmptyState title="Nenhuma notificação" description="Você não possui notificações no momento." />;
  }

  return (
    <div className="space-y-3">
      {notifications.slice(0, 6).map((item) => (
        <div
          key={item.id}
          onClick={() => onSelect(item)}
          className={`p-4 rounded-lg border transition-all cursor-pointer flex items-start gap-3.5 text-left group ${
            item.isRead
              ? "bg-white border-[#e2e8f0] text-gray-600 hover:border-gray-200"
              : "bg-blue-50/40 border-[#44abff]/30 text-[#0f1e36] hover:bg-blue-50 hover:shadow-xs"
          }`}
        >
          <div className="shrink-0 mt-0.5">
            {item.sender?.firstName ? (
              <div className="w-10 h-10 rounded-full bg-[#0f1e36] text-[#44abff] flex items-center justify-center text-sm font-bold shadow-xs">
                {item.sender.firstName.charAt(0)}
                {item.sender.lastName ? item.sender.lastName.charAt(0) : ""}
              </div>
            ) : (
              <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center text-[#64748b]">
                {getNotificationTypeIcon(item.type)}
              </div>
            )}
          </div>
          <div className="flex-1 min-w-0 flex flex-col justify-center min-h-[40px]">
            <div className="flex items-center justify-between gap-2">
              <h4 className="font-bold text-sm text-[#0f1e36] truncate">{item.title}</h4>
            </div>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="text-[11px] font-bold text-gray-700">
                {item.sender?.firstName ? `${item.sender.firstName} ${item.sender.lastName || ""}` : "Sistema CSFA"}
              </span>
              <span className="text-[11px] text-[#64748b]">
                • {new Date(item.createdAt).toLocaleDateString("pt-BR")}
              </span>
            </div>
            <p className="text-xs text-gray-500 leading-relaxed line-clamp-2 mt-1">{item.message}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
