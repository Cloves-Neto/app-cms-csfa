import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import {
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Eye,
  Inbox,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Send,
  SlidersHorizontal,
  Trash2,
} from "lucide-react";
import WrapPages from "@/layouts/WrapPages";
import { Button } from "@/components/common/Button";
import { useAuth } from "@/features/auth";
import { examService } from "@/features/exams/services/exam.service";
import type {
  AcademicGrade,
  Exam,
  ExamType,
  Question,
  SchoolHeaderConfig,
} from "@/features/exams/types/exam.types";

const STATUS_BADGE: Record<string, { label: string; cls: string }> = {
  DRAFT: { label: "Rascunho", cls: "bg-gray-100 text-gray-700 border border-gray-200" },
  PENDING_REVIEW: { label: "Em Revisão", cls: "bg-amber-50 text-amber-700 border border-amber-200" },
  RETURNED: { label: "Devolvida", cls: "bg-red-50 text-red-700 border border-red-200" },
  APPROVED: { label: "Aprovada", cls: "bg-[#44abff]/10 text-[#00629e] border border-[#44abff]/30" },
  PUBLISHED: { label: "Publicada", cls: "bg-emerald-50 text-emerald-700 border border-emerald-200" },
};

export default function ExamsPage() {
  const { user } = useAuth();
  const role = String(user?.role || "").toUpperCase();
  const isAdmin = role === "ADMIN" || role === "TI";
  const isReviewer = isAdmin || role === "COORDENACAO";

  const [tab, setTab] = useState<"mine" | "shared" | "review" | "header">("mine");
  const [searchQuery, setSearchQuery] = useState("");
  const [exams, setExams] = useState<Exam[]>([]);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [tree, setTree] = useState<AcademicGrade[]>([]);
  const [headerConfig, setHeaderConfig] = useState<SchoolHeaderConfig>({
    schoolName: "Colégio São Francisco de Assis",
    logoUrl: "",
    subtitlePhrase: "",
    showPhrase: false,
  });

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [examStep, setExamStep] = useState<1 | 2 | 3>(1);
  const [editingExamId, setEditingExamId] = useState<string | null>(null);
  const [selectedExam, setSelectedExam] = useState<Exam | null>(null);
  const [showAnswersInPanel, setShowAnswersInPanel] = useState(false);

  const [title, setTitle] = useState("");
  const [type, setType] = useState<ExamType>("PROVA");
  const [gradeId, setGradeId] = useState("");
  const [classGroup, setClassGroup] = useState("");
  const [subjectId, setSubjectId] = useState("");
  const [hasHeader, setHasHeader] = useState(true);
  const [showPageNumbers, setShowPageNumbers] = useState(true);
  const [selectedQuestionIds, setSelectedQuestionIds] = useState<string[]>([]);

  const [qSearch, setQSearch] = useState("");
  const [showQFilters, setShowQFilters] = useState(false);
  const [qFilterGradeId, setQFilterGradeId] = useState("");
  const [qFilterTopicId, setQFilterTopicId] = useState("");
  const [qFilterSubTopicId, setQFilterSubTopicId] = useState("");

  const loadAll = async () => {
    const scope = tab === "shared" ? "shared" : tab === "review" ? "review" : "mine";
    const [examList, qList, curriculum, header] = await Promise.all([
      examService.listExams(scope),
      examService.listQuestions(),
      examService.getCurriculumTree(),
      examService.getSchoolHeader(),
    ]);
    setExams(examList);
    setQuestions(qList);
    setTree(curriculum);
    setHeaderConfig(header);
  };

  useEffect(() => {
    void loadAll();
  }, [tab]);

  const stats = useMemo(
    () => ({
      total: exams.length,
      published: exams.filter((e) => e.status === "PUBLISHED").length,
      pending: exams.filter((e) => e.status !== "PUBLISHED").length,
    }),
    [exams]
  );

  const filteredExams = useMemo(() => {
    if (!searchQuery.trim()) return exams;
    const term = searchQuery.toLowerCase();
    return exams.filter(
      (ex) =>
        ex.title.toLowerCase().includes(term) ||
        ex.grade?.name.toLowerCase().includes(term) ||
        ex.subject?.name.toLowerCase().includes(term)
    );
  }, [exams, searchQuery]);

  const subjects = tree.find((g) => g.id === gradeId)?.subjects ?? [];

  const filterTopics = useMemo(() => {
    const gradesToScan = qFilterGradeId ? tree.filter((g) => g.id === qFilterGradeId) : tree;
    return gradesToScan.flatMap((g) => g.subjects.flatMap((s) => s.topics));
  }, [tree, qFilterGradeId]);

  const filterSubTopics = useMemo(() => {
    const topicsToScan = qFilterTopicId
      ? filterTopics.filter((t) => t.id === qFilterTopicId)
      : filterTopics;
    return topicsToScan.flatMap((t) => t.subTopics);
  }, [filterTopics, qFilterTopicId]);

  const filteredModalQuestions = useMemo(() => {
    return questions.filter((q) => {
      if (qFilterGradeId && q.gradeId !== qFilterGradeId) return false;
      if (qFilterTopicId && q.topicId !== qFilterTopicId) return false;
      if (qFilterSubTopicId && q.subTopicId !== qFilterSubTopicId) return false;
      if (!qSearch.trim()) return true;
      const term = qSearch.toLowerCase();
      return (
        q.title.toLowerCase().includes(term) ||
        q.statement.toLowerCase().includes(term) ||
        q.topic?.title.toLowerCase().includes(term)
      );
    });
  }, [questions, qFilterGradeId, qFilterTopicId, qFilterSubTopicId, qSearch]);

  const openCreateModal = () => {
    setEditingExamId(null);
    setExamStep(1);
    setTitle("");
    setType("PROVA");
    setGradeId("");
    setClassGroup("");
    setSubjectId("");
    setHasHeader(true);
    setShowPageNumbers(true);
    setSelectedQuestionIds([]);
    setIsModalOpen(true);
  };

  const openEditModal = async (id: string) => {
    const full = await examService.getExamById(id);
    setEditingExamId(full.id);
    setExamStep(1);
    setTitle(full.title);
    setType(full.type);
    setGradeId(full.gradeId);
    setClassGroup(full.classGroup || "");
    setSubjectId(full.subjectId);
    setHasHeader(full.hasHeader);
    setShowPageNumbers(full.showPageNumbers);
    setSelectedQuestionIds(full.questions?.map((q) => q.questionId) ?? []);
    setIsModalOpen(true);
  };

  const handleSaveExam = async (e: React.FormEvent) => {
    e.preventDefault();
    if (examStep < 3) {
      setExamStep((s) => (s + 1) as 1 | 2 | 3);
      return;
    }
    if (selectedQuestionIds.length < 2 || selectedQuestionIds.length > 99) {
      alert("Selecione entre 2 e 99 questões para montar a prova.");
      return;
    }

    const payload = {
      title,
      type,
      gradeId,
      classGroup: classGroup || null,
      subjectId,
      hasHeader,
      showPageNumbers,
      questionItems: selectedQuestionIds.map((qId, idx) => ({
        questionId: qId,
        order: idx + 1,
      })),
    };

    if (editingExamId) {
      await examService.updateExam(editingExamId, payload);
    } else {
      await examService.createExam(payload);
    }

    setIsModalOpen(false);
    await loadAll();
  };

  const handleDeleteExam = async (id: string) => {
    if (!confirm("Deseja realmente excluir esta prova?")) return;
    await examService.deleteExam(id);
    await loadAll();
  };

  const handleOpenPreview = async (id: string) => {
    const full = await examService.getExamById(id);
    setSelectedExam(full);
  };

  const handleSaveHeader = async (e: React.FormEvent) => {
    e.preventDefault();
    await examService.updateSchoolHeader(headerConfig);
    alert("Cabeçalho institucional atualizado!");
  };

  return (
    <WrapPages
      header={
        <nav className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 w-full h-full print:hidden">
          <div className="w-full sm:w-auto">
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#0f1e36] flex items-center gap-2">
              <ClipboardCheck size={22} className="text-[#44abff]" />
              <span>Provas & Atividades</span>
            </h1>
            <p className="text-xs text-gray-500 font-normal mt-0.5">
              Gerencie suas provas, envie para revisão da coordenação e imprima em formato A4.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 justify-start shrink-0 w-full sm:w-auto">
            <Button
              onClick={openCreateModal}
              icon={<Plus size={15} className="text-[#44abff]" />}
              size="md"
            >
              Criar Nova Prova
            </Button>
          </div>
        </nav>
      }
      actions={
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 w-full print:hidden">
          <div className="bg-white p-4 sm:p-5 rounded-lg border border-[#e2e8f0] shadow-xs flex items-center justify-between">
            <div>
              <span className="text-xs font-semibold text-[#64748b] block">Total de Provas</span>
              <span className="text-2xl font-black text-[#0f1e36] tabular-nums">{stats.total}</span>
            </div>
            <div className="w-10 h-10 rounded-lg bg-[#44abff]/10 text-[#00629e] flex items-center justify-center border border-[#44abff]/30">
              <ClipboardCheck size={18} />
            </div>
          </div>

          <div className="bg-white p-4 sm:p-5 rounded-lg border border-[#e2e8f0] shadow-xs flex items-center justify-between">
            <div>
              <span className="text-xs font-semibold text-[#64748b] block">Publicadas</span>
              <span className="text-2xl font-black text-emerald-700 tabular-nums">{stats.published}</span>
            </div>
            <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center border border-emerald-200">
              <CheckCircle2 size={18} />
            </div>
          </div>

          <div className="bg-white p-4 sm:p-5 rounded-lg border border-[#e2e8f0] shadow-xs flex items-center justify-between">
            <div>
              <span className="text-xs font-semibold text-[#64748b] block">Em Revisão / Rascunho</span>
              <span className="text-2xl font-black text-amber-700 tabular-nums">{stats.pending}</span>
            </div>
            <div className="w-10 h-10 rounded-lg bg-amber-50 text-amber-700 flex items-center justify-center border border-amber-200">
              <Clock size={18} />
            </div>
          </div>
        </div>
      }
      content={
        <div className="space-y-4 w-full h-full flex flex-col min-h-0">
          <div className="bg-white rounded-xl border border-[#e2e8f0] p-4 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3 shrink-0 print:hidden">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-2 md:pb-0">
              {[
                { id: "mine", label: "Minhas Provas" },
                { id: "shared", label: "Acervo Publicado" },
                ...(isReviewer ? [{ id: "review", label: "Fila de Revisão" }] : []),
                ...(isAdmin ? [{ id: "header", label: "Cabeçalho do Colégio" }] : []),
              ].map((item) => (
                <button
                  key={item.id}
                  onClick={() => setTab(item.id as any)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                    tab === item.id
                      ? "bg-[#0f1e36] text-white shadow-xs"
                      : "bg-gray-50 text-gray-600 hover:bg-gray-100"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            {tab !== "header" && (
              <div className="relative w-full md:w-72">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#64748b]" />
                <input
                  type="text"
                  placeholder="Buscar por título, série ou matéria..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-8 pr-3 py-2 text-xs rounded-xl bg-gray-50 border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#44abff]/30 text-[#0f1e36]"
                />
              </div>
            )}
          </div>

          {tab === "header" && isAdmin ? (
            <form
              onSubmit={handleSaveHeader}
              className="bg-white rounded-xl border border-[#e2e8f0] shadow-xs p-5 space-y-3 max-w-xl"
            >
              <h2 className="font-bold text-[#0f1e36]">Configurar Cabeçalho do Colégio</h2>
              <input
                className="w-full border rounded-lg px-3 py-2 text-sm"
                placeholder="Nome do Colégio"
                value={headerConfig.schoolName}
                onChange={(e) => setHeaderConfig({ ...headerConfig, schoolName: e.target.value })}
                required
              />
              <input
                className="w-full border rounded-lg px-3 py-2 text-sm"
                placeholder="URL da Logo"
                value={headerConfig.logoUrl || ""}
                onChange={(e) => setHeaderConfig({ ...headerConfig, logoUrl: e.target.value })}
              />
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={headerConfig.showPhrase}
                  onChange={(e) => setHeaderConfig({ ...headerConfig, showPhrase: e.target.checked })}
                />
                Exibir frase abaixo do cabeçalho
              </label>
              {headerConfig.showPhrase && (
                <input
                  className="w-full border rounded-lg px-3 py-2 text-sm"
                  placeholder="Frase institucional"
                  value={headerConfig.subtitlePhrase || ""}
                  onChange={(e) => setHeaderConfig({ ...headerConfig, subtitlePhrase: e.target.value })}
                />
              )}
              <Button type="submit" size="md">
                Salvar Cabeçalho
              </Button>
            </form>
          ) : (
            <div className="flex-1 bg-white rounded-xl border border-[#e2e8f0] shadow-xs flex flex-col justify-between overflow-hidden p-2 sm:p-4 min-h-0 print:hidden">
              {filteredExams.length === 0 ? (
                <div className="flex-1 flex flex-col items-center justify-center text-center py-12 px-4">
                  <div className="w-12 h-12 rounded-xl bg-gray-100 text-gray-500 flex items-center justify-center mb-3">
                    <Inbox size={22} />
                  </div>
                  <p className="text-sm font-bold text-[#0f1e36]">Nenhuma prova encontrada</p>
                  <p className="text-xs text-gray-500 mt-1 max-w-sm">
                    Não encontramos nenhuma prova correspondente aos critérios de busca ou filtro informados.
                  </p>
                </div>
              ) : (
                <div className="flex-1 overflow-auto">
                  <table className="w-full text-left border-collapse">
                    <thead className="sticky top-0 bg-gray-50/90 backdrop-blur-xs border-b border-[#e2e8f0] text-[11px] font-bold text-[#64748b] uppercase tracking-wider">
                      <tr>
                        <th className="py-3.5 px-4 sm:px-5">Título</th>
                        <th className="py-3.5 px-4 sm:px-5">Série / Turma / Matéria</th>
                        <th className="py-3.5 px-4 sm:px-5 text-center">Questões</th>
                        <th className="py-3.5 px-4 sm:px-5 text-center">Status</th>
                        <th className="py-3.5 px-4 sm:px-5 text-right">Ações</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#e2e8f0]">
                      {filteredExams.map((ex) => {
                        const st = STATUS_BADGE[ex.status] ?? {
                          label: ex.status,
                          cls: "bg-gray-100 text-gray-700 border border-gray-200",
                        };
                        return (
                          <tr key={ex.id} className="hover:bg-gray-50/80 transition-colors group">
                            <td className="py-3.5 sm:py-4 px-4 sm:px-5 font-bold text-[#0f1e36]">
                              <p className="text-xs sm:text-sm group-hover:text-[#44abff] transition-colors">
                                {ex.title}
                              </p>
                              {ex.reviewNotes && (
                                <p className="text-xs text-amber-700 font-normal mt-0.5">
                                  Obs: {ex.reviewNotes}
                                </p>
                              )}
                            </td>
                            <td className="py-3.5 sm:py-4 px-4 sm:px-5">
                              <div className="space-y-1">
                                <span className="text-xs font-semibold text-gray-700 block">
                                  {ex.grade?.name} {ex.classGroup ? `• Turma ${ex.classGroup}` : ""}
                                </span>
                                <span className="px-2 py-0.5 rounded-md bg-gray-100 border border-gray-200 text-[11px] font-semibold text-[#0f1e36] inline-block">
                                  {ex.subject?.name}
                                </span>
                              </div>
                            </td>
                            <td className="py-3.5 sm:py-4 px-4 sm:px-5 text-center text-xs font-bold text-[#0f1e36] tabular-nums">
                              {ex._count?.questions ?? 0}
                            </td>
                            <td className="py-3.5 sm:py-4 px-4 sm:px-5 text-center whitespace-nowrap">
                              <span
                                className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold ${st.cls}`}
                              >
                                {st.label}
                              </span>
                            </td>
                            <td className="py-3.5 sm:py-4 px-4 sm:px-5 text-right whitespace-nowrap">
                              <div className="flex items-center justify-end gap-1">
                                <button
                                  type="button"
                                  onClick={() => handleOpenPreview(ex.id)}
                                  className="p-2 rounded-xl text-gray-500 hover:text-[#0f1e36] hover:bg-gray-100 transition-colors cursor-pointer"
                                  title="Visualizar / Imprimir A4"
                                >
                                  <Eye size={16} />
                                </button>
                                {(ex.status === "DRAFT" || ex.status === "RETURNED") && ex.authorId === user?.id && (
                                  <>
                                    <button
                                      type="button"
                                      onClick={() => openEditModal(ex.id)}
                                      className="p-2 rounded-xl text-gray-500 hover:text-[#0f1e36] hover:bg-gray-100 transition-colors cursor-pointer"
                                      title="Editar Prova"
                                    >
                                      <Pencil size={16} />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={async () => {
                                        await examService.submitExamReview(ex.id);
                                        await loadAll();
                                      }}
                                      className="p-2 rounded-xl text-[#00629e] hover:bg-[#44abff]/15 transition-colors cursor-pointer"
                                      title="Enviar para Revisão"
                                    >
                                      <Send size={16} />
                                    </button>
                                  </>
                                )}
                                {ex.status === "PENDING_REVIEW" && isReviewer && (
                                  <>
                                    <button
                                      type="button"
                                      onClick={async () => {
                                        await examService.approveExam(ex.id);
                                        await loadAll();
                                      }}
                                      className="p-2 rounded-xl text-emerald-600 hover:bg-emerald-50 transition-colors cursor-pointer"
                                      title="Aprovar Prova"
                                    >
                                      <CheckCircle2 size={16} />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={async () => {
                                        const notes = prompt("Motivo da devolução:");
                                        if (notes) {
                                          await examService.returnExam(ex.id, notes);
                                          await loadAll();
                                        }
                                      }}
                                      className="p-2 rounded-xl text-amber-600 hover:bg-amber-50 transition-colors cursor-pointer"
                                      title="Devolver com Observações"
                                    >
                                      <RotateCcw size={16} />
                                    </button>
                                  </>
                                )}
                                {ex.status === "APPROVED" && ex.authorId === user?.id && (
                                  <button
                                    type="button"
                                    onClick={async () => {
                                      await examService.publishExam(ex.id);
                                      await loadAll();
                                    }}
                                    className="p-2 rounded-xl text-emerald-600 hover:bg-emerald-50 transition-colors cursor-pointer"
                                    title="Postar / Compartilhar Prova"
                                  >
                                    <Send size={16} />
                                  </button>
                                )}
                                {(ex.authorId === user?.id || isAdmin) && (
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteExam(ex.id)}
                                    className="p-2 rounded-xl text-gray-500 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                                    title="Excluir Prova"
                                  >
                                    <Trash2 size={16} />
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {isModalOpen && (
            <div className="fixed inset-0 z-50 bg-[#0f1e36]/50 backdrop-blur-[1px] flex items-center justify-center p-4 print:hidden">
              <form
                onSubmit={handleSaveExam}
                className="bg-white rounded-2xl border border-[#e2e8f0] shadow-xl max-w-2xl w-full max-h-[90vh] flex flex-col overflow-hidden"
              >
                <div className="px-6 py-4 border-b border-[#e2e8f0] flex items-center justify-between">
                  <div>
                    <h2 className="text-lg font-bold text-[#0f1e36]">
                      {editingExamId ? "Editar Prova" : "Criar Nova Prova"}
                    </h2>
                    <p className="text-xs text-gray-500">Etapa {examStep} de 3</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-2.5 py-1.5 rounded-lg text-xs font-semibold text-gray-500 hover:bg-gray-100"
                  >
                    Fechar
                  </button>
                </div>

                <div className="px-6 pt-4 flex items-center gap-2">
                  {[
                    { num: 1, label: "1. Dados da Prova" },
                    { num: 2, label: "2. Folha & Cabeçalho" },
                    { num: 3, label: "3. Questões (2–99)" },
                  ].map((s) => (
                    <button
                      key={s.num}
                      type="button"
                      onClick={() => setExamStep(s.num as 1 | 2 | 3)}
                      className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-all ${
                        examStep === s.num
                          ? "bg-[#0f1e36] text-white"
                          : "bg-gray-50 text-gray-500 hover:bg-gray-100"
                      }`}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>

                <div className="p-6 overflow-y-auto space-y-4 flex-1">
                  {examStep === 1 && (
                    <div className="space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-semibold text-[#0f1e36] mb-1">
                            Nome da Prova
                          </label>
                          <input
                            className="w-full border border-[#e2e8f0] rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#44abff]/30"
                            placeholder="Ex: Avaliação Bimestral de Matemática"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            required
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-[#0f1e36] mb-1">Tipo</label>
                          <select
                            className="w-full border border-[#e2e8f0] rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#44abff]/30"
                            value={type}
                            onChange={(e) => setType(e.target.value as ExamType)}
                          >
                            <option value="PROVA">Prova</option>
                            <option value="ATIVIDADE">Atividade</option>
                            <option value="TESTE">Teste</option>
                            <option value="SIMULADO">Simulado</option>
                          </select>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div>
                          <label className="block text-xs font-semibold text-[#0f1e36] mb-1">
                            Série / Ano *
                          </label>
                          <select
                            className="w-full border border-[#e2e8f0] rounded-xl px-3 py-2 text-sm"
                            value={gradeId}
                            onChange={(e) => {
                              setGradeId(e.target.value);
                              setSubjectId("");
                            }}
                            required
                          >
                            <option value="">Selecione...</option>
                            {tree.map((g) => (
                              <option key={g.id} value={g.id}>{g.name}</option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-[#0f1e36] mb-1">
                            Matéria *
                          </label>
                          <select
                            className="w-full border border-[#e2e8f0] rounded-xl px-3 py-2 text-sm"
                            value={subjectId}
                            onChange={(e) => setSubjectId(e.target.value)}
                            required
                          >
                            <option value="">Selecione...</option>
                            {subjects.map((s) => (
                              <option key={s.id} value={s.id}>{s.name}</option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-[#0f1e36] mb-1">
                            Turma (opcional)
                          </label>
                          <input
                            className="w-full border border-[#e2e8f0] rounded-xl px-3 py-2 text-sm"
                            placeholder="A, B, C..."
                            value={classGroup}
                            onChange={(e) => setClassGroup(e.target.value)}
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {examStep === 2 && (
                    <div className="space-y-4">
                      <div className="p-4 rounded-xl border border-[#e2e8f0] bg-gray-50 space-y-3">
                        <p className="text-xs font-bold text-[#0f1e36]">Configurações da Folha A4</p>
                        <label className="flex items-center gap-2.5 text-sm text-gray-700">
                          <input
                            type="checkbox"
                            checked={hasHeader}
                            onChange={(e) => setHasHeader(e.target.checked)}
                          />
                          Incluir cabeçalho institucional do colégio
                        </label>
                        <label className="flex items-center gap-2.5 text-sm text-gray-700">
                          <input
                            type="checkbox"
                            checked={showPageNumbers}
                            onChange={(e) => setShowPageNumbers(e.target.checked)}
                          />
                          Exibir numeração automática de páginas
                        </label>
                      </div>
                    </div>
                  )}

                  {examStep === 3 && (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <p className="text-xs font-semibold text-[#0f1e36]">
                          Selecione as questões da prova (mín. 2, máx. 99)
                        </p>
                        <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-[#44abff]/15 text-[#00629e]">
                          {selectedQuestionIds.length} selecionada(s)
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <div className="relative flex-1">
                          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#64748b]" />
                          <input
                            type="text"
                            placeholder="Buscar questão por título, enunciado ou conteúdo..."
                            value={qSearch}
                            onChange={(e) => setQSearch(e.target.value)}
                            className="w-full pl-8 pr-3 py-2 text-xs rounded-xl bg-gray-50 border border-[#e2e8f0] focus:outline-none focus:ring-2 focus:ring-[#44abff]/30 text-[#0f1e36]"
                          />
                        </div>
                        <button
                          type="button"
                          onClick={() => setShowQFilters((prev) => !prev)}
                          className={`p-2 rounded-xl border transition-colors cursor-pointer ${
                            showQFilters || qFilterGradeId || qFilterTopicId || qFilterSubTopicId
                              ? "bg-[#0f1e36] text-white border-[#0f1e36]"
                              : "bg-white text-gray-600 border-[#e2e8f0] hover:bg-gray-50"
                          }`}
                          title="Filtrar por Ano, Conteúdo e Subconteúdo"
                        >
                          <SlidersHorizontal size={16} />
                        </button>
                      </div>

                      {showQFilters && (
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 p-3 rounded-xl bg-gray-50 border border-[#e2e8f0]">
                          <select
                            className="border border-[#e2e8f0] bg-white rounded-lg px-2.5 py-1.5 text-xs"
                            value={qFilterGradeId}
                            onChange={(e) => {
                              setQFilterGradeId(e.target.value);
                              setQFilterTopicId("");
                              setQFilterSubTopicId("");
                            }}
                          >
                            <option value="">Todos os Anos/Séries</option>
                            {tree.map((g) => (
                              <option key={g.id} value={g.id}>{g.name}</option>
                            ))}
                          </select>
                          <select
                            className="border border-[#e2e8f0] bg-white rounded-lg px-2.5 py-1.5 text-xs"
                            value={qFilterTopicId}
                            onChange={(e) => {
                              setQFilterTopicId(e.target.value);
                              setQFilterSubTopicId("");
                            }}
                          >
                            <option value="">Todos os Conteúdos</option>
                            {filterTopics.map((t) => (
                              <option key={t.id} value={t.id}>{t.title}</option>
                            ))}
                          </select>
                          <select
                            className="border border-[#e2e8f0] bg-white rounded-lg px-2.5 py-1.5 text-xs"
                            value={qFilterSubTopicId}
                            onChange={(e) => setQFilterSubTopicId(e.target.value)}
                          >
                            <option value="">Todos os Subconteúdos</option>
                            {filterSubTopics.map((st) => (
                              <option key={st.id} value={st.id}>{st.title}</option>
                            ))}
                          </select>
                        </div>
                      )}

                      <div className="max-h-56 overflow-y-auto border border-[#e2e8f0] rounded-xl p-2 space-y-1">
                        {filteredModalQuestions.length === 0 ? (
                          <p className="text-xs text-gray-500 p-3 text-center">
                            Nenhuma questão encontrada com os filtros atuais.
                          </p>
                        ) : (
                          filteredModalQuestions.map((q) => {
                            const checked = selectedQuestionIds.includes(q.id);
                            return (
                              <label
                                key={q.id}
                                className={`flex items-center justify-between gap-2 text-sm py-2 px-3 rounded-lg cursor-pointer ${
                                  checked ? "bg-[#0f1e36]/5 border border-[#0f1e36]/20" : "hover:bg-gray-50"
                                }`}
                              >
                                <div className="flex items-center gap-2.5 min-w-0">
                                  <input
                                    type="checkbox"
                                    checked={checked}
                                    onChange={() =>
                                      setSelectedQuestionIds((prev) =>
                                        checked ? prev.filter((id) => id !== q.id) : [...prev, q.id]
                                      )
                                    }
                                  />
                                  <div className="min-w-0">
                                    <p className="font-semibold text-xs text-[#0f1e36] truncate">{q.title}</p>
                                    <p className="text-[11px] text-gray-500 truncate">
                                      {q.grade?.name} • {q.topic?.title}
                                      {q.subTopic?.title ? ` • ${q.subTopic.title}` : ""}
                                    </p>
                                  </div>
                                </div>
                              </label>
                            );
                          })
                        )}
                      </div>
                    </div>
                  )}
                </div>

                <div className="px-6 py-4 border-t border-[#e2e8f0] bg-gray-50 flex items-center justify-between gap-2">
                  <div>
                    {examStep > 1 && (
                      <button
                        type="button"
                        onClick={() => setExamStep((s) => (s - 1) as 1 | 2 | 3)}
                        className="px-4 py-2 rounded-xl border border-[#e2e8f0] bg-white text-xs font-semibold text-gray-700 hover:bg-gray-50"
                      >
                        Voltar
                      </button>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setIsModalOpen(false)}
                      className="px-4 py-2 rounded-xl border border-[#e2e8f0] bg-white text-xs font-semibold text-gray-600"
                    >
                      Cancelar
                    </button>
                    {examStep < 3 ? (
                      <Button
                        key="btn-next-step"
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          setExamStep((s) => (s + 1) as 1 | 2 | 3);
                        }}
                        size="md"
                      >
                        Próximo
                      </Button>
                    ) : (
                      <Button key="btn-submit-exam" type="submit" size="md">
                        {editingExamId ? "Salvar Alterações" : "Salvar Rascunho"}
                      </Button>
                    )}
                  </div>
                </div>
              </form>
            </div>
          )}

          {selectedExam &&
            createPortal(
              <div className="exam-print-portal fixed inset-0 z-50 bg-[#0f1e36]/60 backdrop-blur-[1px] overflow-y-auto p-4 sm:p-6 print:static print:inset-auto print:z-auto print:bg-white print:backdrop-blur-none print:overflow-visible print:p-0">
                <style>{`
                  @media print {
                    @page {
                      size: A4 portrait;
                      margin: 0;
                    }
                    html, body {
                      height: auto !important;
                      min-height: 0 !important;
                      overflow: visible !important;
                      margin: 0 !important;
                      padding: 0 !important;
                      background: #ffffff !important;
                      -webkit-print-color-adjust: exact;
                      print-color-adjust: exact;
                    }
                    #root {
                      display: none !important;
                    }
                    .exam-print-portal {
                      position: static !important;
                      display: block !important;
                      width: 100% !important;
                      height: auto !important;
                      overflow: visible !important;
                      padding: 0 !important;
                      margin: 0 !important;
                      background: #ffffff !important;
                    }
                    .exam-print-page-border {
                      display: block !important;
                      position: fixed !important;
                      top: 1cm !important;
                      right: 1cm !important;
                      bottom: 1cm !important;
                      left: 1cm !important;
                      border: 1px solid #000000 !important;
                      pointer-events: none !important;
                      box-sizing: border-box !important;
                      z-index: 9999 !important;
                    }
                    .exam-print-sheet {
                      width: 100% !important;
                      min-height: auto !important;
                      margin: 0 !important;
                      padding: 0 1.4cm !important;
                      border: none !important;
                      box-shadow: none !important;
                      background: #ffffff !important;
                      box-sizing: border-box !important;
                    }
                    .exam-print-frame {
                      min-height: auto !important;
                      border: none !important;
                      padding: 0 !important;
                    }
                    .exam-print-table {
                      width: 100% !important;
                      border-collapse: collapse !important;
                    }
                    .exam-print-spacer-top {
                      height: 1.4cm !important;
                    }
                    .exam-print-spacer-bottom {
                      height: 1.4cm !important;
                    }
                    .no-print {
                      display: none !important;
                    }
                  }
                `}</style>

                <div className="mx-auto max-w-[210mm] space-y-4 print:max-w-none print:space-y-0">
                  <div className="no-print sticky top-0 z-10 bg-white rounded-xl border border-[#e2e8f0] px-4 py-3 shadow-sm flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-4">
                      <h2 className="font-bold text-sm text-[#0f1e36]">Preview A4: {selectedExam.title}</h2>
                      <label className="flex items-center gap-2 text-xs text-gray-600 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={showAnswersInPanel}
                          onChange={(e) => setShowAnswersInPanel(e.target.checked)}
                        />
                        Exibir gabarito no painel (oculto na impressão)
                      </label>
                    </div>
                    <div className="flex gap-2">
                      <Button onClick={() => window.print()} size="sm">
                        Imprimir Prova (A4)
                      </Button>
                      <button
                        type="button"
                        onClick={() => setSelectedExam(null)}
                        className="px-3 py-1.5 rounded-lg border border-[#e2e8f0] text-xs font-semibold text-gray-600 hover:bg-gray-50 cursor-pointer"
                      >
                        Fechar
                      </button>
                    </div>
                  </div>

                  <div className="exam-print-page-border hidden" aria-hidden="true" />

                  <div className="exam-print-sheet mx-auto w-[210mm] max-w-full min-h-[297mm] py-[1cm] px-[1cm] bg-white shadow-lg rounded-sm font-serif text-black">
                    <table className="exam-print-table w-full border-collapse">
                      <thead className="hidden print:table-header-group">
                        <tr>
                          <td className="exam-print-spacer-top" />
                        </tr>
                      </thead>
                      <tbody>
                        <tr>
                          <td>
                            <div className="exam-print-frame min-h-[277mm] border border-black p-4 flex flex-col justify-between">
                              <div>
                                {selectedExam.hasHeader && (
                                  <table className="w-full border-collapse border border-black text-[11px] mb-5">
                                    <tbody>
                                      <tr>
                                        <td
                                          rowSpan={5}
                                          className="border border-black w-[26%] p-2 text-center align-middle"
                                        >
                                          {headerConfig.logoUrl ? (
                                            <img
                                              src={headerConfig.logoUrl}
                                              alt="Logo do Colégio"
                                              className="h-16 mx-auto object-contain mb-1.5"
                                            />
                                          ) : (
                                            <div className="h-14 w-14 mx-auto rounded-full border border-black flex items-center justify-center font-bold text-xs mb-1.5">
                                              CSFA
                                            </div>
                                          )}
                                          <p className="text-[10px] leading-tight font-sans text-gray-800">
                                            Ed. Infantil
                                            <br />
                                            Ens. Fundamental
                                            <br />
                                            Ens. Médio
                                          </p>
                                        </td>
                                        <td
                                          colSpan={3}
                                          className="border border-black py-1 px-2 text-center font-bold text-sm uppercase tracking-wide"
                                        >
                                          {headerConfig.schoolName}
                                        </td>
                                      </tr>
                                      <tr>
                                        <td colSpan={2} className="border border-black py-1 px-2">
                                          <span className="font-semibold">DISCIPLINA:</span>{" "}
                                          <span className="uppercase">{selectedExam.subject?.name}</span>
                                        </td>
                                        <td className="border border-black py-1 px-2 w-[28%]">
                                          <span className="font-semibold">ANO:</span>{" "}
                                          <span className="font-bold">
                                            {selectedExam.grade?.name}
                                            {selectedExam.classGroup ? ` ${selectedExam.classGroup}` : ""}
                                          </span>
                                        </td>
                                      </tr>
                                      <tr>
                                        <td colSpan={3} className="border border-black py-1.5 px-2">
                                          <span className="font-semibold">ALUNO(A):</span>
                                        </td>
                                      </tr>
                                      <tr>
                                        <td colSpan={2} className="border border-black py-1.5 px-2">
                                          <span className="font-semibold">PROF.:</span>{" "}
                                          {selectedExam.author?.name || ""}
                                        </td>
                                        <td className="border border-black py-1.5 px-2">
                                          <span className="font-semibold">DATA:</span> ____ / ____ / ______
                                        </td>
                                      </tr>
                                      <tr>
                                        <td className="border border-black py-1.5 px-2 w-[22%]">
                                          <span className="font-semibold">NOTA:</span>
                                        </td>
                                        <td className="border border-black py-1.5 px-2">
                                          <span className="font-semibold">VALOR DA PROVA:</span>
                                        </td>
                                        <td className="border border-black py-1.5 px-2">
                                          <span className="font-semibold">VISTO DA COORD.:</span>
                                        </td>
                                      </tr>
                                    </tbody>
                                  </table>
                                )}

                                <div className="text-center mb-5">
                                  <h3 className="font-bold text-sm uppercase tracking-wide">
                                    {selectedExam.title}
                                  </h3>
                                  {headerConfig.showPhrase && headerConfig.subtitlePhrase && (
                                    <p className="text-xs italic mt-0.5">{headerConfig.subtitlePhrase}</p>
                                  )}
                                </div>

                                <div>
                                  {selectedExam.questions?.map((item, idx) => {
                                    const q = item.question;
                                    if (!q) return null;
                                    const layout = q.layoutConfig || {
                                      imagePosition: "top",
                                      optionsPosition: "below",
                                      calculationSpacePx: 0,
                                      bottomSpacingPx: 20,
                                    };
                                    const letters = ["a", "b", "c", "d", "e"];
                                    return (
                                      <div
                                        key={item.questionId}
                                        style={{ marginBottom: `${layout.bottomSpacingPx ?? 20}px` }}
                                        className="break-inside-avoid"
                                      >
                                        <p className="text-[13px] leading-snug">
                                          <span className="font-bold">{idx + 1} – </span>
                                          <span className="font-bold">{q.title}: </span>
                                          {layout.imagePosition === "none" || !q.imageUrl ? (
                                            <span className="whitespace-pre-wrap">{q.statement}</span>
                                          ) : null}
                                        </p>

                                        {q.imageUrl && layout.imagePosition !== "none" && (
                                          <div
                                            className={`mt-1.5 flex gap-3 ${
                                              layout.imagePosition === "left"
                                                ? "flex-row items-start"
                                                : layout.imagePosition === "right"
                                                  ? "flex-row-reverse items-start"
                                                  : "flex-col"
                                            }`}
                                          >
                                            <img
                                              src={q.imageUrl}
                                              alt="Ilustração da questão"
                                              className="max-h-44 max-w-[240px] object-contain"
                                            />
                                            <p className="text-[13px] whitespace-pre-wrap flex-1 leading-snug">
                                              {q.statement}
                                            </p>
                                          </div>
                                        )}

                                        {q.type !== "ESSAY" && Array.isArray(q.options) && (
                                          <ul className="mt-1.5 space-y-1 pl-3">
                                            {q.options.map((opt, oIdx) => (
                                              <li key={oIdx} className="text-[12.5px] leading-snug">
                                                {q.type === "TRUE_FALSE" ? "(   ) " : `${letters[oIdx] ?? oIdx + 1}) `}
                                                {opt}
                                              </li>
                                            ))}
                                          </ul>
                                        )}

                                        {(layout.calculationSpacePx ?? 0) > 0 && (
                                          <div style={{ height: `${layout.calculationSpacePx}px` }} className="w-full" />
                                        )}

                                        {showAnswersInPanel && q.answerKey !== undefined && (
                                          <p className="no-print text-xs font-sans text-emerald-700 font-semibold mt-1">
                                            Gabarito:{" "}
                                            {Array.isArray(q.answerKey) ? q.answerKey.join(" • ") : String(q.answerKey)}
                                          </p>
                                        )}
                                      </div>
                                    );
                                  })}
                                </div>
                              </div>
                            </div>
                          </td>
                        </tr>
                      </tbody>
                      <tfoot className="hidden print:table-footer-group">
                        <tr>
                          <td className="exam-print-spacer-bottom" />
                        </tr>
                      </tfoot>
                    </table>
                  </div>
                </div>
              </div>,
              document.body
            )}
        </div>
      }
    />
  );
}
