import { ArrowLeft, FolderPlus, Images, Upload } from "lucide-react";
import type { CmsGalleryAlbum } from "../types/gallery.types";

interface GalleryHeaderProps {
  activeAlbum: CmsGalleryAlbum | null;
  totalAlbums: number;
  isUploading: boolean;
  onBackToAlbums: () => void;
  onNewAlbumClick: () => void;
  onUploadToActive: (files: FileList) => void;
}

export function GalleryHeader({
  activeAlbum,
  totalAlbums,
  isUploading,
  onBackToAlbums,
  onNewAlbumClick,
  onUploadToActive,
}: GalleryHeaderProps) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 w-full text-left">
      <div className="flex items-center gap-3 min-w-0">
        {activeAlbum ? (
          <button
            type="button"
            onClick={onBackToAlbums}
            className="w-9 h-9 rounded-2xl bg-white border border-gray-200 hover:border-[#44abff] text-[#0f1e36] flex items-center justify-center shrink-0 transition-colors cursor-pointer"
            title="Voltar para todos os álbuns"
          >
            <ArrowLeft size={16} />
          </button>
        ) : (
          <div className="w-10 h-10 rounded-2xl bg-[#0f1e36] text-[#44abff] flex items-center justify-center shrink-0">
            <Images size={20} />
          </div>
        )}

        <div className="min-w-0">
          <h1 className="text-base sm:text-lg font-black text-[#0f1e36] truncate">
            {activeAlbum ? activeAlbum.title : "Galeria de Álbuns"}
          </h1>
          <p className="text-xs text-gray-500 truncate">
            {activeAlbum
              ? `${activeAlbum.category} • ${activeAlbum.photos.length} foto(s) neste álbum`
              : `${totalAlbums} álbum(ns) organizado(s) por eventos e atividades`}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {activeAlbum ? (
          <label className="px-4 py-2.5 rounded-2xl bg-[#0f1e36] hover:bg-[#0f1e36]/90 text-white text-xs font-bold flex items-center gap-2 cursor-pointer shadow-sm transition-colors">
            <Upload size={14} className="text-[#44abff]" />
            <span>{isUploading ? "Enviando fotos..." : "Subir Várias Fotos"}</span>
            <input
              type="file"
              accept="image/*"
              multiple
              disabled={isUploading}
              onChange={(e) => {
                if (e.target.files && e.target.files.length > 0) {
                  onUploadToActive(e.target.files);
                  e.target.value = "";
                }
              }}
              className="hidden"
            />
          </label>
        ) : (
          <button
            type="button"
            onClick={onNewAlbumClick}
            className="px-4 py-2.5 rounded-2xl bg-[#0f1e36] hover:bg-[#0f1e36]/90 text-white text-xs font-bold flex items-center gap-2 shadow-sm transition-colors cursor-pointer"
          >
            <FolderPlus size={15} className="text-[#44abff]" />
            <span>Novo Álbum</span>
          </button>
        )}
      </div>
    </div>
  );
}
