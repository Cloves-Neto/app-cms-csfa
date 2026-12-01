import type { ChangeEvent } from "react";
import { UploadCloud } from "lucide-react";

interface PostCoverUploaderProps {
  coverPreview: string | null;
  isUploading: boolean;
  onClearCover: () => void;
  onImageUpload: (e: ChangeEvent<HTMLInputElement>) => void;
}

export function PostCoverUploader({
  coverPreview,
  isUploading,
  onClearCover,
  onImageUpload,
}: PostCoverUploaderProps) {
  return (
    <div className="space-y-2">
      <label className="text-xs font-bold text-[#0f1e36]">Imagem de Capa (Banner da Notícia)</label>
      <div className="flex flex-col sm:flex-row items-center gap-4">
        {coverPreview ? (
          <div className="w-40 h-24 rounded-2xl overflow-hidden border border-gray-200 bg-gray-50 shrink-0 relative group">
            <img src={coverPreview} alt="Capa" className="w-full h-full object-cover" />
            <button
              type="button"
              onClick={onClearCover}
              className="absolute inset-0 bg-black/50 text-white text-xs font-bold opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center"
            >
              Trocar
            </button>
          </div>
        ) : (
          <label className="w-full sm:w-60 h-24 rounded-2xl border-2 border-dashed border-gray-300 hover:border-[#44abff] bg-gray-50/50 hover:bg-[#44abff]/5 flex flex-col items-center justify-center gap-1 cursor-pointer transition-colors shrink-0">
            <UploadCloud size={20} className="text-gray-400" />
            <span className="text-[11px] font-bold text-gray-600">
              {isUploading ? "Enviando..." : "Upload de Imagem (até 50MB)"}
            </span>
            <input type="file" accept="image/*" onChange={onImageUpload} className="hidden" />
          </label>
        )}
        <div className="text-[11px] text-gray-400 space-y-1">
          <p>Recomendado: Formatos JPG, PNG ou WebP de alta resolução (mínimo 1200x630px).</p>
          <p>A imagem será exibida em destaque no topo do artigo e nos cards de notícias.</p>
        </div>
      </div>
    </div>
  );
}
