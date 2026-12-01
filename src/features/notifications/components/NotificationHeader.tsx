import { AlertTriangle, Bell, Check, CheckCircle2, Info } from "lucide-react";

export function getNotificationTypeIcon(type: string) {
  switch (type) {
    case "WARNING":
      return <AlertTriangle size={16} className="text-amber-500" />;
    case "SUCCESS":
      return <CheckCircle2 size={16} className="text-emerald-500" />;
    case "DANGER":
      return <AlertTriangle size={16} className="text-red-500" />;
    default:
      return <Info size={16} className="text-[#44abff]" />;
  }
}

export function NotificationHeader() {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 w-full">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-2xl bg-[#0f1e36] text-white flex items-center justify-center">
          <Bell size={20} className="text-[#44abff]" />
        </div>
        <div>
          <h2 className="text-lg font-black text-[#0f1e36] tracking-tight">Central de Notificações</h2>
          <p className="text-xs text-gray-400 font-medium">Comunicação e avisos institucionais</p>
        </div>
      </div>
    </div>
  );
}

export function NotificationMarkAllButton({ onMarkAllRead }: { onMarkAllRead: () => void }) {
  return (
    <div className="flex justify-end w-full">
      <button
        onClick={onMarkAllRead}
        className="text-xs font-bold text-[#44abff] hover:text-[#0f1e36] transition-colors flex items-center gap-1"
      >
        <Check size={14} />
        Marcar todas como lidas
      </button>
    </div>
  );
}
