import { useState } from "react";
import { KeyRound, MoreVertical, Pencil, ShieldAlert, ShieldCheck, Trash2 } from "lucide-react";
import {
  TableSkeleton,
  EmptyState,
  Pagination,
  ConfirmActionModal,
  MobileActionSheet,
} from "@/components/common";
import type { UserItem, UserStatus } from "../types/user.types";
import { UserTableRow } from "./UserTableRow";

interface UserTableProps {
  users: UserItem[];
  totalFilteredCount: number;
  isLoading: boolean;
  readOnly?: boolean;
  currentPage: number;
  itemsPerPage: number;
  onPageChange: (page: number) => void;
  onItemsPerPageChange?: (count: number) => void;
  onEdit: (user: UserItem) => void;
  onResetPassword: (user: UserItem) => void;
  onToggleStatus: (id: string | number, newStatus: UserStatus) => void;
  onDelete: (id: string | number) => Promise<void> | void;
}

export function UserTable({
  users,
  totalFilteredCount,
  isLoading,
  readOnly = false,
  currentPage,
  itemsPerPage,
  onPageChange,
  onItemsPerPageChange,
  onEdit,
  onResetPassword,
  onToggleStatus,
  onDelete,
}: UserTableProps) {
  const [contextUser, setContextUser] = useState<UserItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<UserItem | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  if (isLoading) {
    return <TableSkeleton rows={5} cols={6} />;
  }

  if (totalFilteredCount === 0) {
    return (
      <EmptyState
        title="Nenhum usuário encontrado"
        description="Não encontramos nenhum usuário correspondente aos critérios de busca ou filtro informados."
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
      {/* VISÃO MOBILE / TABLET (< lg): Cards enxutos + Modal de Contexto */}
      <div className="lg:hidden flex-1 overflow-y-auto space-y-2.5 pb-3">
        {users.map((user) => {
          const isActive = user.status === "active";
          return (
            <div
              key={user.id}
              className="p-3.5 rounded-lg bg-slate-50/70 border border-[#e2e8f0] flex items-start justify-between gap-3"
            >
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex items-center gap-2">
                  <span
                    className={`px-2 py-0.5 rounded-md text-[11px] font-semibold border ${
                      isActive
                        ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                        : "bg-rose-50 text-rose-700 border-rose-200"
                    }`}
                  >
                    {isActive ? "Ativo" : user.status === "blocked" ? "Bloqueado" : "Inativo"}
                  </span>
                  <span className="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-white border border-[#e2e8f0] text-[#0f1e36]">
                    {user.role}
                  </span>
                </div>
                <h3 className="text-sm font-bold text-[#0f1e36] truncate">{user.name}</h3>
                <p className="text-xs text-[#64748b] truncate">{user.email}</p>
              </div>

              {!readOnly && (
                <button
                  type="button"
                  onClick={() => setContextUser(user)}
                  className="min-h-[44px] min-w-[44px] -mr-1.5 flex items-center justify-center rounded-lg text-[#64748b] hover:text-[#0f1e36] hover:bg-slate-200/70 transition-colors shrink-0 cursor-pointer"
                  aria-label={`Ações para ${user.name}`}
                >
                  <MoreVertical size={18} />
                </button>
              )}
            </div>
          );
        })}
      </div>

      {/* VISÃO DESKTOP (>= lg): Tabela padronizada */}
      <div className="hidden lg:block overflow-x-auto overflow-y-auto flex-1 min-h-0 pr-1">
        <table className="w-full text-left border-collapse min-w-190">
          <thead>
            <tr className="border-b border-[#e2e8f0] text-xs font-semibold text-[#64748b] uppercase tracking-wider bg-slate-50/70">
              <th className="py-3.5 px-4 rounded-l-lg">Usuário</th>
              <th className="py-3.5 px-4">Cargo & Permissões</th>
              <th className="py-3.5 px-4">Horário de Acesso</th>
              <th className="py-3.5 px-4">Último Acesso</th>
              <th className={`py-3.5 px-4 text-center ${readOnly ? "rounded-r-lg" : ""}`}>Status</th>
              {!readOnly && <th className="py-3.5 px-4 text-right rounded-r-lg">Ações</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
            {users.map((user) => (
              <UserTableRow
                key={user.id}
                user={user}
                readOnly={readOnly}
                onEdit={onEdit}
                onResetPassword={onResetPassword}
                onToggleStatus={onToggleStatus}
                onDelete={() => setDeleteTarget(user)}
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
        isOpen={Boolean(contextUser)}
        title={contextUser?.name ?? ""}
        subtitle={contextUser ? `${contextUser.email} • ${contextUser.role}` : undefined}
        onClose={() => setContextUser(null)}
        actions={
          contextUser
            ? [
                {
                  label: "Editar Usuário",
                  icon: <Pencil size={16} className="text-[#2993ed]" />,
                  onClick: () => onEdit(contextUser),
                },
                {
                  label: "Redefinir Senha",
                  icon: <KeyRound size={16} className="text-[#64748b]" />,
                  onClick: () => onResetPassword(contextUser),
                },
                {
                  label: contextUser.status === "active" ? "Bloquear Acesso" : "Ativar Acesso",
                  icon:
                    contextUser.status === "active" ? (
                      <ShieldAlert size={16} className="text-amber-600" />
                    ) : (
                      <ShieldCheck size={16} className="text-emerald-600" />
                    ),
                  onClick: () =>
                    onToggleStatus(
                      contextUser.id,
                      contextUser.status === "active" ? "blocked" : "active"
                    ),
                },
                {
                  label: "Excluir Usuário",
                  icon: <Trash2 size={16} />,
                  variant: "danger",
                  onClick: () => setDeleteTarget(contextUser),
                },
              ]
            : []
        }
      />

      <ConfirmActionModal
        isOpen={Boolean(deleteTarget)}
        title="Excluir Usuário"
        description={`Tem certeza que deseja excluir permanentemente "${deleteTarget?.name ?? ""}" (${deleteTarget?.email ?? ""})?`}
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
