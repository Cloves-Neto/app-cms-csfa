import { Inbox, Clock } from "lucide-react";

interface SubmissionHeaderProps {
  totalCount: number;
  pendingCount: number;
}

export function SubmissionHeader({ totalCount, pendingCount }: SubmissionHeaderProps) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 w-full">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-2xl bg-[#0f1e36] text-white flex items-center justify-center shadow-md">
          <Inbox size={20} className="text-[#44abff]" />
        </div>
        <div>
          <h2 className="text-lg font-black text-[#0f1e36] tracking-tight">Atendimento & Formulários</h2>
          <p className="text-xs text-gray-400 font-medium">
            Gestão centralizada de contatos, candidaturas e matrículas
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <span className="px-3 py-1.5 rounded-xl bg-white border border-gray-200 text-xs font-bold text-[#0f1e36] shadow-xs">
          Total: {totalCount}
        </span>
        {pendingCount > 0 && (
          <span className="px-3 py-1.5 rounded-xl bg-amber-50 border border-amber-200 text-xs font-bold text-amber-800 shadow-xs flex items-center gap-1">
            <Clock size={12} />
            {pendingCount} pendente(s)
          </span>
        )}
      </div>
    </div>
  );
}
