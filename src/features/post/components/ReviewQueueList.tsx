import { Calendar, CheckCircle2, Eye, RotateCcw, Search, User } from "lucide-react";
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
  return (
    <div className="space-y-4 w-full h-full flex flex-col min-h-0">
      <div className="bg-white rounded-3xl border border-gray-100 p-4 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-2 md:pb-0">
          <button className="px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all flex items-center gap-1.5 bg-[#0f1e36] text-white shadow-xs">
            Pendentes de Aprovação
            <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-[#44abff] text-[#0f1e36]">
              {queue.length}
            </span>
          </button>
        </div>

        <div className="relative w-full md:w-72">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Buscar nas matérias..."
            className="w-full pl-8 pr-3 py-2 text-xs rounded-xl bg-gray-50 border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#44abff]/30 text-[#0f1e36]"
          />
        </div>
      </div>

      <div className="flex-1 bg-white rounded-3xl border border-gray-100 shadow-xs overflow-hidden flex flex-col min-h-0">
        {isLoading ? (
          <div className="flex-1 flex flex-col items-center justify-center p-12 text-gray-400 gap-2">
            <span className="text-xs">Carregando fila de matérias pendentes...</span>
          </div>
        ) : queue.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center p-12 text-center text-gray-400 space-y-2">
            <CheckCircle2 size={32} className="text-gray-300 mx-auto" />
            <h3 className="font-bold text-sm text-[#0f1e36]">Nenhuma matéria aguardando revisão!</h3>
            <p className="text-[11px] text-gray-400">
              Todas as matérias submetidas pelos professores foram avaliadas e publicadas.
            </p>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto divide-y divide-gray-100">
            {queue.map((post) => (
              <div
                key={post.id}
                className="p-4 sm:p-5 hover:bg-gray-50/70 transition-colors flex flex-col md:flex-row md:items-center justify-between gap-4 text-left"
              >
                <div className="space-y-1.5 flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-50 border border-purple-200 text-purple-700">
                      Aguardando Revisão
                    </span>
                    <span className="text-[11px] text-gray-400 flex items-center gap-1 font-medium">
                      <Calendar size={11} /> {post.date}
                    </span>
                  </div>

                  <h3 className="font-bold text-sm text-[#0f1e36]">{post.title}</h3>
                  {post.excerpt && <p className="text-xs text-gray-500 line-clamp-1">{post.excerpt}</p>}

                  <div className="flex items-center gap-3 text-[11px] text-gray-500 pt-1 font-medium">
                    <span className="flex items-center gap-1">
                      <User size={12} className="text-[#44abff]" />
                      Autor: <strong className="text-gray-700">{post.author}</strong>
                    </span>
                    {post.tags && post.tags.length > 0 && (
                      <div className="flex items-center gap-1">
                        {post.tags.map((t) => (
                          <span key={t.tag.id} className="text-[10px] px-1.5 py-0.5 border border-gray-200 rounded-md text-gray-500 bg-white">
                            #{t.tag.name}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0 self-end md:self-center">
                  <button
                    onClick={() => onPreview(post)}
                    className="px-3 py-2 rounded-xl bg-white text-[#0f1e36] border border-gray-200 text-xs font-bold hover:bg-gray-50 flex items-center gap-1.5 transition-colors"
                  >
                    <Eye size={14} className="text-[#44abff]" />
                    Visualizar Matéria
                  </button>
                  <button
                    onClick={() => onOpenReturn(post)}
                    className="px-3 py-2 rounded-xl bg-white text-amber-700 border border-amber-200 text-xs font-bold hover:bg-amber-50 flex items-center gap-1.5 transition-colors"
                  >
                    <RotateCcw size={14} />
                    Devolver Ajustes
                  </button>
                  <button
                    onClick={() => onApprove(post)}
                    disabled={isProcessing}
                    className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs flex items-center gap-1.5 transition-colors"
                  >
                    <CheckCircle2 size={14} />
                    Publicar
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
