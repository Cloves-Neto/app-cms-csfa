import { useState, useEffect, useMemo, useCallback } from "react";
import { tagService, TagService } from "../services/tag.service";
import type { CreateTagInput, TagItem, TagStats } from "../types/tag.types";

const MAX_PINNED_TAGS = 6;

interface UseTagsOptions {
  service?: TagService;
  itemsPerPage?: number;
}

export function useTags(options: UseTagsOptions = {}) {
  const service = options.service ?? tagService;
  const [itemsPerPage, setItemsPerPageState] = useState<number>(options.itemsPerPage ?? 5);

  const [tags, setTags] = useState<TagItem[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState<string>("");
  const [filterStatus, setFilterStatus] = useState<"all" | "active" | "inactive">("all");
  const [currentPage, setCurrentPage] = useState<number>(1);

  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [editingTag, setEditingTag] = useState<TagItem | null>(null);

  const loadTags = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await service.getAll();
      setTags(data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Erro ao carregar tags");
    } finally {
      setIsLoading(false);
    }
  }, [service]);

  useEffect(() => {
    loadTags();
  }, [loadTags]);

  const pinnedTags = useMemo(() => {
    return tags
      .filter((t) => t.isPinned)
      .sort((a, b) => (a.pinOrder ?? 99) - (b.pinOrder ?? 99) || a.name.localeCompare(b.name))
      .slice(0, MAX_PINNED_TAGS);
  }, [tags]);

  const stats: TagStats = useMemo(() => {
    const active = tags.filter((t) => t.isActive).length;
    const totalUsage = tags.reduce((acc, t) => acc + t.usageCount, 0);
    return {
      total: tags.length,
      active,
      inactive: tags.length - active,
      totalUsage,
      pinned: pinnedTags.length,
    };
  }, [tags, pinnedTags.length]);

  const filteredTags = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return tags.filter((t) => {
      const matchesSearch =
        !query ||
        t.name.toLowerCase().includes(query) ||
        t.slug.toLowerCase().includes(query) ||
        t.description.toLowerCase().includes(query);

      if (filterStatus === "active") return matchesSearch && t.isActive;
      if (filterStatus === "inactive") return matchesSearch && !t.isActive;
      return matchesSearch;
    });
  }, [tags, searchQuery, filterStatus]);

  const totalPages = Math.ceil(filteredTags.length / itemsPerPage) || 1;
  const paginatedTags = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredTags.slice(start, start + itemsPerPage);
  }, [filteredTags, currentPage, itemsPerPage]);

  const openCreateModal = useCallback(() => {
    setEditingTag(null);
    setIsModalOpen(true);
  }, []);

  const openEditModal = useCallback((tag: TagItem) => {
    setEditingTag(tag);
    setIsModalOpen(true);
  }, []);

  const closeModal = useCallback(() => {
    setIsModalOpen(false);
    setEditingTag(null);
  }, []);

  const handleSaveTag = useCallback(
    async (data: CreateTagInput) => {
      if (editingTag) {
        const updated = await service.update(editingTag.id, data);
        setTags((prev) => prev.map((t) => (t.id === editingTag.id ? updated : t)));
      } else {
        const created = await service.create(data);
        setTags((prev) => [...prev, created]);
      }
      closeModal();
    },
    [editingTag, service, closeModal]
  );

  const handleDeleteTag = useCallback(
    async (id: string | number) => {
      await service.delete(id);
      setTags((prev) => prev.filter((t) => t.id !== id));
    },
    [service]
  );

  const handleToggleStatus = useCallback(
    async (id: string | number) => {
      const updated = await service.toggleStatus(id);
      setTags((prev) => prev.map((t) => (t.id === id ? updated : t)));
    },
    [service]
  );

  const handleTogglePin = useCallback(
    async (tag: TagItem) => {
      setError(null);
      if (!tag.isPinned && pinnedTags.length >= MAX_PINNED_TAGS) {
        setError(`Limite máximo de ${MAX_PINNED_TAGS} tags fixas atingido. Remova uma para adicionar outra.`);
        return;
      }

      const nextPinned = !tag.isPinned;
      const nextOrder = nextPinned ? pinnedTags.length + 1 : null;
      const updated = await service.update(tag.id, { isPinned: nextPinned, pinOrder: nextOrder });

      setTags((prev) => prev.map((t) => (t.id === tag.id ? { ...t, ...updated } : t)));
    },
    [pinnedTags.length, service]
  );

  const handleMovePinnedTag = useCallback(
    async (tagId: string | number, direction: "left" | "right") => {
      const idx = pinnedTags.findIndex((t) => t.id === tagId);
      if (idx === -1) return;
      const targetIdx = direction === "left" ? idx - 1 : idx + 1;
      if (targetIdx < 0 || targetIdx >= pinnedTags.length) return;

      const reordered = [...pinnedTags];
      const [moved] = reordered.splice(idx, 1);
      reordered.splice(targetIdx, 0, moved);

      const updates = reordered.map((item, index) => ({
        id: item.id,
        pinOrder: index + 1,
      }));

      setTags((prev) =>
        prev.map((t) => {
          const found = updates.find((u) => u.id === t.id);
          return found ? { ...t, pinOrder: found.pinOrder } : t;
        })
      );

      await Promise.all(
        updates.map((u) => service.update(u.id, { isPinned: true, pinOrder: u.pinOrder }))
      );
    },
    [pinnedTags, service]
  );

  return {
    tags,
    pinnedTags,
    maxPinnedTags: MAX_PINNED_TAGS,
    filteredTags,
    paginatedTags,
    stats,
    isLoading,
    error,
    searchQuery,
    filterStatus,
    currentPage,
    totalPages,
    itemsPerPage,
    isModalOpen,
    editingTag,
    setSearchQuery: (q: string) => {
      setSearchQuery(q);
      setCurrentPage(1);
    },
    setFilterStatus: (s: "all" | "active" | "inactive") => {
      setFilterStatus(s);
      setCurrentPage(1);
    },
    setCurrentPage,
    setItemsPerPage: (count: number) => {
      setItemsPerPageState(count);
      setCurrentPage(1);
    },
    refetch: loadTags,
    openCreateModal,
    openEditModal,
    closeModal,
    handleSaveTag,
    handleDeleteTag,
    handleToggleStatus,
    handleTogglePin,
    handleMovePinnedTag,
  };
}
