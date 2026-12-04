import { AlertCircle, BookOpen, Trash2 } from "lucide-react";
import { Button } from "@/components/common/Button";
import { EmptyState } from "@/components/common/EmptyState";
import { TableSkeleton } from "@/components/common/Skeleton";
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
  onDelete: (id: string) => void;
}

export function SchoolMaterialTable({
  materials,
  isLoading,
  onImportClick,
  onDelete,
}: SchoolMaterialTableProps) {
  return (
    <div className="flex-1 bg-white p-6 rounded-3xl border border-gray-100 shadow-xs flex flex-col min-h-0">
      {isLoading ? (
        <div className="pt-2">
          <TableSkeleton rows={5} />
        </div>
      ) : materials.length === 0 ? (
        <EmptyState
          title="Nenhum material encontrado!"
          description="Você ainda não cadastrou nenhuma lista de materiais."
          action={
            <Button onClick={onImportClick} icon={<AlertCircle size={16} />}>
              Importar Agora
            </Button>
          }
        />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Título</th>
                <th className="py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Segmento</th>
                <th className="py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Série</th>
                <th className="py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Ano</th>
                <th className="py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Arquivo</th>
                <th className="py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {materials.map((mat) => (
                <tr key={mat.id} className="hover:bg-gray-50/50 transition-colors">
                  <td className="py-4 px-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center text-blue-500 shrink-0">
                        <BookOpen size={18} />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-gray-900">{mat.title}</p>
                        <p className="text-xs text-gray-500">
                          Adicionado em{" "}
                          {new Intl.DateTimeFormat("pt-BR", {
                            day: "2-digit",
                            month: "2-digit",
                            year: "numeric",
                          }).format(new Date(mat.createdAt))}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-4 text-sm text-gray-600 font-medium">{SEGMENT_LABELS[mat.segment] || mat.segment.replace(/_/g, " ")}</td>
                  <td className="py-4 px-4 text-sm text-gray-600 font-medium">{mat.grade}</td>
                  <td className="py-4 px-4 text-sm text-gray-600 font-medium">{mat.academicYear}</td>
                  <td className="py-4 px-4 text-sm">
                    <a href={mat.fileUrl} target="_blank" rel="noreferrer" className="text-[#44abff] hover:underline">
                      Ver PDF
                    </a>
                  </td>
                  <td className="py-4 px-4 text-right">
                    <button
                      onClick={() => onDelete(mat.id)}
                      className="w-8 h-8 inline-flex items-center justify-center rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors"
                      title="Excluir"
                    >
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
