import { useState, useEffect, type FormEvent } from "react";
import WrapPages from "@/layouts/WrapPages";
import {
  schoolMaterialService,
  SchoolMaterialHeader,
  SchoolMaterialImportModal,
  type ISchoolMaterial,
} from "@/features/schoolMaterial";
import { Trash2, BookOpen, AlertCircle, Search, X, Check, UploadCloud } from "lucide-react";
import { Button } from "@/components/common/Button";
import { TableSkeleton } from "@/components/common/Skeleton";
import { EmptyState } from "@/components/common/EmptyState";

export function Materiais() {
  const [materials, setMaterials] = useState<ISchoolMaterial[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  // Form states for individual material registration
  const [title, setTitle] = useState("");
  const [academicYear, setAcademicYear] = useState<number>(new Date().getFullYear());
  const [segment, setSegment] = useState("ENSINO_FUNDAMENTAL_I");
  const [grade, setGrade] = useState("");
  const [fileUrl, setFileUrl] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    fetchMaterials();
  }, []);

  const fetchMaterials = async () => {
    try {
      setIsLoading(true);
      const data = await schoolMaterialService.getAll();
      setMaterials(data);
    } catch (error: any) {
      alert(error.response?.data?.message || "Erro ao carregar materiais");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Deseja realmente excluir esta lista de materiais?")) return;
    
    try {
      await schoolMaterialService.delete(id);
      alert("Lista removida com sucesso");
      fetchMaterials();
    } catch (error) {
      alert("Erro ao remover lista");
    }
  };

  const handleImportSuccess = () => {
    fetchMaterials();
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setIsUploading(true);
      const url = await schoolMaterialService.uploadFile(file);
      if (url) {
        setFileUrl(url);
      }
    } catch {
      alert("Erro ao fazer upload do arquivo de material.");
    } finally {
      setIsUploading(false);
    }
  };

  const handleCreateSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !grade.trim() || !fileUrl.trim()) {
      alert("Por favor, preencha todos os campos e envie ou informe o link do arquivo PDF.");
      return;
    }
    try {
      setIsSaving(true);
      await schoolMaterialService.create({
        title,
        academicYear: Number(academicYear),
        segment,
        grade,
        fileUrl,
      });
      setIsCreateModalOpen(false);
      setTitle("");
      setGrade("");
      setFileUrl("");
      fetchMaterials();
    } catch {
      alert("Erro ao cadastrar lista de materiais.");
    } finally {
      setIsSaving(false);
    }
  };

  const filteredMaterials = materials.filter((mat) => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return true;
    return (
      mat.title.toLowerCase().includes(q) ||
      mat.grade.toLowerCase().includes(q) ||
      mat.segment.replace(/_/g, " ").toLowerCase().includes(q)
    );
  });

  return (
    <>
      <WrapPages
        header={
          <SchoolMaterialHeader
            onImportCsvClick={() => setIsImportModalOpen(true)}
            onNewMaterialClick={() => setIsCreateModalOpen(true)}
          />
        }
        content={
          <div className="space-y-4 w-full h-full flex flex-col min-h-0">
            <div className="bg-white rounded-3xl border border-gray-100 p-4 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-1.5 overflow-x-auto pb-2 md:pb-0">
                <button className="px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all flex items-center gap-1.5 bg-[#0f1e36] text-white shadow-xs">
                  Todos os Materiais
                  <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-[#44abff] text-[#0f1e36]">
                    {filteredMaterials.length}
                  </span>
                </button>
              </div>
              
              <div className="relative w-full md:w-72">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Buscar material..."
                  className="w-full pl-8 pr-3 py-2 text-xs rounded-xl bg-gray-50 border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#44abff]/30 text-[#0f1e36]"
                />
              </div>
            </div>

            <div className="flex-1 bg-white p-6 rounded-3xl border border-gray-100 shadow-xs flex flex-col min-h-0">
              {isLoading ? (
                <div className="pt-2">
                  <TableSkeleton rows={5} />
                </div>
              ) : filteredMaterials.length === 0 ? (
                <EmptyState
                  title="Nenhum material encontrado!"
                  description="Você ainda não cadastrou nenhuma lista de materiais."
                  action={
                    <Button onClick={() => setIsImportModalOpen(true)} icon={<AlertCircle size={16} />}>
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
                    {filteredMaterials.map((mat) => (
                      <tr key={mat.id} className="hover:bg-gray-50/50 transition-colors">
                        <td className="py-4 px-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center text-blue-500 shrink-0">
                              <BookOpen size={18} />
                            </div>
                            <div>
                              <p className="text-sm font-bold text-gray-900">{mat.title}</p>
                              <p className="text-xs text-gray-500">Adicionado em {new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' }).format(new Date(mat.createdAt))}</p>
                            </div>
                          </div>
                        </td>
                        <td className="py-4 px-4 text-sm text-gray-600 font-medium">
                          {mat.segment.replace(/_/g, " ")}
                        </td>
                        <td className="py-4 px-4 text-sm text-gray-600 font-medium">
                          {mat.grade}
                        </td>
                        <td className="py-4 px-4 text-sm text-gray-600 font-medium">
                          {mat.academicYear}
                        </td>
                        <td className="py-4 px-4 text-sm">
                          <a 
                            href={mat.fileUrl} 
                            target="_blank" 
                            rel="noreferrer"
                            className="text-[#44abff] hover:underline"
                          >
                            Ver PDF
                          </a>
                        </td>
                        <td className="py-4 px-4 text-right">
                          <button
                            onClick={() => handleDelete(mat.id)}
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
        </div>
      }
      />

      <SchoolMaterialImportModal
        isOpen={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
        onImportSuccess={handleImportSuccess}
      />

      {isCreateModalOpen && (
        <div className="fixed inset-0 bg-[#0f1e36]/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full border border-gray-100 shadow-2xl overflow-hidden flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-200 text-left">
            <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
              <div>
                <h2 className="text-base font-black text-[#0f1e36]">Nova Lista de Material</h2>
                <p className="text-xs text-gray-500">Cadastre individualmente uma lista de material escolar.</p>
              </div>
              <button
                onClick={() => setIsCreateModalOpen(false)}
                className="p-2 rounded-full text-gray-400 hover:text-gray-600 hover:bg-gray-100"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="p-6 overflow-y-auto space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                  Título da Lista
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full bg-gray-50 px-4 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#44abff]/40 text-sm text-[#0f1e36]"
                  placeholder="Ex: Lista de Materiais 2027 - 1º Ano"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                    Ano Letivo
                  </label>
                  <input
                    type="number"
                    required
                    value={academicYear}
                    onChange={(e) => setAcademicYear(Number(e.target.value))}
                    className="w-full bg-gray-50 px-4 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#44abff]/40 text-sm text-[#0f1e36]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                    Segmento
                  </label>
                  <select
                    value={segment}
                    onChange={(e) => setSegment(e.target.value)}
                    className="w-full bg-gray-50 px-4 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#44abff]/40 text-xs text-[#0f1e36] font-semibold"
                  >
                    <option value="EDUCACAO_INFANTIL">Educação Infantil</option>
                    <option value="ENSINO_FUNDAMENTAL_I">Ensino Fundamental I</option>
                    <option value="ENSINO_FUNDAMENTAL_II">Ensino Fundamental II</option>
                    <option value="ENSINO_MEDIO">Ensino Médio</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                  Série / Turma
                </label>
                <input
                  type="text"
                  required
                  value={grade}
                  onChange={(e) => setGrade(e.target.value)}
                  className="w-full bg-gray-50 px-4 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#44abff]/40 text-sm text-[#0f1e36]"
                  placeholder="Ex: 1º Ano Fundamental"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
                    Arquivo PDF / URL
                  </label>
                  <label className="inline-flex items-center gap-1.5 text-xs font-bold text-[#44abff] hover:text-[#0f1e36] cursor-pointer transition-colors">
                    <UploadCloud size={14} />
                    <span>{isUploading ? "Enviando..." : "Upload de Arquivo"}</span>
                    <input
                      type="file"
                      accept=".pdf,.doc,.docx,application/pdf"
                      onChange={handleFileUpload}
                      disabled={isUploading}
                      className="hidden"
                    />
                  </label>
                </div>
                <input
                  type="url"
                  required
                  value={fileUrl}
                  onChange={(e) => setFileUrl(e.target.value)}
                  className="w-full bg-gray-50 px-4 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#44abff]/40 text-sm text-[#0f1e36]"
                  placeholder="https://... (ou faça upload acima)"
                />
              </div>

              <div className="pt-4 border-t border-gray-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-gray-600 hover:bg-gray-100"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isSaving || isUploading}
                  className="px-5 py-2.5 rounded-xl bg-[#0f1e36] text-white text-xs font-bold hover:bg-[#0f1e36]/90 flex items-center gap-1.5 shadow-md shadow-[#0f1e36]/15 disabled:opacity-60"
                >
                  <Check size={14} />
                  {isSaving ? "Salvando..." : "Cadastrar Lista"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

export default Materiais;
