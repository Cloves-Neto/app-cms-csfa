import { CheckCircle2, X } from "lucide-react";

interface SubmissionStatusPromptModalProps {
  isOpen: boolean;
  note: string;
  isUpdating: boolean;
  onNoteChange: (note: string) => void;
  onClose: () => void;
  onConfirm: () => void;
}

export function SubmissionStatusPromptModal({
  isOpen,
  note,
  isUpdating,
  onNoteChange,
  onClose,
  onConfirm,
}: SubmissionStatusPromptModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-[#0f1e36]/50 backdrop-blur-xs z-[60] flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl border border-gray-100 space-y-4 animate-in zoom-in-95 duration-200">
        <div className="flex justify-between items-center">
          <h3 className="text-sm font-black text-[#0f1e36]">Anotação Obrigatória</h3>
          <button onClick={onClose} className="p-1 rounded-full text-gray-400 hover:bg-gray-100">
            <X size={16} />
          </button>
        </div>
        <p className="text-xs text-gray-500">
          Por favor, adicione uma anotação justificando a mudança de status.
        </p>
        <textarea
          autoFocus
          rows={3}
          className="w-full text-xs p-3 rounded-2xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#44abff]/30 text-[#0f1e36]"
          placeholder="O que foi conversado? Por que o status mudou?"
          value={note}
          onChange={(e) => onNoteChange(e.target.value)}
        />
        <div className="flex justify-end gap-2 pt-2 border-t border-gray-100">
          <button onClick={onClose} className="px-4 py-2 text-xs font-bold text-gray-600 hover:bg-gray-100 rounded-xl">
            Cancelar
          </button>
          <button
            disabled={!note.trim() || isUpdating}
            onClick={onConfirm}
            className="px-4 py-2 text-xs font-bold text-white bg-[#0f1e36] rounded-xl hover:bg-[#0f1e36]/90 disabled:opacity-50 transition-colors shadow-md shadow-[#0f1e36]/15 flex items-center gap-1.5"
          >
            {isUpdating ? "Salvando..." : "Confirmar"}
          </button>
        </div>
      </div>
    </div>
  );
}

export function SubmissionToast({ message }: { message: string | null }) {
  if (!message) return null;

  return (
    <div className="fixed bottom-6 right-6 bg-[#0f1e36] text-white px-5 py-3 rounded-2xl shadow-xl border border-gray-700 flex items-center gap-3 animate-in slide-in-from-bottom-5 fade-in duration-300 z-[100]">
      <CheckCircle2 size={16} className="text-[#44abff]" />
      <span className="text-xs font-bold">{message}</span>
    </div>
  );
}
