import { useCallback, useEffect, useMemo, useState } from "react";
import { cmsGalleryService, CmsGalleryService } from "../services/gallery.service";
import type {
  CmsGalleryAlbum,
  CreateCmsAlbumDTO,
  UpdateCmsAlbumDTO,
} from "../types/gallery.types";

export function useCmsGallery(service: CmsGalleryService = cmsGalleryService) {
  const [albums, setAlbums] = useState<CmsGalleryAlbum[]>([]);
  const [selectedAlbumId, setSelectedAlbumId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("Todos");
  const [isLoading, setIsLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAlbum, setEditingAlbum] = useState<CmsGalleryAlbum | null>(null);

  const loadAlbums = useCallback(async () => {
    setIsLoading(true);
    try {
      const list = await service.getAll();
      setAlbums(list);
    } catch {
      setAlbums([]);
    } finally {
      setIsLoading(false);
    }
  }, [service]);

  useEffect(() => {
    loadAlbums();
  }, [loadAlbums]);

  const activeAlbum = useMemo(
    () => albums.find((a) => a.id === selectedAlbumId) || null,
    [albums, selectedAlbumId]
  );

  const categories = useMemo(() => {
    const set = new Set(albums.map((a) => a.category).filter(Boolean));
    return ["Todos", ...Array.from(set)];
  }, [albums]);

  const filteredAlbums = useMemo(() => {
    return albums.filter((album) => {
      const matchCat =
        selectedCategory === "Todos" || album.category === selectedCategory;
      const q = searchQuery.trim().toLowerCase();
      const matchSearch =
        !q ||
        album.title.toLowerCase().includes(q) ||
        (album.description || "").toLowerCase().includes(q);
      return matchCat && matchSearch;
    });
  }, [albums, searchQuery, selectedCategory]);

  const openCreateModal = () => {
    setEditingAlbum(null);
    setIsModalOpen(true);
  };

  const openEditModal = (album: CmsGalleryAlbum) => {
    setEditingAlbum(album);
    setIsModalOpen(true);
  };

  const handleSaveAlbum = async (
    payload: CreateCmsAlbumDTO | UpdateCmsAlbumDTO,
    initialFiles: File[]
  ) => {
    if (editingAlbum) {
      let updated = await service.updateAlbum(editingAlbum.id, payload);
      if (initialFiles.length > 0) {
        updated = await service.uploadPhotos(editingAlbum.id, initialFiles);
      }
      setAlbums((prev) => prev.map((a) => (a.id === updated.id ? updated : a)));
    } else {
      let created = await service.createAlbum(payload as CreateCmsAlbumDTO);
      if (initialFiles.length > 0) {
        created = await service.uploadPhotos(created.id, initialFiles);
      }
      setAlbums((prev) => [created, ...prev]);
      setSelectedAlbumId(created.id);
    }
    setIsModalOpen(false);
  };

  const handleDeleteAlbum = async (album: CmsGalleryAlbum) => {
    if (!window.confirm(`Excluir o álbum "${album.title}" e todas as suas fotos?`)) {
      return;
    }
    await service.deleteAlbum(album.id);
    setAlbums((prev) => prev.filter((a) => a.id !== album.id));
    if (selectedAlbumId === album.id) setSelectedAlbumId(null);
  };

  const handleUploadPhotos = async (albumId: string, fileList: FileList | File[]) => {
    const files = Array.from(fileList);
    if (files.length === 0) return;

    try {
      setIsUploading(true);
      // Envia em lotes de até 25 arquivos por requisição para suportar dezenas de fotos
      let latestAlbum: CmsGalleryAlbum | null = null;
      for (let i = 0; i < files.length; i += 25) {
        const chunk = files.slice(i, i + 25);
        latestAlbum = await service.uploadPhotos(albumId, chunk);
      }
      if (latestAlbum) {
        setAlbums((prev) =>
          prev.map((a) => (a.id === latestAlbum!.id ? latestAlbum! : a))
        );
      }
    } catch {
      alert("Erro ao fazer upload das fotos. Verifique o formato dos arquivos.");
    } finally {
      setIsUploading(false);
    }
  };

  const handleSetCover = async (albumId: string, photoUrl: string) => {
    const updated = await service.updateAlbum(albumId, { coverUrl: photoUrl });
    setAlbums((prev) => prev.map((a) => (a.id === updated.id ? updated : a)));
  };

  const handleUpdateCaption = async (
    albumId: string,
    photoId: string,
    caption: string
  ) => {
    await service.updatePhoto(photoId, { caption });
    setAlbums((prev) =>
      prev.map((a) =>
        a.id === albumId
          ? {
              ...a,
              photos: a.photos.map((p) =>
                p.id === photoId ? { ...p, caption } : p
              ),
            }
          : a
      )
    );
  };

  const handleDeletePhoto = async (photoId: string) => {
    const updatedAlbum = await service.deletePhoto(photoId);
    if (updatedAlbum?.id) {
      setAlbums((prev) =>
        prev.map((a) => (a.id === updatedAlbum.id ? updatedAlbum : a))
      );
    }
  };

  return {
    albums: filteredAlbums,
    allAlbumsCount: albums.length,
    activeAlbum,
    selectedAlbumId,
    setSelectedAlbumId,
    categories,
    selectedCategory,
    setSelectedCategory,
    searchQuery,
    setSearchQuery,
    isLoading,
    isUploading,
    isModalOpen,
    setIsModalOpen,
    editingAlbum,
    openCreateModal,
    openEditModal,
    handleSaveAlbum,
    handleDeleteAlbum,
    handleUploadPhotos,
    handleSetCover,
    handleUpdateCaption,
    handleDeletePhoto,
  };
}
