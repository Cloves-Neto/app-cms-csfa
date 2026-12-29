import { Link } from "react-router-dom";
import { FileText, Eye, Calendar, ChevronRight, Newspaper } from "lucide-react";
import type { DashboardArticleItem } from "../types/dashboard.types";
import { EmptyState } from "@/components/common/EmptyState";

interface DashboardRecentArticlesProps {
  articles: DashboardArticleItem[];
}

export function DashboardRecentArticles({ articles }: DashboardRecentArticlesProps) {
  return (
    <div className="bg-white rounded-xl border border-[#e2e8f0] shadow-[0_1px_2px_rgba(15,30,54,0.03)] flex flex-col h-full overflow-hidden">
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-slate-100 shrink-0">
        <div className="flex items-center gap-2">
          <FileText size={15} className="text-[#2993ed]" />
          <h2 className="font-bold text-sm text-[#0f1e36]">Últimas Matérias</h2>
        </div>
        <Link
          to="/dashboard/posts"
          className="text-xs font-semibold text-[#64748b] hover:text-[#0f1e36] flex items-center gap-0.5 transition-colors"
        >
          <span>Ver todos</span>
          <ChevronRight size={14} />
        </Link>
      </div>

      {articles.length === 0 ? (
        <EmptyState
          icon={<Newspaper size={26} className="text-slate-300 mb-2" />}
          title="Nenhuma matéria"
          description="Crie sua primeira postagem."
        />
      ) : (
        <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
          {articles.slice(0, 2).map((art) => (
            <Link
              key={art.id}
              to={`/dashboard/posts/editar/${art.id}`}
              className="px-4 py-2.5 hover:bg-slate-50/80 transition-colors flex items-center justify-between gap-3 group"
            >
              <div className="w-10 h-10 rounded-lg overflow-hidden shrink-0 bg-slate-100 border border-[#e2e8f0]">
                <img
                  src={art.imageUrl || "/posts/post-1-robotica.jpg"}
                  alt={art.title}
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="min-w-0 flex-1 space-y-1">
                <h3 className="font-semibold text-xs sm:text-sm text-[#0f1e36] truncate group-hover:text-[#2993ed] transition-colors">
                  {art.title}
                </h3>
                <div className="flex items-center gap-2 text-xs text-[#64748b]">
                  <span className="font-medium text-[#0f1e36]/80 truncate max-w-28">
                    {art.category}
                  </span>
                  <span>•</span>
                  <span className="truncate max-w-28">{art.author}</span>
                  <span className="hidden sm:inline">•</span>
                  <span className="hidden sm:flex items-center gap-1 shrink-0 tabular-nums">
                    <Calendar size={11} />
                    {art.date}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-1 text-xs font-medium text-[#64748b] shrink-0 tabular-nums">
                <Eye size={13} />
                <span>{art.views}</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
