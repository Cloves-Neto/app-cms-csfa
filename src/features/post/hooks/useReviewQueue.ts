import { useState, useEffect, useCallback, useMemo } from "react";
import { postService, type PostService } from "../services/post.service";
import type { Post } from "../types/post.types";

export function useReviewQueue(service: PostService = postService) {
  const [queue, setQueue] = useState<Post[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);
  const [previewPost, setPreviewPost] = useState<Post | null>(null);
  const [returnNotes, setReturnNotes] = useState<string>("");
  const [isProcessing, setIsProcessing] = useState<boolean>(false);

  const loadQueue = useCallback(async () => {
    setIsLoading(true);
    const data = await service.getReviewQueue();
    setQueue(data);
    setIsLoading(false);
  }, [service]);

  useEffect(() => {
    loadQueue();
  }, [loadQueue]);

  const handleApprove = async (post: Post) => {
    if (!confirm(`Aprovar e publicar o post "${post.title}" no site institucional?`)) return;
    try {
      setIsProcessing(true);
      await service.approve(post.id);
      await loadQueue();
    } catch {
      alert("Erro ao aprovar postagem.");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleReturn = async () => {
    if (!selectedPost) return;
    if (!returnNotes.trim()) {
      alert("Por favor, digite as observações e orientações para o professor.");
      return;
    }

    try {
      setIsProcessing(true);
      await service.returnPost(selectedPost.id, returnNotes);
      setSelectedPost(null);
      setReturnNotes("");
      await loadQueue();
    } catch {
      alert("Erro ao devolver postagem.");
    } finally {
      setIsProcessing(false);
    }
  };

  const filteredQueue = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return queue;
    return queue.filter(
      (post) =>
        post.title.toLowerCase().includes(q) ||
        post.author.toLowerCase().includes(q) ||
        (post.excerpt && post.excerpt.toLowerCase().includes(q))
    );
  }, [queue, searchTerm]);

  const closeReturnModal = () => {
    setSelectedPost(null);
    setReturnNotes("");
  };

  return {
    filteredQueue,
    isLoading,
    searchTerm,
    setSearchTerm,
    selectedPost,
    setSelectedPost,
    previewPost,
    setPreviewPost,
    returnNotes,
    setReturnNotes,
    isProcessing,
    handleApprove,
    handleReturn,
    closeReturnModal,
  };
}
