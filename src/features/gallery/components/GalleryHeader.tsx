import { ArrowLeft, FolderPlus, Images, Upload } from "lucide-react";
import { Button } from "@/components/common/Button";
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
    <nav className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 w-full h-full">
      <div className="w-full sm:w-auto min-w-0">
        <div className="flex items-center gap-2.5 min-w-0">
          {activeAlbum && (
            <button
              type="button"
              onClick={onBackToAlbums}
              className="w-8 h-8 rounded-lg bg-white border border-gray-200 hover:border-[#44abff] text-[#0f1e36] flex items-center justify-center shrink-0 transition-colors cursor-pointer shadow-xs"
              title="Voltar para todos os álbuns"
            >
              <ArrowLeft size={16} />
            </button>
          )}

          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#0f1e36] flex items-center gap-2 truncate">
            <Images size={22} className="text-[#44abff] shrink-0" />
            <span className="truncate">
              {activeAlbum ? activeAlbum.title : "Galeria de Fotos & Álbuns"}
            </span>
          </h1>
        </div>

        <p className="text-xs text-gray-500 font-normal mt-0.5 truncate">
          {activeAlbum
            ? `${activeAlbum.category} • ${activeAlbum.photos.length} foto(s) neste álbum`
            : `${totalAlbums} álbum(ns) organizado(s) por eventos e atividades do colégio.`}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2 justify-start shrink-0 w-full sm:w-auto">
        {activeAlbum ? (
          <label className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-[#0f1e36] hover:bg-[#0f1e36]/90 text-white text-xs font-bold cursor-pointer shadow-xs transition-all">
            <Upload size={15} className="text-[#44abff]" />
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
          <Button
            onClick={onNewAlbumClick}
            icon={<FolderPlus size={15} className="text-[#44abff]" />}
            size="md"
          >
            Novo Álbum
          </Button>
        )}
      </div>
    </nav>
  );
}
