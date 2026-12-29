import { EyeOff, FolderPlus, Images, Pencil, Search, Trash2 } from "lucide-react";
import type { CmsGalleryAlbum } from "../types/gallery.types";

interface SmartphoneAlbumGridProps {
  albums: CmsGalleryAlbum[];
  categories: string[];
  selectedCategory: string;
  searchQuery: string;
  isLoading: boolean;
  onSelectCategory: (cat: string) => void;
  onSearchChange: (q: string) => void;
  onOpenAlbum: (albumId: string) => void;
  onEditAlbum: (album: CmsGalleryAlbum) => void;
  onDeleteAlbum: (album: CmsGalleryAlbum) => void;
  onCreateClick: () => void;
}

export function SmartphoneAlbumGrid(props: SmartphoneAlbumGridProps) {
  return (
    <div className="space-y-4 w-full h-full flex flex-col min-h-0 text-left">
      {/* Barra de filtros e busca */}
      <div className="bg-white rounded-xl border border-[#e2e8f0] p-3.5 flex flex-wrap items-center justify-between gap-3 shadow-xs">
        <div className="flex flex-wrap items-center gap-1.5">
          {props.categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => props.onSelectCategory(cat)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                props.selectedCategory === cat
                  ? "bg-[#0f1e36] text-white"
                  : "bg-gray-50 text-gray-600 hover:bg-gray-100"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#64748b]" />
          <input
            type="text"
            value={props.searchQuery}
            onChange={(e) => props.onSearchChange(e.target.value)}
            placeholder="Buscar álbum..."
            className="w-full pl-8 pr-3 py-1.5 rounded-xl border border-gray-200 text-xs focus:outline-none focus:border-[#44abff]"
          />
        </div>
      </div>

      {/* Grade de Álbuns estilo Smartphone */}
      <div className="flex-1 bg-white rounded-xl border border-[#e2e8f0] p-4 sm:p-5 overflow-y-auto min-h-0">
        {props.isLoading ? (
          <div className="py-16 text-center text-xs text-[#64748b]">Carregando álbuns...</div>
        ) : props.albums.length === 0 ? (
          <div className="py-16 flex flex-col items-center justify-center text-center gap-3">
            <Images size={36} className="text-gray-300" />
            <p className="text-xs font-semibold text-gray-500">
              Nenhum álbum encontrado. Crie um álbum e envie várias fotos de uma vez!
            </p>
            <button
              type="button"
              onClick={props.onCreateClick}
              className="px-4 py-2 rounded-xl bg-[#44abff] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <FolderPlus size={14} /> Criar Primeiro Álbum
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {props.albums.map((album) => {
              const cover = album.coverUrl || album.photos[0]?.url;
              return (
                <div key={album.id} className="group flex flex-col gap-2">
                  <div
                    onClick={() => props.onOpenAlbum(album.id)}
                    className="relative aspect-square rounded-lg overflow-hidden bg-gray-100 border border-gray-200/80 cursor-pointer shadow-xs hover:border-[#44abff] transition-all"
                  >
                    {cover ? (
                      <img
                        src={cover}
                        alt={album.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center text-gray-300 gap-1">
                        <Images size={28} />
                        <span className="text-[11px] font-semibold">Vazio</span>
                      </div>
                    )}

                    {!album.published && (
                      <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-gray-900/75 text-white text-[11px] font-bold flex items-center gap-1">
                        <EyeOff size={10} /> Oculto
                      </span>
                    )}

                    <div
                      onClick={(e) => e.stopPropagation()}
                      className="absolute top-2 right-2 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <button
                        type="button"
                        onClick={() => props.onEditAlbum(album)}
                        className="p-1.5 rounded-lg bg-white/95 text-[#0f1e36] hover:text-[#2993ed] shadow-xs cursor-pointer"
                        title="Editar álbum"
                      >
                        <Pencil size={12} />
                      </button>
                      <button
                        type="button"
                        onClick={() => props.onDeleteAlbum(album)}
                        className="p-1.5 rounded-lg bg-white/95 text-red-600 hover:bg-red-50 shadow-xs cursor-pointer"
                        title="Excluir álbum"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>

                    <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded-full bg-black/65 text-white text-[11px] font-bold">
                      {album.photos.length}
                    </span>
                  </div>

                  <div className="px-0.5">
                    <button
                      type="button"
                      onClick={() => props.onOpenAlbum(album.id)}
                      className="text-xs font-extrabold text-[#0f1e36] hover:text-[#2993ed] line-clamp-1 text-left cursor-pointer"
                    >
                      {album.title}
                    </button>
                    <p className="text-[11px] text-[#64748b]">
                      {album.category} • {album.photos.length} foto(s)
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
