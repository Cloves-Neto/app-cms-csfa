import { CheckCircle2, RotateCcw, X } from "lucide-react";
import type { Post } from "../types/post.types";

interface ReviewPreviewModalProps {
  post: Post | null;
  isProcessing: boolean;
  onClose: () => void;
  onRequestReturn: (post: Post) => void;
  onApprove: (post: Post) => Promise<void>;
}

export function ReviewPreviewModal({
  post,
  isProcessing,
  onClose,
  onRequestReturn,
  onApprove,
}: ReviewPreviewModalProps) {
  if (!post) return null;

  return (
    <div className="fixed inset-0 z-50 bg-[#0f1e36]/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] flex flex-col shadow-2xl border border-gray-100 animate-in fade-in zoom-in duration-200 text-left overflow-hidden">
        <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
          <div>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-50 border border-purple-200 text-purple-700">
              Pré-visualização para Revisão
            </span>
            <h3 className="font-black text-base text-[#0f1e36] mt-1">{post.title}</h3>
            <p className="text-xs text-gray-500 mt-0.5">
              Por <strong>{post.author}</strong> • {post.date}
            </p>
          </div>
          <button onClick={onClose} className="p-2 rounded-full text-gray-400 hover:text-gray-600 hover:bg-gray-100">
            <X size={18} />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-4 flex-1">
          {post.coverImageId && (
            <div className="rounded-2xl overflow-hidden border border-gray-200 bg-gray-50 max-h-64">
              <img src={post.coverImageId} alt={post.title} className="w-full h-full object-cover" />
            </div>
          )}
          {post.excerpt && (
            <div className="p-3.5 rounded-2xl bg-gray-50 border border-gray-100 text-xs font-semibold text-gray-600 italic">
              {post.excerpt}
            </div>
          )}
          {/<[a-z][\s\S]*>/i.test(post.content || "") ? (
            <div
              className="prose max-w-none text-xs text-[#0f1e36] leading-relaxed"
              dangerouslySetInnerHTML={{ __html: post.content || "" }}
            />
          ) : (
            <div className="text-xs text-[#0f1e36] whitespace-pre-wrap leading-relaxed">
              {post.content || "Sem conteúdo cadastrado."}
            </div>
          )}
        </div>

        <div className="p-4 border-t border-gray-100 flex items-center justify-end gap-2 bg-gray-50/50">
          <button type="button" onClick={onClose} className="px-4 py-2 rounded-xl text-xs font-bold text-gray-500 hover:bg-gray-100">
            Fechar
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onRequestReturn(post);
            }}
            className="px-3.5 py-2 rounded-xl bg-white text-amber-700 border border-amber-200 text-xs font-bold hover:bg-amber-50 flex items-center gap-1.5"
          >
            <RotateCcw size={14} />
            Devolver Ajustes
          </button>
          <button
            type="button"
            disabled={isProcessing}
            onClick={async () => {
              onClose();
              await onApprove(post);
            }}
            className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5"
          >
            <CheckCircle2 size={14} />
            Publicar
          </button>
        </div>
      </div>
    </div>
  );
}
