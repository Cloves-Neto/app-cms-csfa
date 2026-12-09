import type { ChangeEvent } from "react";
import { FolderOpen, ImagePlus, Loader2, Trash2, XCircle } from "lucide-react";
import type { CmsGalleryAlbum } from "@/features/gallery";

interface PostEventGalleryManagerProps {
  availableAlbums: CmsGalleryAlbum[];
  selectedAlbum: CmsGalleryAlbum | null;
  isUploading: boolean;
  onSelectAlbum: (albumId: string | null) => void;
  onUploadFiles: (files: FileList) => Promise<void>;
  onUpdateCaption: (photoId: string, caption: string) => Promise<void>;
  onRemovePhoto: (photoId: string) => Promise<void>;
}

export function PostEventGalleryManager({
  availableAlbums,
  selectedAlbum,
  isUploading,
  onSelectAlbum,
  onUploadFiles,
  onUpdateCaption,
  onRemovePhoto,
}: PostEventGalleryManagerProps) {
  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      await onUploadFiles(e.target.files);
      e.target.value = "";
    }
  };

  return (
    <div className="p-5 rounded-2xl border border-sky-200 bg-sky-50/50 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-xs font-black text-[#0f1e36]">
            Álbum de Fotos do Evento {selectedAlbum ? `— ${selectedAlbum.title}` : ""}
          </h3>
          <p className="text-[11px] text-gray-500 mt-0.5">
            Envie várias fotos agora (cria o álbum automaticamente) ou escolha um álbum já existente na Galeria.
          </p>
        </div>

        <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0f1e36] hover:bg-[#0f1e36]/90 text-white text-xs font-bold cursor-pointer transition-colors">
          {isUploading ? <Loader2 size={14} className="animate-spin" /> : <ImagePlus size={14} className="text-[#44abff]" />}
          <span>{isUploading ? "Enviando..." : "Subir Várias Fotos"}</span>
          <input
            type="file"
            accept="image/*"
            multiple
            disabled={isUploading}
            onChange={handleFileChange}
            className="hidden"
          />
        </label>
      </div>

      {/* Seletor de álbum existente na Galeria */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex items-center gap-2 flex-1 min-w-[220px] bg-white px-3 py-2 rounded-xl border border-gray-200">
          <FolderOpen size={14} className="text-[#44abff] shrink-0" />
          <select
            value={selectedAlbum?.id || ""}
            onChange={(e) => onSelectAlbum(e.target.value || null)}
            className="w-full text-xs text-[#0f1e36] font-semibold bg-transparent focus:outline-none"
          >
            <option value="">
              Criar novo álbum automaticamente ao enviar fotos...
            </option>
            {availableAlbums.map((album) => (
              <option key={album.id} value={album.id}>
                {album.title} ({album.photos.length} foto{album.photos.length === 1 ? "" : "s"})
              </option>
            ))}
          </select>
        </div>

        {selectedAlbum && (
          <button
            type="button"
            onClick={() => onSelectAlbum(null)}
            className="px-3 py-2 rounded-xl bg-white border border-gray-200 text-gray-500 hover:text-red-600 text-xs font-bold flex items-center gap-1 cursor-pointer"
          >
            <XCircle size={13} /> Desvincular
          </button>
        )}
      </div>

      {/* Preview das fotos do álbum selecionado / criado */}
      {selectedAlbum && selectedAlbum.photos.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {selectedAlbum.photos.map((photo) => (
            <div
              key={photo.id}
              className="bg-white rounded-2xl border border-gray-200 overflow-hidden flex flex-col"
            >
              <div className="relative h-24 bg-gray-100">
                <img
                  src={photo.url}
                  alt={photo.caption || selectedAlbum.title}
                  className="w-full h-full object-cover"
                />
                <button
                  type="button"
                  onClick={() => onRemovePhoto(photo.id)}
                  aria-label="Remover foto"
                  className="absolute top-1.5 right-1.5 p-1 rounded-lg bg-white/90 text-red-600 hover:bg-red-50 shadow-xs cursor-pointer"
                >
                  <Trash2 size={12} />
                </button>
              </div>
              <div className="p-2">
                <input
                  type="text"
                  defaultValue={photo.caption || ""}
                  onBlur={(e) => {
                    if (e.target.value !== (photo.caption || "")) {
                      onUpdateCaption(photo.id, e.target.value);
                    }
                  }}
                  placeholder="Legenda da foto..."
                  className="w-full text-[11px] px-2 py-1 rounded-lg border border-gray-100 focus:outline-none focus:border-[#44abff] text-[#0f1e36]"
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
