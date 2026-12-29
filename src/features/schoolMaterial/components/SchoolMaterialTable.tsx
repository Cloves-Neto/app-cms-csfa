import { useState } from "react";
import { AlertCircle, BookOpen, ExternalLink, MoreVertical, Trash2 } from "lucide-react";
import {
  Button,
  EmptyState,
  TableSkeleton,
  ConfirmActionModal,
  MobileActionSheet,
} from "@/components/common";
import type { ISchoolMaterial } from "../services/schoolMaterial.service";

const SEGMENT_LABELS: Record<string, string> = {
  EDUCACAO_INFANTIL: "Educação Infantil",
  FUNDAMENTAL_1: "Ensino Fundamental I",
  FUNDAMENTAL_2: "Ensino Fundamental II",
  ENSINO_FUNDAMENTAL_I: "Ensino Fundamental I",
  ENSINO_FUNDAMENTAL_II: "Ensino Fundamental II",
  ENSINO_MEDIO: "Ensino Médio",
};

interface SchoolMaterialTableProps {
  materials: ISchoolMaterial[];
  isLoading: boolean;
  onImportClick: () => void;
  onDelete: (id: string) => Promise<void> | void;
}

export function SchoolMaterialTable({
  materials,
  isLoading,
  onImportClick,
  onDelete,
}: SchoolMaterialTableProps) {
  const [contextMaterial, setContextMaterial] = useState<ISchoolMaterial | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ISchoolMaterial | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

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
    <div className="flex-1 bg-white p-4 sm:p-5 rounded-xl border border-[#e2e8f0] shadow-[0_1px_2px_rgba(15,30,54,0.03)] flex flex-col min-h-0 overflow-hidden">
      {isLoading ? (
        <div className="pt-2">
          <TableSkeleton rows={5} />
        </div>
      ) : materials.length === 0 ? (
        <EmptyState
          title="Nenhum material encontrado"
          description="Você ainda não cadastrou nenhuma lista de materiais."
          action={
            <Button size="sm" onClick={onImportClick} icon={<AlertCircle size={15} />}>
              Importar Agora
            </Button>
          }
        />
      ) : (
        <>
          {/* Mobile / Tablet (< lg): Cards enxutos + Modal de Contexto */}
          <div className="lg:hidden flex-1 overflow-y-auto divide-y divide-slate-100">
            {materials.map((mat) => (
              <div key={mat.id} className="py-3 flex items-center justify-between gap-3">
                <div className="min-w-0 flex-1 space-y-1">
                  <h3 className="text-sm font-bold text-[#0f1e36] truncate">{mat.title}</h3>
                  <p className="text-xs text-[#64748b] truncate">
                    {SEGMENT_LABELS[mat.segment] || mat.segment.replace(/_/g, " ")} • {mat.grade} •{" "}
                    <span className="tabular-nums">{mat.academicYear}</span>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setContextMaterial(mat)}
                  className="min-h-[44px] min-w-[44px] -mr-1.5 flex items-center justify-center rounded-lg text-[#64748b] hover:text-[#0f1e36] hover:bg-slate-100 shrink-0 cursor-pointer"
                  aria-label={`Ações para ${mat.title}`}
                >
                  <MoreVertical size={18} />
                </button>
              </div>
            ))}
          </div>

          {/* Desktop (>= lg): Tabela padronizada */}
          <div className="hidden lg:block overflow-x-auto overflow-y-auto flex-1 min-h-0">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#e2e8f0] text-xs font-semibold text-[#64748b] uppercase tracking-wider bg-slate-50/70">
                  <th className="py-3.5 px-4 rounded-l-lg">Título</th>
                  <th className="py-3.5 px-4">Segmento</th>
                  <th className="py-3.5 px-4">Série</th>
                  <th className="py-3.5 px-4">Ano</th>
                  <th className="py-3.5 px-4">Arquivo</th>
                  <th className="py-3.5 px-4 text-right rounded-r-lg">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {materials.map((mat) => (
                  <tr key={mat.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-lg bg-[#44abff]/10 flex items-center justify-center text-[#00629e] shrink-0">
                          <BookOpen size={16} />
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-[#0f1e36] truncate">
                            {mat.title}
                          </p>
                          <p className="text-xs text-[#64748b] tabular-nums">
                            {new Intl.DateTimeFormat("pt-BR", {
                              day: "2-digit",
                              month: "2-digit",
                              year: "numeric",
                            }).format(new Date(mat.createdAt))}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-xs sm:text-sm text-[#475569] font-medium">
                      {SEGMENT_LABELS[mat.segment] || mat.segment.replace(/_/g, " ")}
                    </td>
                    <td className="py-3.5 px-4 text-xs sm:text-sm text-[#475569] font-medium">
                      {mat.grade}
                    </td>
                    <td className="py-3.5 px-4 text-xs sm:text-sm text-[#475569] font-medium tabular-nums">
                      {mat.academicYear}
                    </td>
                    <td className="py-3.5 px-4 text-xs sm:text-sm">
                      <a
                        href={mat.fileUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 font-semibold text-[#2993ed] hover:text-[#0f1e36] transition-colors"
                      >
                        <span>Ver PDF</span>
                        <ExternalLink size={12} />
                      </a>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(mat)}
                        className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg text-[#64748b] hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                        title="Excluir Material"
                        aria-label={`Excluir ${mat.title}`}
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      <MobileActionSheet
        isOpen={Boolean(contextMaterial)}
        title={contextMaterial?.title ?? ""}
        subtitle={
          contextMaterial
            ? `${SEGMENT_LABELS[contextMaterial.segment] || contextMaterial.segment} • ${contextMaterial.grade}`
            : undefined
        }
        onClose={() => setContextMaterial(null)}
        actions={
          contextMaterial
            ? [
                {
                  label: "Abrir PDF",
                  icon: <ExternalLink size={16} className="text-[#2993ed]" />,
                  onClick: () => window.open(contextMaterial.fileUrl, "_blank", "noopener,noreferrer"),
                },
                {
                  label: "Excluir Material",
                  icon: <Trash2 size={16} />,
                  variant: "danger",
                  onClick: () => setDeleteTarget(contextMaterial),
                },
              ]
            : []
        }
      />

      <ConfirmActionModal
        isOpen={Boolean(deleteTarget)}
        title="Excluir Material"
        description={`Tem certeza que deseja excluir permanentemente "${deleteTarget?.title ?? ""}"?`}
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
