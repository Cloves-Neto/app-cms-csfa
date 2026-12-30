import { useState } from "react";
import { MoreVertical, Pencil, Pin, PinOff, RefreshCw, Trash2 } from "lucide-react";
import {
  TableSkeleton,
  EmptyState,
  Pagination,
  ConfirmActionModal,
  MobileActionSheet,
} from "@/components/common";
import type { TagItem } from "../types/tag.types";
import { TagTableRow } from "./TagTableRow";

interface TagTableProps {
  tags: TagItem[];
  totalFilteredCount: number;
  isLoading: boolean;
  currentPage: number;
  itemsPerPage: number;
  onPageChange: (page: number) => void;
  onItemsPerPageChange?: (count: number) => void;
  onEdit: (tag: TagItem) => void;
  onDelete: (id: string | number) => Promise<void> | void;
  onToggleStatus: (id: string | number) => void;
  onTogglePin: (tag: TagItem) => void;
  canPinMore: boolean;
}

export function TagTable({
  tags,
  totalFilteredCount,
  isLoading,
  currentPage,
  itemsPerPage,
  onPageChange,
  onItemsPerPageChange,
  onEdit,
  onDelete,
  onToggleStatus,
  onTogglePin,
  canPinMore,
}: TagTableProps) {
  const [contextTag, setContextTag] = useState<TagItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<TagItem | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  if (isLoading) {
    return <TableSkeleton rows={5} cols={6} />;
  }

  if (totalFilteredCount === 0) {
    return (
      <EmptyState
        title="Nenhuma tag encontrada"
        description="Não encontramos nenhuma tag correspondente aos filtros informados."
      />
    );
  }

  const totalPages = Math.ceil(totalFilteredCount / itemsPerPage) || 1;

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await onDelete(deleteTarget.id);
      setDeleteTarget(null);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="flex-1 min-h-0 flex flex-col justify-between overflow-hidden pt-1">
      {/* Mobile / Tablet (< lg) */}
      <div className="lg:hidden flex-1 overflow-y-auto space-y-2.5 pb-3">
        {tags.map((tag) => (
          <div
            key={tag.id}
            className="p-3.5 rounded-lg bg-slate-50/70 border border-[#e2e8f0] flex items-center justify-between gap-3"
          >
            <div className="min-w-0 flex-1 space-y-1">
              <div className="flex items-center gap-2">
                <span
                  className={`px-2 py-0.5 rounded-md text-[11px] font-semibold border ${
                    tag.isActive
                      ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                      : "bg-slate-100 text-[#64748b] border-[#e2e8f0]"
                  }`}
                >
                  {tag.isActive ? "Ativa" : "Inativa"}
                </span>
                <span className="text-xs text-[#64748b] font-mono truncate">/{tag.slug}</span>
              </div>
              <h3 className="text-sm font-bold text-[#0f1e36] truncate">{tag.name}</h3>
            </div>

            <button
              type="button"
              onClick={() => setContextTag(tag)}
              className="min-h-[44px] min-w-[44px] -mr-1.5 flex items-center justify-center rounded-lg text-[#64748b] hover:text-[#0f1e36] hover:bg-slate-200/70 shrink-0 cursor-pointer"
              aria-label={`Ações para ${tag.name}`}
            >
              <MoreVertical size={18} />
            </button>
          </div>
        ))}
      </div>

      {/* Desktop (>= lg) */}
      <div className="hidden lg:block overflow-x-auto overflow-y-auto flex-1 min-h-0 pr-1">
        <table className="w-full text-left border-collapse min-w-160">
          <thead>
            <tr className="border-b border-[#e2e8f0] text-xs font-semibold text-[#64748b] uppercase tracking-wider bg-slate-50/70">
              <th className="py-3.5 px-4 rounded-l-lg">Tag / Categoria</th>
              <th className="py-3.5 px-4">Slug URL</th>
              <th className="py-3.5 px-4">Descrição</th>
              <th className="py-3.5 px-4 text-center">Utilização</th>
              <th className="py-3.5 px-4 text-center">Status</th>
              <th className="py-3.5 px-4 text-right rounded-r-lg">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {tags.map((tag) => (
              <TagTableRow
                key={tag.id}
                tag={tag}
                canPinMore={canPinMore}
                onEdit={onEdit}
                onDelete={() => setDeleteTarget(tag)}
                onToggleStatus={onToggleStatus}
                onTogglePin={onTogglePin}
              />
            ))}
          </tbody>
        </table>
      </div>

      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        totalItems={totalFilteredCount}
        itemsPerPage={itemsPerPage}
        onPageChange={onPageChange}
        onItemsPerPageChange={onItemsPerPageChange}
      />

      <MobileActionSheet
        isOpen={Boolean(contextTag)}
        title={contextTag?.name ?? ""}
        subtitle={contextTag ? `/${contextTag.slug}` : undefined}
        onClose={() => setContextTag(null)}
        actions={
          contextTag
            ? [
                {
                  label: contextTag.isPinned ? "Remover do Filtro Fixo" : "Fixar no Filtro do Site",
                  icon: contextTag.isPinned ? (
                    <PinOff size={16} className="text-[#44abff]" />
                  ) : (
                    <Pin size={16} className="text-[#44abff]" />
                  ),
                  onClick: () => onTogglePin(contextTag),
                },
                {
                  label: "Editar Tag",
                  icon: <Pencil size={16} className="text-[#2993ed]" />,
                  onClick: () => onEdit(contextTag),
                },
                {
                  label: contextTag.isActive ? "Desativar Tag" : "Ativar Tag",
                  icon: <RefreshCw size={16} className="text-[#64748b]" />,
                  onClick: () => onToggleStatus(contextTag.id),
                },
                {
                  label: "Excluir Tag",
                  icon: <Trash2 size={16} />,
                  variant: "danger",
                  onClick: () => setDeleteTarget(contextTag),
                },
              ]
            : []
        }
      />

      <ConfirmActionModal
        isOpen={Boolean(deleteTarget)}
        title="Excluir Tag"
        description={`Tem certeza que deseja excluir permanentemente a tag "${deleteTarget?.name ?? ""}"?`}
        confirmLabel="Excluir Permanentemente"
        confirmKeyword="EXCLUIR"
        variant="danger"
        isLocked={isDeleting}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
