import { FileText, CheckCircle2, Clock } from "lucide-react";
import type { PostStats } from "@/features/post/types/post.types";

interface PostListStatsProps {
  stats: PostStats;
}

export function PostListStats({ stats }: PostListStatsProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 w-full">
      <div className="bg-white p-4 sm:p-5 rounded-lg border border-[#e2e8f0] shadow-xs flex items-center justify-between">
        <div>
          <span className="text-xs font-semibold text-[#64748b] block">Total de Matérias</span>
          <span className="text-2xl font-black text-[#0f1e36] tabular-nums">{stats.total}</span>
        </div>
        <div className="w-10 h-10 rounded-lg bg-[#44abff]/10 text-[#00629e] flex items-center justify-center border border-[#44abff]/30">
          <FileText size={18} />
        </div>
      </div>

      <div className="bg-white p-4 sm:p-5 rounded-lg border border-[#e2e8f0] shadow-xs flex items-center justify-between">
        <div>
          <span className="text-xs font-semibold text-[#64748b] block">Publicadas</span>
          <span className="text-2xl font-black text-emerald-700 tabular-nums">
            {stats.published}
          </span>
        </div>
        <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center border border-emerald-200">
          <CheckCircle2 size={18} />
        </div>
      </div>

      <div className="bg-white p-4 sm:p-5 rounded-lg border border-[#e2e8f0] shadow-xs flex items-center justify-between">
        <div>
          <span className="text-xs font-semibold text-[#64748b] block">
            Em Revisão / Rascunho
          </span>
          <span className="text-2xl font-black text-amber-700 tabular-nums">{stats.draft}</span>
        </div>
        <div className="w-10 h-10 rounded-lg bg-amber-50 text-amber-700 flex items-center justify-center border border-amber-200">
          <Clock size={18} />
        </div>
      </div>
    </div>
  );
}
