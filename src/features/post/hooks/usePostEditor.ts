import { useState, useEffect, type ChangeEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useAuth } from "@/features/auth";
import { postService, type PostService } from "../services/post.service";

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
  const [reviewNotes, setReviewNotes] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(isEditing);

  const canDirectPublish = user?.role === "ADMIN" || user?.role === "COORDENACAO";

  useEffect(() => {
    if (isEditing && id) {
      setIsLoading(true);
      service
        .getById(id)
        .then((post) => {
          setTitle(post.title);
          setSlug(post.slug || "");
          setExcerpt(post.excerpt || "");
          setContent(post.content || "");
          setCoverImageId(post.coverImageId || "");
          setCoverPreview(post.coverImageId || null);
          setIsEvent(Boolean(post.isEvent));
          setReviewNotes(post.reviewNotes || null);
        })
        .catch(() => {
          alert("Erro ao carregar dados do post.");
          navigate("/dashboard/posts");
        })
        .finally(() => setIsLoading(false));
    }
  }, [id, isEditing, navigate, service]);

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
        published: directPublish,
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
