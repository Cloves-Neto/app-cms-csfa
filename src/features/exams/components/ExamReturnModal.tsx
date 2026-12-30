import { useEffect, useState, type FormEvent } from "react";
import { RotateCcw, X } from "lucide-react";
import type { Exam } from "../types/exam.types";

interface ExamReturnModalProps {
  exam: Exam | null;
  isSubmitting: boolean;
  onClose: () => void;
  onConfirm: (reviewNotes: string) => Promise<void>;
}

export function ExamReturnModal({
  exam,
  isSubmitting,
  onClose,
  onConfirm,
}: ExamReturnModalProps) {
  const [notes, setNotes] = useState("");

  useEffect(() => {
    setNotes("");
  }, [exam]);

  if (!exam) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!notes.trim()) return;
    await onConfirm(notes.trim());
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#0f1e36]/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-xl max-w-md w-full border border-[#e2e8f0] shadow-2xl overflow-hidden">
        <div className="p-5 border-b border-[#e2e8f0] flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-[#0f1e36]">Devolver Prova para Ajustes</h2>
            <p className="text-xs text-[#64748b] mt-0.5 truncate">{exam.title}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#64748b] hover:bg-slate-100 cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div>
            <label className="block text-xs font-bold text-[#0f1e36] mb-1.5">
              Observações da Coordenação (obrigatório)
            </label>
            <textarea
              required
              rows={4}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Descreva os ajustes necessários antes da aprovação..."
              className="w-full bg-slate-50 border border-[#e2e8f0] rounded-xl p-3 text-xs text-[#0f1e36] focus:outline-none focus:ring-2 focus:ring-[#44abff]/40"
            />
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-[#e2e8f0] text-xs font-bold text-[#475569] hover:bg-slate-50 cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isSubmitting || !notes.trim()}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-600 text-white text-xs font-bold hover:bg-amber-700 disabled:opacity-60 cursor-pointer"
            >
              <RotateCcw size={13} />
              {isSubmitting ? "Devolvendo..." : "Confirmar Devolução"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
