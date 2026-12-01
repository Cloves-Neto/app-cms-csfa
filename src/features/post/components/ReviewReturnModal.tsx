import { AlertTriangle } from "lucide-react";
import type { Post } from "../types/post.types";

interface ReviewReturnModalProps {
  post: Post | null;
  notes: string;
  isProcessing: boolean;
  onNotesChange: (v: string) => void;
  onClose: () => void;
  onConfirm: () => void;
}

export function ReviewReturnModal({
  post,
  notes,
  isProcessing,
  onNotesChange,
  onClose,
  onConfirm,
}: ReviewReturnModalProps) {
  if (!post) return null;

  return (
    <div className="fixed inset-0 z-50 bg-[#0f1e36]/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl p-6 max-w-lg w-full shadow-2xl border border-gray-100 animate-in fade-in zoom-in duration-200 text-left">
        <div className="flex items-center gap-2.5 text-amber-600 mb-3">
          <AlertTriangle size={22} />
          <h3 className="font-bold text-base text-[#0f1e36]">Devolver Postagem para Ajustes</h3>
        </div>

        <p className="text-xs text-gray-500 mb-3">
          Informe com clareza quais alterações ou correções o professor(a) <strong>{post.author}</strong> precisa realizar no post <em>"{post.title}"</em>:
        </p>

        <textarea
          value={notes}
          onChange={(e) => onNotesChange(e.target.value)}
          placeholder="Ex: Favor ajustar a imagem de capa e reformular o título para seguir o padrão institucional..."
          rows={5}
          required
          className="w-full text-xs p-3 rounded-2xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#44abff]/30 focus:border-[#44abff] mb-4 text-[#0f1e36]"
        />

        <div className="flex items-center justify-end gap-2">
          <button type="button" onClick={onClose} className="px-4 py-2 rounded-xl text-xs font-bold text-gray-500 hover:bg-gray-100">
            Cancelar
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isProcessing}
            className="px-5 py-2 rounded-xl text-xs font-bold bg-amber-600 hover:bg-amber-700 text-white shadow-xs"
          >
            {isProcessing ? "Devolvendo..." : "Confirmar e Notificar Professor"}
          </button>
        </div>
      </div>
    </div>
  );
}
