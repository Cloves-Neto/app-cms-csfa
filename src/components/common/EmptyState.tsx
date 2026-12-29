import { type ReactNode } from "react";
import { Inbox } from "lucide-react";

export interface EmptyStateProps {
  icon?: ReactNode;
  title?: string;
  description?: string;
  action?: ReactNode;
}

export function EmptyState({
  icon = (
    <div className="w-12 h-12 rounded-lg bg-slate-100 border border-[#e2e8f0] flex items-center justify-center text-[#64748b] mb-3.5">
      <Inbox size={22} />
    </div>
  ),
  title = "Nenhum resultado encontrado",
  description = "Não encontramos nenhum item correspondente aos seus critérios de busca ou filtros.",
  action,
}: EmptyStateProps) {
  return (
    <div className="flex-1 flex flex-col items-center justify-center py-14 px-4 text-center w-full h-full min-h-[220px]">
      {icon}
      <h3 className="text-base font-bold text-[#0f1e36] mb-1">{title}</h3>
      {description && (
        <p className="text-sm text-[#64748b] max-w-md mx-auto leading-relaxed">
          {description}
        </p>
      )}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
