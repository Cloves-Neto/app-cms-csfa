import { useState, useEffect } from "react";
import { Calendar, CheckCircle2, Eye, RotateCcw, Search, User, FileText } from "lucide-react";
import { EmptyState, Skeleton } from "@/components/common";
import type { Post } from "../types/post.types";

interface ReviewQueueListProps {
  queue: Post[];
  isLoading: boolean;
  isProcessing: boolean;
  searchTerm: string;
  onSearchChange: (q: string) => void;
  onPreview: (post: Post) => void;
  onOpenReturn: (post: Post) => void;
  onApprove: (post: Post) => void;
}

export function ReviewQueueList({
  queue,
  isLoading,
  isProcessing,
  searchTerm,
  onSearchChange,
  onPreview,
  onOpenReturn,
  onApprove,
}: ReviewQueueListProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);

  useEffect(() => {
    if (queue.length === 0) {
      setSelectedId(null);
      return;
    }
    if (!selectedId || !queue.some((p) => p.id === selectedId)) {
      setSelectedId(queue[0].id);
    }
  }, [queue, selectedId]);

  const activePost = queue.find((p) => p.id === selectedId) ?? queue[0] ?? null;

  return (
    <div className="space-y-4 w-full h-full flex flex-col min-h-0">
      {/* Barra Padronizada de Filtros e Busca */}
      <div className="bg-white rounded-xl border border-[#e2e8f0] p-4 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-2 md:pb-0">
          <button
            type="button"
            className="px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all flex items-center gap-2 bg-[#0f1e36] text-white shadow-xs"
          >
            Pendentes de Aprovação
            <span className="text-[11px] px-2 py-0.5 rounded-full bg-[#44abff] text-[#0f1e36] tabular-nums">
              {queue.length}
            </span>
          </button>
        </div>

        <div className="relative w-full md:w-72">
          <Search
            size={14}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-[#64748b]"
          />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Buscar nas matérias..."
            className="w-full pl-8 pr-3 py-2 text-xs rounded-xl bg-slate-50 border border-[#e2e8f0] focus:outline-none focus:ring-2 focus:ring-[#44abff]/30 focus:border-[#44abff] text-[#0f1e36]"
          />
        </div>
      </div>

      {/* Área Principal: Split-View 45% / 55% (Modelo Stitch) */}
      {isLoading ? (
        <div className="flex-1 grid grid-cols-1 xl:grid-cols-12 gap-5 min-h-0">
          <div className="xl:col-span-5 bg-white rounded-xl border border-[#e2e8f0] p-5 space-y-4">
            <Skeleton className="h-24 w-full rounded-lg" />
            <Skeleton className="h-24 w-full rounded-lg" />
            <Skeleton className="h-24 w-full rounded-lg" />
          </div>
          <div className="xl:col-span-7 bg-white rounded-xl border border-[#e2e8f0] p-6 space-y-4">
            <Skeleton className="h-44 w-full rounded-lg" />
            <Skeleton className="h-7 w-3/4 rounded-xl" />
            <Skeleton className="h-4 w-full rounded-xl" />
            <Skeleton className="h-4 w-5/6 rounded-xl" />
          </div>
        </div>
      ) : queue.length === 0 ? (
        <div className="flex-1 bg-white rounded-xl border border-[#e2e8f0] shadow-xs flex flex-col min-h-0">
          <EmptyState
            icon={
              <div className="w-12 h-12 rounded-lg bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600 mb-3.5">
                <CheckCircle2 size={24} />
              </div>
            }
            title="Nenhuma matéria aguardando revisão!"
            description="Todas as matérias submetidas pelos professores foram avaliadas e publicadas."
          />
        </div>
      ) : (
        <div className="flex-1 grid grid-cols-1 xl:grid-cols-12 gap-5 min-h-0">
          {/* Coluna Esquerda (45%): Lista de Matérias Pendentes */}
          <div className="xl:col-span-5 bg-white rounded-xl border border-[#e2e8f0] shadow-xs overflow-hidden flex flex-col min-h-0">
            <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between shrink-0">
              <span className="text-xs font-bold uppercase tracking-wider text-[#64748b]">
                Fila de Revisão ({queue.length})
              </span>
            </div>
            <div className="flex-1 overflow-y-auto p-3 space-y-2.5">
              {queue.map((post) => {
                const isSelected = activePost?.id === post.id;
                return (
                  <button
                    key={post.id}
                    type="button"
                    onClick={() => setSelectedId(post.id)}
                    className={`w-full text-left p-4 rounded-lg border transition-all cursor-pointer space-y-2 ${
                      isSelected
                        ? "border-[#44abff] bg-[#44abff]/5 shadow-xs"
                        : "border-[#e2e8f0] bg-white hover:bg-slate-50"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-800">
                        Aguardando Revisão
                      </span>
                      <span className="text-[11px] text-[#64748b] flex items-center gap-1 font-medium tabular-nums">
                        <Calendar size={12} /> {post.date}
                      </span>
                    </div>

                    <h3 className="font-bold text-sm text-[#0f1e36] line-clamp-2 leading-snug">
                      {post.title}
                    </h3>

                    {post.excerpt && (
                      <p className="text-xs text-[#64748b] line-clamp-2">{post.excerpt}</p>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[11px] text-[#64748b] font-medium">
                      <span className="flex items-center gap-1">
                        <User size={12} className="text-[#2993ed]" />
                        <strong className="text-[#0f1e36]">{post.author}</strong>
                      </span>
                      {post.tags && post.tags.length > 0 && (
                        <div className="flex items-center gap-1 flex-wrap">
                          {post.tags.slice(0, 2).map((t) => (
                            <span
                              key={t.tag.id}
                              className="px-2 py-0.5 rounded-full bg-slate-100 text-[#475569] text-[11px]"
                            >
                              #{t.tag.name}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Coluna Direita (55%): Preview ao Vivo & Barra de Decisão Fixa */}
          <div className="xl:col-span-7 bg-white rounded-xl border border-[#e2e8f0] shadow-xs overflow-hidden flex flex-col min-h-0">
            {activePost ? (
              <>
                {/* Header do Preview */}
                <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between gap-3 shrink-0 bg-slate-50/50">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#0f1e36]">
                    <FileText size={16} className="text-[#2993ed]" />
                    <span>Preview da Matéria</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onPreview(activePost)}
                    className="px-3 py-1.5 rounded-xl bg-white text-[#0f1e36] border border-[#e2e8f0] text-xs font-bold hover:bg-slate-50 flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Eye size={14} className="text-[#2993ed]" />
                    Expandir
                  </button>
                </div>

                {/* Corpo Scrollável do Preview */}
                <div className="flex-1 overflow-y-auto p-6 space-y-5 text-left">
                  {activePost.coverImageId && activePost.coverImageId.startsWith("http") && (
                    <img
                      src={activePost.coverImageId}
                      alt={activePost.title}
                      className="w-full h-52 object-cover rounded-lg border border-[#e2e8f0]"
                    />
                  )}

                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#64748b] font-medium">
                      <span className="inline-flex items-center gap-1">
                        <User size={13} className="text-[#2993ed]" />
                        {activePost.author}
                      </span>
                      <span>•</span>
                      <span className="inline-flex items-center gap-1 tabular-nums">
                        <Calendar size={13} />
                        {activePost.date}
                      </span>
                    </div>
                    <h2 className="text-xl font-black text-[#0f1e36] leading-tight">
                      {activePost.title}
                    </h2>
                    {activePost.excerpt && (
                      <p className="text-sm text-[#475569] leading-relaxed">
                        {activePost.excerpt}
                      </p>
                    )}
                  </div>

                  {activePost.content && (
                    <div
                      className="prose max-w-none text-sm text-[#0f1e36] pt-3 border-t border-slate-100"
                      dangerouslySetInnerHTML={{ __html: activePost.content }}
                    />
                  )}
                </div>

                {/* Barra Fixa de Decisão Editorial */}
                <div className="px-6 py-4 border-t border-[#e2e8f0] bg-slate-50/70 flex flex-wrap items-center justify-between gap-3 shrink-0">
                  <button
                    type="button"
                    onClick={() => onOpenReturn(activePost)}
                    disabled={isProcessing}
                    className="px-4 py-2.5 rounded-lg bg-white text-rose-700 border border-rose-200 text-xs font-bold hover:bg-rose-50 flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
                  >
                    <RotateCcw size={14} />
                    Devolver para Ajustes
                  </button>

                  <button
                    type="button"
                    onClick={() => onApprove(activePost)}
                    disabled={isProcessing}
                    className="px-5 py-2.5 rounded-lg bg-[#0f1e36] hover:bg-[#1a3154] text-white text-xs font-bold shadow-xs flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
                  >
                    <CheckCircle2 size={15} className="text-emerald-400" />
                    Aprovar e Publicar
                  </button>
                </div>
              </>
            ) : null}
          </div>
        </div>
      )}
    </div>
  );
}
