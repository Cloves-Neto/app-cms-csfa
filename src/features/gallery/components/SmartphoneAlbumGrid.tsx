import { EyeOff, FolderPlus, Images, Pencil, Search, Trash2 } from "lucide-react";
import { Button, CardsSkeleton, EmptyState } from "@/components/common";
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
      {/* Seção 2 — Filter & Search Bar padronizada */}
      <div className="bg-white rounded-xl border border-[#e2e8f0] p-4 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-2 md:pb-0">
          {props.categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => props.onSelectCategory(cat)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                props.selectedCategory === cat
                  ? "bg-[#0f1e36] text-white shadow-xs"
                  : "bg-gray-50 text-gray-600 hover:bg-gray-100"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-64 shrink-0">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#64748b]" />
          <input
            type="text"
            value={props.searchQuery}
            onChange={(e) => props.onSearchChange(e.target.value)}
            placeholder="Buscar álbum..."
            className="w-full pl-8 pr-3 py-2 text-xs rounded-xl bg-gray-50 border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#44abff]/30 text-[#0f1e36]"
          />
        </div>
      </div>

      {/* Seção 3 — Card Principal de Conteúdo */}
      <div className="flex-1 bg-white rounded-xl border border-[#e2e8f0] shadow-xs p-4 sm:p-5 overflow-y-auto min-h-[460px] flex flex-col justify-between">
        {props.isLoading ? (
          <CardsSkeleton count={8} />
        ) : props.albums.length === 0 ? (
          <div className="flex-1 flex items-center justify-center py-10">
            <EmptyState
              icon={<Images size={32} />}
              title="Nenhum álbum encontrado"
              description="Crie um álbum e envie várias fotos de uma vez para organizar a galeria do colégio."
              action={
                <Button
                  onClick={props.onCreateClick}
                  icon={<FolderPlus size={15} className="text-[#44abff]" />}
                  size="md"
                >
                  Criar Primeiro Álbum
                </Button>
              }
            />
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {props.albums.map((album) => {
              const cover = album.coverUrl || album.photos[0]?.url;
              return (
                <div
                  key={album.id}
                  className="group rounded-xl border border-gray-200/80 bg-white overflow-hidden shadow-xs hover:border-[#44abff] transition-all flex flex-col"
                >
                  <div
                    onClick={() => props.onOpenAlbum(album.id)}
                    className="relative aspect-square overflow-hidden bg-slate-50 cursor-pointer"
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
                        className="p-1.5 rounded-lg bg-white/95 text-[#0f1e36] hover:text-[#44abff] shadow-xs cursor-pointer"
                        title="Editar álbum"
                      >
                        <Pencil size={12} />
                      </button>
                      <button
                        type="button"
                        onClick={() => props.onDeleteAlbum(album)}
                        className="p-1.5 rounded-lg bg-white/95 text-rose-600 hover:bg-rose-50 shadow-xs cursor-pointer"
                        title="Excluir álbum"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>

                    <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded-full bg-[#0f1e36]/80 text-white text-[11px] font-bold">
                      {album.photos.length}
                    </span>
                  </div>

                  <div className="p-3">
                    <button
                      type="button"
                      onClick={() => props.onOpenAlbum(album.id)}
                      className="text-xs font-bold text-[#0f1e36] hover:text-[#44abff] line-clamp-1 text-left cursor-pointer transition-colors"
                    >
                      {album.title}
                    </button>
                    <p className="text-[11px] text-gray-500 mt-0.5 truncate">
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
