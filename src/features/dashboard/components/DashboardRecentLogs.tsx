import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ShieldCheck, Activity, ChevronRight } from "lucide-react";
import { logService, type AuditLogItem } from "@/features/logs/services/log.service";
import { EmptyState } from "@/components/common/EmptyState";

export function DashboardRecentLogs() {
  const [logs, setLogs] = useState<AuditLogItem[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    let mounted = true;
    logService.getLogs({ limit: 2 }).then((res) => {
      if (mounted) {
        setLogs((res.items || []).slice(0, 2));
        setIsLoading(false);
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  const getDotColor = (action: string) => {
    if (action === "LOGIN" || action === "APPROVE_POST") return "bg-emerald-500";
    if (action === "RETURN_POST") return "bg-amber-500";
    if (action.includes("DELETE")) return "bg-rose-500";
    return "bg-[#44abff]";
  };

  return (
    <div className="bg-white rounded-xl border border-[#e2e8f0] shadow-[0_1px_2px_rgba(15,30,54,0.03)] flex flex-col h-full overflow-hidden">
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-slate-100 shrink-0">
        <div className="flex items-center gap-2">
          <ShieldCheck size={15} className="text-[#2993ed]" />
          <h3 className="font-bold text-sm text-[#0f1e36]">Auditoria</h3>
        </div>

        <Link
          to="/dashboard/logs"
          className="text-xs font-semibold text-[#64748b] hover:text-[#0f1e36] flex items-center gap-0.5 transition-colors"
        >
          <span>Ver todos</span>
          <ChevronRight size={14} />
        </Link>
      </div>

      <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
        {isLoading ? (
          <div className="py-8 flex flex-col items-center justify-center text-[#64748b] gap-2">
            <Activity className="animate-spin text-[#2993ed]" size={18} />
            <span className="text-xs">Carregando...</span>
          </div>
        ) : logs.length === 0 ? (
          <EmptyState
            icon={<ShieldCheck size={26} className="text-slate-300 mb-2" />}
            title="Nenhum log"
            description="Nenhuma atividade registrada."
          />
        ) : (
          logs.map((item) => (
            <div
              key={item.id}
              className="px-4 py-2.5 hover:bg-slate-50/80 transition-colors flex items-center justify-between gap-3 text-left"
            >
              <div className="flex items-start gap-3 min-w-0">
                <span
                  className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${getDotColor(item.action)}`}
                />
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[#0f1e36] truncate">
                    {item.details || item.action}
                  </p>
                  <p className="text-xs text-[#64748b] truncate mt-0.5">
                    {item.user ? `${item.user.firstName || item.user.email}` : "Sistema"}
                  </p>
                </div>
              </div>

              <span className="text-xs text-[#64748b] tabular-nums shrink-0">
                {new Date(item.createdAt).toLocaleTimeString("pt-BR", {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
