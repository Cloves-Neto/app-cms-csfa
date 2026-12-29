import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ClipboardCheck, ChevronRight, CheckCircle, RotateCcw, AlertCircle } from "lucide-react";
import { postService } from "@/features/post/services/post.service";
import type { Post } from "@/features/post/types/post.types";
import { EmptyState, TableSkeleton } from "@/components/common";

export function DashboardReviewQueue() {
  const [queue, setQueue] = useState<Post[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [reviewModalPost, setReviewModalPost] = useState<Post | null>(null);
  const [returnNotes, setReturnNotes] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const loadQueue = async () => {
    setIsLoading(true);
    const res = await postService.getReviewQueue();
    setQueue(res);
    setIsLoading(false);
  };

  useEffect(() => {
    loadQueue();
  }, []);

  const handleApprove = async (post: Post) => {
    if (!confirm(`Aprovar e publicar "${post.title}"?`)) return;
    try {
      await postService.approve(post.id);
      await loadQueue();
    } catch {
      alert("Erro ao aprovar postagem.");
    }
  };

  const handleReturn = async () => {
    if (!reviewModalPost) return;
    if (!returnNotes.trim()) {
      alert("Digite o motivo da devolução.");
      return;
    }

    try {
      setIsSubmitting(true);
      await postService.returnPost(reviewModalPost.id, returnNotes);
      setReviewModalPost(null);
      setReturnNotes("");
      await loadQueue();
    } catch {
      alert("Erro ao devolver postagem.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-white rounded-xl border border-[#e2e8f0] shadow-[0_1px_2px_rgba(15,30,54,0.03)] flex flex-col h-full overflow-hidden">
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-slate-100 shrink-0">
        <div className="flex items-center gap-2">
          <ClipboardCheck size={15} className="text-[#2993ed]" />
          <h3 className="font-bold text-sm text-[#0f1e36] flex items-center gap-2">
            Fila de Revisão
            {queue.length > 0 && (
              <span className="px-2 py-0.5 rounded-full text-[11px] bg-amber-100 text-amber-800 font-bold tabular-nums">
                {queue.length}
              </span>
            )}
          </h3>
        </div>

        <Link
          to="/dashboard/revisao"
          className="text-xs font-semibold text-[#64748b] hover:text-[#0f1e36] flex items-center gap-0.5 transition-colors"
        >
          <span>Ver todos</span>
          <ChevronRight size={14} />
        </Link>
      </div>

      <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
        {isLoading ? (
          <div className="p-4">
            <TableSkeleton rows={2} />
          </div>
        ) : queue.length === 0 ? (
          <EmptyState
            title="Fila em dia"
            description="Nenhuma matéria aguardando revisão."
          />
        ) : (
          queue.slice(0, 2).map((item) => (
            <div
              key={item.id}
              className="px-4 py-2.5 hover:bg-slate-50/80 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-left"
            >
              <div className="min-w-0 space-y-0.5">
                <h4 className="text-xs sm:text-sm font-semibold text-[#0f1e36] truncate">
                  {item.title}
                </h4>
                <div className="flex items-center gap-2 text-xs text-[#64748b]">
                  <span className="truncate">{item.author}</span>
                  <span>•</span>
                  <span className="tabular-nums shrink-0">{item.date}</span>
                </div>
              </div>

              <div className="flex items-center gap-2.5 shrink-0 self-end sm:self-center">
                <button
                  type="button"
                  onClick={() => setReviewModalPost(item)}
                  className="min-h-[36px] px-3 py-1.5 rounded-lg border border-[#e2e8f0] bg-white text-[#475569] text-xs font-semibold hover:bg-slate-50 hover:text-[#0f1e36] flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <RotateCcw size={13} />
                  <span>Devolver</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleApprove(item)}
                  className="min-h-[36px] px-3.5 py-1.5 rounded-lg bg-[#0f1e36] text-white text-xs font-semibold hover:bg-[#1a3154] flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <CheckCircle size={13} className="text-emerald-400" />
                  <span>Aprovar</span>
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Modal de Devolução */}
      {reviewModalPost && (
        <div className="fixed inset-0 z-50 bg-[#0f1e36]/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl p-6 max-w-md w-full shadow-2xl border border-[#e2e8f0]">
            <div className="flex items-center gap-2 text-amber-600 mb-3">
              <AlertCircle size={18} />
              <h3 className="font-bold text-base text-[#0f1e36]">Devolver para Ajustes</h3>
            </div>
            <p className="text-xs text-[#64748b] mb-3">
              Informe a <strong>{reviewModalPost.author}</strong> os ajustes necessários em{" "}
              <em>&ldquo;{reviewModalPost.title}&rdquo;</em>.
            </p>

            <textarea
              value={returnNotes}
              onChange={(e) => setReturnNotes(e.target.value)}
              placeholder="Descreva os ajustes solicitados..."
              rows={4}
              className="w-full text-xs p-3 rounded-lg border border-[#e2e8f0] focus:outline-none focus:ring-2 focus:ring-[#44abff]/30 focus:border-[#44abff] mb-4 text-[#0f1e36]"
            />

            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => {
                  setReviewModalPost(null);
                  setReturnNotes("");
                }}
                className="min-h-[38px] px-4 py-2 rounded-lg text-xs font-semibold text-[#64748b] hover:bg-slate-100 cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleReturn}
                disabled={isSubmitting}
                className="min-h-[38px] px-4 py-2 rounded-lg text-xs font-semibold bg-amber-600 hover:bg-amber-700 text-white shadow-xs cursor-pointer"
              >
                {isSubmitting ? "Enviando..." : "Confirmar"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
