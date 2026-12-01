import { useState, useEffect, useCallback, useMemo, type FormEvent, type MouseEvent } from "react";
import { submissionService, type SubmissionService } from "../services/submission.service";
import type { ContactSubmission, SubmissionStatus, SubmissionType } from "../types/submission.types";

export function useSubmissions(service: SubmissionService = submissionService) {
  const [submissions, setSubmissions] = useState<ContactSubmission[]>([]);
  const [allSubmissions, setAllSubmissions] = useState<ContactSubmission[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [activeTab, setActiveTab] = useState<SubmissionType | "ALL">("ALL");
  const [selectedStatus, setSelectedStatus] = useState<SubmissionStatus | "ALL">("ALL");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedItem, setSelectedItem] = useState<ContactSubmission | null>(null);
  const [internalNotes, setInternalNotes] = useState<string>("");
  const [isUpdating, setIsUpdating] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [promptModal, setPromptModal] = useState<{
    isOpen: boolean;
    newStatus: SubmissionStatus | null;
    note: string;
  }>({ isOpen: false, newStatus: null, note: "" });

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  }, []);

  const loadSubmissions = useCallback(async () => {
    setIsLoading(true);
    const [filteredData, allData] = await Promise.all([
      service.getAll({ type: activeTab, status: selectedStatus, search: searchQuery || undefined }),
      service.getAll(),
    ]);
    setSubmissions(filteredData);
    setAllSubmissions(allData);
    setIsLoading(false);
    return filteredData;
  }, [service, activeTab, selectedStatus, searchQuery]);

  useEffect(() => {
    loadSubmissions();
  }, [activeTab, selectedStatus]);

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    loadSubmissions();
  };

  const handleOpenDetail = (item: ContactSubmission) => {
    setSelectedItem(item);
    setInternalNotes(item.notes || "");
  };

  const handleCloseDetail = () => {
    if (selectedItem && internalNotes !== (selectedItem.notes || "")) {
      if (!window.confirm("Existem alterações nas anotações não salvas. Deseja descartar as alterações e fechar?")) {
        return;
      }
    }
    setSelectedItem(null);
    setInternalNotes("");
  };

  const performStatusUpdate = async (newStatus: SubmissionStatus, finalNote: string) => {
    if (!selectedItem) return;
    setIsUpdating(true);
    const updatedItem = await service.updateStatus(selectedItem.id, newStatus, finalNote);
    setIsUpdating(false);

    if (updatedItem) {
      setSelectedItem(updatedItem.id ? updatedItem : { ...selectedItem, status: newStatus, notes: finalNote });
      const refreshed = await loadSubmissions();
      const matched = refreshed.find((i) => i.id === selectedItem.id);
      if (matched) setSelectedItem(matched);
      setInternalNotes(finalNote);
      showToast("Alterações salvas com sucesso!");
    } else {
      alert("Erro ao salvar alterações.");
    }
  };

  const handleStatusClick = (newStatus: SubmissionStatus) => {
    if (!selectedItem || newStatus === selectedItem.status) return;
    setPromptModal({ isOpen: true, newStatus, note: "" });
  };

  const handleSaveNotes = async () => {
    if (!selectedItem) return;
    if (internalNotes === (selectedItem.notes || "")) {
      showToast("Nenhuma alteração nas anotações.");
      return;
    }
    await performStatusUpdate(selectedItem.status, internalNotes);
  };

  const handleConfirmPrompt = async () => {
    if (promptModal.newStatus && promptModal.note.trim()) {
      await performStatusUpdate(promptModal.newStatus, promptModal.note);
      setPromptModal({ isOpen: false, newStatus: null, note: "" });
    }
  };

  const handleDelete = async (id: string, e?: MouseEvent) => {
    if (e) e.stopPropagation();
    if (!confirm("Deseja realmente remover esta mensagem do registro?")) return;
    if (await service.delete(id)) {
      setSubmissions((prev) => prev.filter((item) => item.id !== id));
      setAllSubmissions((prev) => prev.filter((item) => item.id !== id));
      if (selectedItem?.id === id) handleCloseDetail();
    }
  };

  const counts = useMemo(() => {
    const base =
      allSubmissions.length > 0 || (activeTab === "ALL" && selectedStatus === "ALL" && !searchQuery)
        ? allSubmissions
        : submissions;
    return {
      totalCount: base.length,
      pendingCount: base.filter((s) => s.status === "PENDING").length,
      contactCount: base.filter((s) => s.type === "CONTACT").length,
      careersCount: base.filter((s) => s.type === "CAREERS").length,
      admissionsCount: base.filter((s) => s.type === "ADMISSIONS").length,
    };
  }, [allSubmissions, submissions, activeTab, selectedStatus, searchQuery]);

  return {
    submissions,
    isLoading,
    activeTab,
    setActiveTab,
    selectedStatus,
    setSelectedStatus,
    searchQuery,
    setSearchQuery,
    selectedItem,
    internalNotes,
    setInternalNotes,
    isUpdating,
    toastMessage,
    promptModal,
    setPromptModal,
    counts,
    handleSearch,
    handleOpenDetail,
    handleCloseDetail,
    handleStatusClick,
    handleSaveNotes,
    handleConfirmPrompt,
    handleDelete,
  };
}
