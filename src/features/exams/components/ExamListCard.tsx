import { CheckCircle2, Eye, RotateCcw, Send, Share2 } from "lucide-react";
import { EmptyState, TableSkeleton } from "@/components/common";
import type { Exam, ExamStatus } from "../types/exam.types";

const STATUS_META: Record<ExamStatus, { label: string; className: string }> = {
  DRAFT: { label: "Rascunho", className: "bg-slate-100 text-slate-700 border-slate-200" },
  PENDING_REVIEW: { label: "Em Revisão", className: "bg-amber-50 text-amber-700 border-amber-200" },
  RETURNED: { label: "Devolvida", className: "bg-rose-50 text-rose-700 border-rose-200" },
  APPROVED: { label: "Aprovada", className: "bg-emerald-50 text-emerald-700 border-emerald-200" },
  PUBLISHED: { label: "Compartilhada", className: "bg-blue-50 text-blue-700 border-blue-200" },
};

interface ExamListCardProps {
  exams: Exam[];
  isLoading: boolean;
  currentUserId?: string;
  isReviewer: boolean;
  actionLoadingId: string | null;
  onPreview: (id: string) => void;
  onSubmitReview: (id: string) => void;
  onApprove: (id: string) => void;
  onOpenReturn: (exam: Exam) => void;
  onPublish: (id: string) => void;
}

export function ExamListCard({
  exams,
  isLoading,
  currentUserId,
  isReviewer,
  actionLoadingId,
  onPreview,
  onSubmitReview,
  onApprove,
  onOpenReturn,
  onPublish,
}: ExamListCardProps) {
  if (isLoading) return <TableSkeleton rows={5} cols={4} />;
  if (exams.length === 0) {
    return (
      <EmptyState
        title="Nenhuma prova encontrada"
        description="Não há avaliações disponíveis nesta visualização no momento."
      />
    );
  }

  return (
    <div className="bg-white border border-[#e2e8f0] rounded-xl p-4 sm:p-5 space-y-3 shadow-xs print:hidden">
      <h2 className="text-sm font-bold text-[#0f1e36]">Lista de Provas ({exams.length})</h2>
      <div className="divide-y divide-slate-100">
        {exams.map((ex) => {
          const meta = STATUS_META[ex.status] ?? STATUS_META.DRAFT;
          const isBusy = actionLoadingId === ex.id;
          const isAuthor = ex.authorId === currentUserId;

          return (
            <div key={ex.id} className="py-3.5 flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-bold text-sm text-[#0f1e36]">{ex.title}</p>
                  <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full border ${meta.className}`}>
                    {meta.label}
                  </span>
                </div>
                <p className="text-xs text-[#64748b]">
                  {ex.grade?.name}
                  {ex.classGroup ? ` • Turma ${ex.classGroup}` : ""} • {ex.subject?.name} •{" "}
                  {ex._count?.questions ?? 0} questões
                  {ex.author?.name ? ` • Prof. ${ex.author.name}` : ""}
                </p>
                {ex.reviewNotes && (
                  <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-1 inline-block">
                    Obs. Coordenação: {ex.reviewNotes}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => onPreview(ex.id)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold border border-[#e2e8f0] rounded-xl text-[#0f1e36] hover:bg-slate-50 cursor-pointer"
                >
                  <Eye size={13} />
                  Visualizar A4
                </button>

                {(ex.status === "DRAFT" || ex.status === "RETURNED") && isAuthor && (
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => onSubmitReview(ex.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-[#0f1e36] text-white rounded-xl hover:bg-[#1a3154] disabled:opacity-60 cursor-pointer"
                  >
                    <Send size={13} className="text-[#44abff]" />
                    Enviar p/ Revisão
                  </button>
                )}

                {ex.status === "PENDING_REVIEW" && isReviewer && (
                  <>
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => onApprove(ex.id)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 disabled:opacity-60 cursor-pointer"
                    >
                      <CheckCircle2 size={13} />
                      Aprovar
                    </button>
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => onOpenReturn(ex)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-amber-600 text-white rounded-xl hover:bg-amber-700 disabled:opacity-60 cursor-pointer"
                    >
                      <RotateCcw size={13} />
                      Devolver
                    </button>
                  </>
                )}

                {ex.status === "APPROVED" && isAuthor && (
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => onPublish(ex.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-[#2993ed] text-white rounded-xl hover:bg-[#1f80d4] disabled:opacity-60 cursor-pointer"
                  >
                    <Share2 size={13} />
                    Compartilhar
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
