import { useState } from "react";
import { MoreVertical, Pencil, RefreshCw, Trash2 } from "lucide-react";
import {
  TableSkeleton,
  CardsSkeleton,
  EmptyState,
  Pagination,
  ConfirmActionModal,
  MobileActionSheet,
} from "@/components/common";
import type { Banner } from "../types/banner.types";
import { BannerCard } from "./BannerCard";
import { BannerTableRow } from "./BannerTableRow";

interface BannerTableProps {
  banners: Banner[];
  totalFilteredCount: number;
  isLoading: boolean;
  viewMode: "cards" | "table";
  currentPage: number;
  itemsPerPage: number;
  onPageChange: (page: number) => void;
  onItemsPerPageChange?: (count: number) => void;
  onEdit: (banner: Banner) => void;
  onDelete: (id: string | number) => Promise<void> | void;
  onToggleStatus: (id: string | number) => void;
  onReorder: (id: string | number, direction: "up" | "down") => void;
}

export function BannerTable({
  banners,
  totalFilteredCount,
  isLoading,
  viewMode,
  currentPage,
  itemsPerPage,
  onPageChange,
  onItemsPerPageChange,
  onEdit,
  onDelete,
  onToggleStatus,
  onReorder,
}: BannerTableProps) {
  const [contextBanner, setContextBanner] = useState<Banner | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Banner | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  if (isLoading) {
    return viewMode === "cards" ? <CardsSkeleton count={6} /> : <TableSkeleton rows={5} cols={6} />;
  }

  if (totalFilteredCount === 0) {
    return (
      <EmptyState
        title="Nenhum banner encontrado"
        description="Não encontramos nenhum banner cadastrado com os filtros informados."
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
      {viewMode === "cards" ? (
        <div className="overflow-y-auto flex-1 min-h-0 pr-1 pb-4">
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {banners.map((banner) => (
              <BannerCard
                key={banner.id}
                banner={banner}
                onEdit={onEdit}
                onDelete={() => setDeleteTarget(banner)}
                onToggleStatus={onToggleStatus}
                onReorder={onReorder}
              />
            ))}
          </div>
        </div>
      ) : (
        <>
          {/* Mobile / Tablet (< lg) */}
          <div className="lg:hidden flex-1 overflow-y-auto space-y-2.5 pb-3">
            {banners.map((banner) => (
              <div
                key={banner.id}
                className="p-3.5 rounded-lg bg-slate-50/70 border border-[#e2e8f0] flex items-center justify-between gap-3"
              >
                <div className="min-w-0 flex-1 space-y-1">
                  <span
                    className={`inline-block px-2 py-0.5 rounded-md text-[11px] font-semibold border ${
                      banner.isActive
                        ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                        : "bg-slate-100 text-[#64748b] border-[#e2e8f0]"
                    }`}
                  >
                    {banner.isActive ? "Ativo" : "Inativo"}
                  </span>
                  <h3 className="text-sm font-bold text-[#0f1e36] truncate">{banner.title}</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setContextBanner(banner)}
                  className="min-h-[44px] min-w-[44px] -mr-1.5 flex items-center justify-center rounded-lg text-[#64748b] hover:text-[#0f1e36] hover:bg-slate-200/70 shrink-0 cursor-pointer"
                  aria-label={`Ações para ${banner.title}`}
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
                  <th className="py-3.5 px-4 rounded-l-lg">Ordem</th>
                  <th className="py-3.5 px-4">Imagem</th>
                  <th className="py-3.5 px-4">Título / Link</th>
                  <th className="py-3.5 px-4">Data Publicação</th>
                  <th className="py-3.5 px-4 text-center">Status</th>
                  <th className="py-3.5 px-4 text-right rounded-r-lg">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {banners.map((banner) => (
                  <BannerTableRow
                    key={banner.id}
                    banner={banner}
                    onEdit={onEdit}
                    onDelete={() => setDeleteTarget(banner)}
                    onToggleStatus={onToggleStatus}
                    onReorder={onReorder}
                  />
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        totalItems={totalFilteredCount}
        itemsPerPage={itemsPerPage}
        onPageChange={onPageChange}
        onItemsPerPageChange={onItemsPerPageChange}
      />

      <MobileActionSheet
        isOpen={Boolean(contextBanner)}
        title={contextBanner?.title ?? ""}
        onClose={() => setContextBanner(null)}
        actions={
          contextBanner
            ? [
                {
                  label: "Editar Banner",
                  icon: <Pencil size={16} className="text-[#2993ed]" />,
                  onClick: () => onEdit(contextBanner),
                },
                {
                  label: contextBanner.isActive ? "Desativar Banner" : "Ativar Banner",
                  icon: <RefreshCw size={16} className="text-[#64748b]" />,
                  onClick: () => onToggleStatus(contextBanner.id),
                },
                {
                  label: "Excluir Banner",
                  icon: <Trash2 size={16} />,
                  variant: "danger",
                  onClick: () => setDeleteTarget(contextBanner),
                },
              ]
            : []
        }
      />

      <ConfirmActionModal
        isOpen={Boolean(deleteTarget)}
        title="Excluir Banner"
        description={`Tem certeza que deseja excluir permanentemente o banner "${deleteTarget?.title ?? ""}"?`}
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
