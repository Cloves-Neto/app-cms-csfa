import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Calendar, ClipboardCheck, MoreVertical, Pencil, RefreshCw, Trash2, User } from "lucide-react";
import { useAuth } from "@/features/auth";
import {
  TableSkeleton,
  EmptyState,
  Pagination,
  ConfirmActionModal,
  MobileActionSheet,
} from "@/components/common";
import type { Post } from "../types/post.types";
import { PostTableRow } from "./PostTableRow";
import { PostStatusBadge } from "./PostStatusBadge";

interface PostTableProps {
  posts: Post[];
  totalFilteredCount: number;
  isLoading: boolean;
  currentPage: number;
  itemsPerPage: number;
  onPageChange: (page: number) => void;
  onItemsPerPageChange?: (count: number) => void;
  onToggleStatus: (id: string | number) => void;
  onDelete: (id: string | number) => Promise<void> | void;
}

export function PostTable({
  posts,
  totalFilteredCount,
  isLoading,
  currentPage,
  itemsPerPage,
  onPageChange,
  onItemsPerPageChange,
  onToggleStatus,
  onDelete,
}: PostTableProps) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const role = String(user?.role || "").toUpperCase();
  const isCoordinator = role === "COORDENACAO";
  const canEditPost = (post: Post) =>
    role === "ADMIN" ||
    role === "MARKETING" ||
    role === "TI" ||
    (role === "PROFESSOR" && post.authorId === user?.id);
  const canDeletePost = (post: Post) =>
    role === "ADMIN" ||
    role === "TI" ||
    (role === "PROFESSOR" && post.authorId === user?.id);
  const [contextPost, setContextPost] = useState<Post | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Post | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  if (isLoading) {
    return <TableSkeleton rows={5} cols={6} />;
  }

  if (totalFilteredCount === 0) {
    return (
      <EmptyState
        title="Nenhuma postagem encontrada"
        description="Não encontramos nenhuma postagem correspondente aos critérios de busca ou filtro informados."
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
      {/* VISÃO MOBILE / TABLET (< lg): Cards enxutos sem quebra de texto + Modal de Contexto */}
      <div className="lg:hidden flex-1 overflow-y-auto space-y-2.5 pb-3">
        {posts.map((post) => (
          <div
            key={post.id}
            className="p-3.5 rounded-lg bg-slate-50/70 border border-[#e2e8f0] flex items-start justify-between gap-3"
          >
            <div className="min-w-0 flex-1 space-y-1.5">
              <div className="flex items-center gap-2">
                <PostStatusBadge post={post} onToggleStatus={onToggleStatus} />
                <span className="text-xs text-[#64748b] flex items-center gap-1 tabular-nums">
                  <Calendar size={11} />
                  {post.date}
                </span>
              </div>
              <h3 className="text-sm font-bold text-[#0f1e36] line-clamp-2 leading-snug">
                {post.title}
              </h3>
              <p className="text-xs text-[#64748b] flex items-center gap-1 truncate">
                <User size={12} />
                {post.author}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setContextPost(post)}
              className="min-h-[44px] min-w-[44px] -mr-1.5 flex items-center justify-center rounded-lg text-[#64748b] hover:text-[#0f1e36] hover:bg-slate-200/70 transition-colors shrink-0 cursor-pointer"
              aria-label={`Ações para ${post.title}`}
            >
              <MoreVertical size={18} />
            </button>
          </div>
        ))}
      </div>

      {/* VISÃO DESKTOP (>= lg): Tabela padronizada */}
      <div className="hidden lg:block overflow-x-auto overflow-y-auto flex-1 min-h-0 pr-1">
        <table className="w-full text-left border-collapse min-w-[700px]">
          <thead>
            <tr className="border-b border-[#e2e8f0] text-xs font-semibold text-[#64748b] uppercase tracking-wider bg-slate-50/70">
              <th className="py-3.5 px-4 rounded-l-lg">Matéria</th>
              <th className="py-3.5 px-4">Autor / Categoria</th>
              <th className="py-3.5 px-4">Data</th>
              <th className="py-3.5 px-4 text-center">Views</th>
              <th className="py-3.5 px-4 text-center">Status</th>
              <th className="py-3.5 px-4 text-right rounded-r-lg">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
            {posts.map((post) => (
              <PostTableRow
                key={post.id}
                post={post}
                canEdit={canEditPost(post)}
                canDelete={canDeletePost(post)}
                isCoordinator={isCoordinator}
                onToggleStatus={onToggleStatus}
                onDelete={() => setDeleteTarget(post)}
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

      {/* Modal de Contexto Mobile */}
      <MobileActionSheet
        isOpen={Boolean(contextPost)}
        title={contextPost?.title ?? ""}
        subtitle={contextPost ? `${contextPost.author} • ${contextPost.date}` : undefined}
        onClose={() => setContextPost(null)}
        actions={
          contextPost
            ? [
                ...(canEditPost(contextPost)
                  ? [
                      {
                        label: "Editar Postagem",
                        icon: <Pencil size={16} className="text-[#2993ed]" />,
                        onClick: () => navigate(`/dashboard/posts/editar/${contextPost.id}`),
                      },
                    ]
                  : []),
                ...(isCoordinator
                  ? [
                      {
                        label: "Revisar na Fila",
                        icon: <ClipboardCheck size={16} className="text-[#44abff]" />,
                        onClick: () => navigate("/dashboard/revisao"),
                      },
                    ]
                  : []),
                ...(!isCoordinator
                  ? [
                      {
                        label: "Alternar Status",
                        icon: <RefreshCw size={16} className="text-[#64748b]" />,
                        onClick: () => onToggleStatus(contextPost.id),
                      },
                    ]
                  : []),
                ...(canDeletePost(contextPost)
                  ? [
                      {
                        label: "Excluir Postagem",
                        icon: <Trash2 size={16} />,
                        variant: "danger" as const,
                        onClick: () => setDeleteTarget(contextPost),
                      },
                    ]
                  : []),
              ]
            : []
        }
      />

      {/* Confirmação em Duas Etapas + Lock Pessimista */}
      <ConfirmActionModal
        isOpen={Boolean(deleteTarget)}
        title="Excluir Postagem"
        description={`Tem certeza que deseja excluir permanentemente "${deleteTarget?.title ?? ""}"? Esta ação não poderá ser desfeita.`}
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
