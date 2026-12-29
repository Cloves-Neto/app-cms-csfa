import { useState, type DragEvent } from "react";
import { ImagePlus, Loader2, Star, Trash2 } from "lucide-react";
import type { CmsGalleryAlbum } from "../types/gallery.types";

interface AlbumDetailViewProps {
  album: CmsGalleryAlbum;
  isUploading: boolean;
  onUploadFiles: (albumId: string, files: FileList | File[]) => Promise<void>;
  onSetCover: (albumId: string, url: string) => Promise<void>;
  onUpdateCaption: (albumId: string, photoId: string, caption: string) => Promise<void>;
  onDeletePhoto: (photoId: string) => Promise<void>;
}

export function AlbumDetailView({
  album,
  isUploading,
  onUploadFiles,
  onSetCover,
  onUpdateCaption,
  onDeletePhoto,
}: AlbumDetailViewProps) {
  const [isDragging, setIsDragging] = useState(false);

  const handleDrop = async (e: DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      await onUploadFiles(album.id, e.dataTransfer.files);
    }
  };

  return (
    <div className="bg-white rounded-xl border border-[#e2e8f0] p-4 sm:p-6 w-full h-full overflow-y-auto space-y-5 text-left">
      {/* Zona de Upload Múltiplo (Drag & Drop + Seleção) */}
      <label
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={`flex flex-col items-center justify-center gap-2 p-6 rounded-lg border-2 border-dashed transition-colors cursor-pointer ${
          isDragging
            ? "border-[#44abff] bg-sky-50"
            : "border-gray-200 bg-gray-50/70 hover:border-[#44abff]"
        }`}
      >
        {isUploading ? (
          <>
            <Loader2 size={24} className="text-[#44abff] animate-spin" />
            <span className="text-xs font-bold text-[#0f1e36]">
              Enviando imagens para o álbum...
            </span>
          </>
        ) : (
          <>
            <ImagePlus size={24} className="text-[#44abff]" />
            <span className="text-xs font-bold text-[#0f1e36]">
              Arraste várias imagens aqui ou clique para selecionar de uma vez
            </span>
            <span className="text-[11px] text-[#64748b]">
              Suporta JPG, PNG e WebP (envio em lote automático)
            </span>
          </>
        )}
        <input
          type="file"
          accept="image/*"
          multiple
          disabled={isUploading}
          onChange={(e) => {
            if (e.target.files && e.target.files.length > 0) {
              onUploadFiles(album.id, e.target.files);
              e.target.value = "";
            }
          }}
          className="hidden"
        />
      </label>

      {/* Grade de fotos do álbum */}
      {album.photos.length === 0 ? (
        <p className="py-12 text-center text-xs text-[#64748b]">
          Este álbum ainda não possui fotos. Selecione várias imagens acima para começar.
        </p>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {album.photos.map((photo) => {
            const isCover = album.coverUrl === photo.url;
            return (
              <div
                key={photo.id}
                className="group rounded-lg border border-gray-200 overflow-hidden bg-white flex flex-col"
              >
                <div className="relative aspect-[4/3] bg-gray-100">
                  <img
                    src={photo.url}
                    alt={photo.caption || album.title}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-2 left-2 right-2 flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => onSetCover(album.id, photo.url)}
                      title="Definir como capa do álbum"
                      className={`px-2 py-1 rounded-lg text-[11px] font-bold flex items-center gap-1 shadow-xs cursor-pointer ${
                        isCover
                          ? "bg-[#44abff] text-white"
                          : "bg-white/90 text-gray-700 opacity-0 group-hover:opacity-100 transition-opacity"
                      }`}
                    >
                      <Star size={11} /> {isCover ? "Capa" : "Usar na capa"}
                    </button>

                    <button
                      type="button"
                      onClick={() => onDeletePhoto(photo.id)}
                      title="Remover foto"
                      className="p-1.5 rounded-lg bg-white/90 text-red-600 hover:bg-red-50 opacity-0 group-hover:opacity-100 transition-opacity shadow-xs cursor-pointer"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>

                <div className="p-2.5">
                  <input
                    type="text"
                    defaultValue={photo.caption || ""}
                    onBlur={(e) => {
                      if (e.target.value !== (photo.caption || "")) {
                        onUpdateCaption(album.id, photo.id, e.target.value);
                      }
                    }}
                    placeholder="Adicionar legenda..."
                    className="w-full text-[11px] px-2.5 py-1.5 rounded-lg border border-[#e2e8f0] focus:border-[#44abff] focus:outline-none text-[#0f1e36]"
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
