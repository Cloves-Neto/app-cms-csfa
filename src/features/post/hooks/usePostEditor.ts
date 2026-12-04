import { useState, useEffect, useMemo, type ChangeEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useAuth } from "@/features/auth";
import { tagService } from "@/features/tags";
import { cmsGalleryService, type CmsGalleryAlbum } from "@/features/gallery";
import { postService, type PostService } from "../services/post.service";
import type { SelectableTag } from "../components/PostTagSelector";
import { stripEventGallery } from "../utils/postGalleryHtml";

function generateSlug(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function usePostEditor(service: PostService = postService) {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const isEditing = Boolean(id);

  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [excerpt, setExcerpt] = useState("");
  const [content, setContent] = useState("");
  const [coverImageId, setCoverImageId] = useState("");
  const [coverPreview, setCoverPreview] = useState<string | null>(null);
  const [isEvent, setIsEvent] = useState(false);

  const [availableAlbums, setAvailableAlbums] = useState<CmsGalleryAlbum[]>([]);
  const [selectedAlbumId, setSelectedAlbumId] = useState<string | null>(null);
  const [isUploadingGallery, setIsUploadingGallery] = useState(false);

  const [availableTags, setAvailableTags] = useState<SelectableTag[]>([]);
  const [selectedTagIds, setSelectedTagIds] = useState<string[]>([]);
  const [reviewNotes, setReviewNotes] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(isEditing);

  const canDirectPublish =
    user?.role === "ADMIN" || user?.role === "COORDENACAO" || user?.role === "TI";

  useEffect(() => {
    tagService
      .getAll()
      .then((list) =>
        setAvailableTags(list.map((t) => ({ id: String(t.id), name: t.name, color: t.color })))
      )
      .catch(() => setAvailableTags([]));

    cmsGalleryService
      .getAll()
      .then(setAvailableAlbums)
      .catch(() => setAvailableAlbums([]));
  }, []);

  useEffect(() => {
    if (isEditing && id) {
      setIsLoading(true);
      service
        .getById(id)
        .then((post) => {
          setTitle(post.title);
          setSlug(post.slug || "");
          setExcerpt(post.excerpt || "");
          setContent(post.albumId ? stripEventGallery(post.content || "") : post.content || "");
          setCoverImageId(post.coverImageId || "");
          setCoverPreview(post.coverImageId || null);
          setIsEvent(Boolean(post.isEvent || post.albumId));
          setSelectedAlbumId(post.albumId || null);
          const initialTagIds =
            post.tagIds ??
            post.tags?.map((pt: any) => pt.tag?.id || pt.id).filter(Boolean) ??
            [];
          setSelectedTagIds(initialTagIds);
          setReviewNotes(post.reviewNotes || null);
        })
        .catch(() => {
          alert("Erro ao carregar dados do post.");
          navigate("/dashboard/posts");
        })
        .finally(() => setIsLoading(false));
    }
  }, [id, isEditing, navigate, service]);

  const selectedAlbum = useMemo(
    () => availableAlbums.find((a) => a.id === selectedAlbumId) || null,
    [availableAlbums, selectedAlbumId]
  );

  const handleTitleChange = (val: string) => {
    setTitle(val);
    if (!isEditing || !slug) {
      setSlug(generateSlug(val));
    }
  };

  const handleImageUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setIsUploading(true);
      const url = await service.uploadCoverImage(file);
      if (url) {
        setCoverImageId(url);
        setCoverPreview(url);
      }
    } catch {
      alert("Erro ao fazer upload da imagem de capa.");
    } finally {
      setIsUploading(false);
    }
  };

  const handleClearCover = () => {
    setCoverPreview(null);
    setCoverImageId("");
  };

  const toggleTag = (tagId: string) => {
    setSelectedTagIds((prev) =>
      prev.includes(tagId) ? prev.filter((idItem) => idItem !== tagId) : [...prev, tagId]
    );
  };

  const handleGalleryUpload = async (files: FileList) => {
    const fileArray = Array.from(files);
    if (fileArray.length === 0) return;

    try {
      setIsUploadingGallery(true);
      let targetAlbumId = selectedAlbumId;

      if (!targetAlbumId) {
        const autoTitle = title.trim() || `Evento CSFA ${new Date().toLocaleDateString("pt-BR")}`;
        const createdAlbum = await cmsGalleryService.ensureAlbumForPost({
          title: autoTitle,
          slug: slug || generateSlug(autoTitle),
          description: excerpt || undefined,
          coverUrl: coverImageId || undefined,
        });
        targetAlbumId = createdAlbum.id;
        setSelectedAlbumId(createdAlbum.id);
        setAvailableAlbums((prev) =>
          prev.some((a) => a.id === createdAlbum.id) ? prev : [createdAlbum, ...prev]
        );
      }

      let updatedAlbum: CmsGalleryAlbum | null = null;
      for (let i = 0; i < fileArray.length; i += 25) {
        updatedAlbum = await cmsGalleryService.uploadPhotos(
          targetAlbumId,
          fileArray.slice(i, i + 25)
        );
      }

      if (updatedAlbum) {
        setAvailableAlbums((prev) =>
          prev.map((a) => (a.id === updatedAlbum!.id ? updatedAlbum! : a))
        );
        if (!coverImageId && updatedAlbum.coverUrl) {
          setCoverImageId(updatedAlbum.coverUrl);
          setCoverPreview(updatedAlbum.coverUrl);
        }
      }
    } catch {
      alert("Erro ao enviar imagens para o álbum do evento.");
    } finally {
      setIsUploadingGallery(false);
    }
  };

  const handleUpdateGalleryCaption = async (photoId: string, caption: string) => {
    await cmsGalleryService.updatePhoto(photoId, { caption });
    setAvailableAlbums((prev) =>
      prev.map((a) =>
        a.id === selectedAlbumId
          ? { ...a, photos: a.photos.map((p) => (p.id === photoId ? { ...p, caption } : p)) }
          : a
      )
    );
  };

  const handleRemoveGalleryPhoto = async (photoId: string) => {
    const updatedAlbum = await cmsGalleryService.deletePhoto(photoId);
    if (updatedAlbum?.id) {
      setAvailableAlbums((prev) =>
        prev.map((a) => (a.id === updatedAlbum.id ? updatedAlbum : a))
      );
    }
  };

  const handleSubmit = async (submitForReview: boolean, directPublish: boolean = false) => {
    if (!title.trim()) {
      alert("O título do post é obrigatório.");
      return;
    }
    if (!content.trim()) {
      alert("O conteúdo da postagem é obrigatório.");
      return;
    }

    try {
      setIsSaving(true);
      const payload: any = {
        title,
        slug: slug || generateSlug(title),
        excerpt,
        content,
        coverImageId: coverImageId || undefined,
        isEvent,
        albumId: isEvent ? selectedAlbumId || null : null,
        published: directPublish,
        tagIds: selectedTagIds,
      };

      const savedPost = isEditing && id
        ? await service.update(id, payload)
        : await service.create(payload);

      if (submitForReview && savedPost?.id) {
        await service.submitReview(savedPost.id);
      }

      alert(
        directPublish
          ? "Post publicado com sucesso!"
          : submitForReview
          ? "Post salvo e submetido para revisão pedagógica!"
          : "Rascunho salvo com sucesso!"
      );

      navigate("/dashboard/posts");
    } catch (error: any) {
      alert(error.message || "Erro ao salvar postagem.");
    } finally {
      setIsSaving(false);
    }
  };

  return {
    isEditing,
    title,
    slug,
    setSlug,
    excerpt,
    setExcerpt,
    content,
    setContent,
    coverPreview,
    isEvent,
    setIsEvent,
    availableAlbums,
    selectedAlbum,
    setSelectedAlbumId,
    isUploadingGallery,
    handleGalleryUpload,
    handleUpdateGalleryCaption,
    handleRemoveGalleryPhoto,
    availableTags,
    selectedTagIds,
    toggleTag,
    reviewNotes,
    isUploading,
    isSaving,
    isLoading,
    canDirectPublish,
    handleTitleChange,
    handleImageUpload,
    handleClearCover,
    handleSubmit,
  };
}
