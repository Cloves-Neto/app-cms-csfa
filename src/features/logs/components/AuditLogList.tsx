import { Clock, ShieldCheck, User } from "lucide-react";
import { EmptyState } from "@/components/common/EmptyState";
import { TableSkeleton } from "@/components/common/Skeleton";
import type { AuditLogItem } from "../services/log.service";

interface AuditLogListProps {
  logs: AuditLogItem[];
  isLoading: boolean;
  page: number;
  totalPages: number;
  onPageChange: (nextPage: number) => void;
}

const ACTION_BADGES: Record<string, { label: string; color: string }> = {
  LOGIN: { label: "Login Realizado", color: "bg-emerald-50 text-emerald-700 border-emerald-200" },
  APPROVE_POST: { label: "Post Aprovado", color: "bg-blue-50 text-blue-700 border-blue-200" },
  RETURN_POST: { label: "Post Devolvido", color: "bg-amber-50 text-amber-700 border-amber-200" },
  SUBMIT_POST_REVIEW: { label: "Revisão Solicitada", color: "bg-purple-50 text-purple-700 border-purple-200" },
  CREATE_POST: { label: "Novo Post", color: "bg-sky-50 text-sky-700 border-sky-200" },
  SEND_NOTIFICATION: { label: "Notificação Disparada", color: "bg-indigo-50 text-indigo-700 border-indigo-200" },
  CREATE_USER: { label: "Usuário Criado", color: "bg-teal-50 text-teal-700 border-teal-200" },
  CREATE_MATERIAL: { label: "Material Cadastrado", color: "bg-rose-50 text-rose-700 border-rose-200" },
  DELETE_MATERIAL: { label: "Material Removido", color: "bg-red-50 text-red-700 border-red-200" },
};

export function AuditLogList({
  logs,
  isLoading,
  page,
  totalPages,
  onPageChange,
}: AuditLogListProps) {
  return (
    <div className="flex-1 bg-white rounded-xl border border-[#e2e8f0] shadow-xs overflow-hidden flex flex-col min-h-0">
      {isLoading ? (
        <div className="pt-2">
          <TableSkeleton rows={8} />
        </div>
      ) : logs.length === 0 ? (
        <EmptyState
          icon={
            <div className="w-12 h-12 rounded-full flex items-center justify-center text-gray-300 mb-3 border-[3px] border-gray-200">
              <ShieldCheck size={24} className="text-gray-300 stroke-[2]" />
            </div>
          }
          title="Nenhum log encontrado!"
          description="As ações e eventos do sistema correspondentes aos filtros aparecerão aqui."
        />
      ) : (
        <>
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 divide-y divide-gray-100">
            {logs.map((log) => {
              const badge = ACTION_BADGES[log.action] || {
                label: log.action,
                color: "bg-gray-50 text-gray-700 border-gray-200",
              };
              return (
                <div
                  key={log.id}
                  className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-left hover:bg-gray-50/50 transition-colors px-2 rounded-lg"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${badge.color}`}>
                        {badge.label}
                      </span>
                      <span className="text-xs font-bold text-[#0f1e36]">{log.details || log.module}</span>
                    </div>
                    <div className="flex items-center gap-4 text-[11px] text-[#64748b]">
                      <span className="flex items-center gap-1 font-medium">
                        <User size={12} />
                        {log.user ? `${log.user.firstName || log.user.email} (${log.user.role})` : "Ação de Sistema"}
                      </span>
                      {log.ipAddress && <span className="text-[11px] text-[#64748b]">IP: {log.ipAddress}</span>}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 text-[11px] text-[#64748b] shrink-0 self-end sm:self-center font-medium">
                    <Clock size={12} />
                    {new Date(log.createdAt).toLocaleString("pt-BR")}
                  </div>
                </div>
              );
            })}
          </div>
          <div className="p-4 border-t border-[#e2e8f0] flex items-center justify-between bg-gray-50/50 shrink-0">
            <span className="text-xs text-gray-500 font-medium">
              Página <strong>{page}</strong> de <strong>{totalPages}</strong>
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={page <= 1 || isLoading}
                onClick={() => onPageChange(Math.max(1, page - 1))}
                className="px-3.5 py-1.5 rounded-xl border border-gray-200 bg-white text-xs font-bold text-[#0f1e36] hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                Anterior
              </button>
              <button
                type="button"
                disabled={page >= totalPages || isLoading}
                onClick={() => onPageChange(Math.min(totalPages, page + 1))}
                className="px-3.5 py-1.5 rounded-xl border border-gray-200 bg-white text-xs font-bold text-[#0f1e36] hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                Próxima
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
