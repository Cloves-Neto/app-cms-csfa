import { ArrowLeft, FileEdit } from "lucide-react";
import { Link } from "react-router-dom";

export function PostEditorHeader({ isEditing }: { isEditing: boolean }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 w-full">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-2xl bg-[#0f1e36] text-white flex items-center justify-center">
          <FileEdit size={20} className="text-[#44abff]" />
        </div>
        <div>
          <h2 className="text-lg font-black text-[#0f1e36] tracking-tight">
            {isEditing ? "Editar Matéria / Notícia" : "Nova Matéria / Notícia"}
          </h2>
          <p className="text-xs text-gray-400 font-medium">
            Redação de artigos, eventos e comunicados institucionais
          </p>
        </div>
      </div>

      <Link
        to="/dashboard/posts"
        className="text-xs font-bold text-gray-500 hover:text-[#0f1e36] flex items-center gap-1.5 self-start sm:self-auto"
      >
        <ArrowLeft size={14} />
        Voltar
      </Link>
    </div>
  );
}
