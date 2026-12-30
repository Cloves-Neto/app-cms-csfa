import { useEffect, useMemo, useState } from "react";
import { CheckCircle2, FileText, HelpCircle, Inbox, Pencil, Plus, Search, Trash2 } from "lucide-react";
import WrapPages from "@/layouts/WrapPages";
import { Button } from "@/components/common/Button";
import { examService } from "@/features/exams/services/exam.service";
import type {
  AcademicGrade,
  Question,
  QuestionLayoutConfig,
  QuestionType,
} from "@/features/exams/types/exam.types";

const DEFAULT_LAYOUT: QuestionLayoutConfig = {
  imagePosition: "top",
  optionsPosition: "below",
  calculationSpacePx: 40,
  bottomSpacingPx: 24,
};

const LETTERS = ["A", "B", "C", "D", "E"];

const TYPE_BADGE: Record<QuestionType, { label: string; cls: string }> = {
  MULTIPLE_CHOICE: {
    label: "Múltipla Escolha",
    cls: "bg-[#44abff]/10 text-[#00629e] border border-[#44abff]/30",
  },
  TRUE_FALSE: {
    label: "Verdadeiro ou Falso",
    cls: "bg-amber-50 text-amber-700 border border-amber-200",
  },
  ESSAY: {
    label: "Dissertativa",
    cls: "bg-purple-50 text-purple-700 border border-purple-200",
  },
};

function formatAnswerKey(answerKey: unknown): string {
  if (answerKey === null || answerKey === undefined) return "—";
  if (Array.isArray(answerKey)) return answerKey.join(" • ");
  if (typeof answerKey === "string") return answerKey;
  return String(answerKey);
}

export default function QuestionsPage() {
  const [tree, setTree] = useState<AcademicGrade[]>([]);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState<"ALL" | QuestionType>("ALL");
  const [showAnswerKey, setShowAnswerKey] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [statement, setStatement] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [type, setType] = useState<QuestionType>("MULTIPLE_CHOICE");
  const [gradeId, setGradeId] = useState("");
  const [subjectId, setSubjectId] = useState("");
  const [topicId, setTopicId] = useState("");
  const [subTopicId, setSubTopicId] = useState("");
  const [options, setOptions] = useState<string[]>(["", "", "", "", ""]);
  const [mcAnswer, setMcAnswer] = useState("A");
  const [tfAnswers, setTfAnswers] = useState<Array<"V" | "F">>(["V", "F", "V", "F", "V"]);
  const [essayAnswer, setEssayAnswer] = useState("");
  const [layoutConfig, setLayoutConfig] = useState<QuestionLayoutConfig>(DEFAULT_LAYOUT);

  const loadData = async () => {
    setLoading(true);
    try {
      const [curriculum, list] = await Promise.all([
        examService.getCurriculumTree(),
        examService.listQuestions(),
      ]);
      setTree(curriculum);
      setQuestions(list);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadData();
  }, []);

  const stats = useMemo(
    () => ({
      total: questions.length,
      mc: questions.filter((q) => q.type === "MULTIPLE_CHOICE").length,
      tf: questions.filter((q) => q.type === "TRUE_FALSE").length,
      essay: questions.filter((q) => q.type === "ESSAY").length,
    }),
    [questions]
  );

  const filteredQuestions = useMemo(() => {
    return questions.filter((q) => {
      if (filterType !== "ALL" && q.type !== filterType) return false;
      if (!searchQuery.trim()) return true;
      const term = searchQuery.toLowerCase();
      return (
        q.title.toLowerCase().includes(term) ||
        q.grade?.name.toLowerCase().includes(term) ||
        q.subject?.name.toLowerCase().includes(term)
      );
    });
  }, [questions, filterType, searchQuery]);

  const subjects = useMemo(
    () => tree.find((g) => g.id === gradeId)?.subjects ?? [],
    [tree, gradeId]
  );
  const topics = useMemo(
    () => subjects.find((s) => s.id === subjectId)?.topics ?? [],
    [subjects, subjectId]
  );
  const subTopics = useMemo(
    () => topics.find((t) => t.id === topicId)?.subTopics ?? [],
    [topics, topicId]
  );

  const resetForm = () => {
    setEditingId(null);
    setTitle("");
    setStatement("");
    setImageUrl("");
    setType("MULTIPLE_CHOICE");
    setGradeId("");
    setSubjectId("");
    setTopicId("");
    setSubTopicId("");
    setOptions(["", "", "", "", ""]);
    setMcAnswer("A");
    setTfAnswers(["V", "F", "V", "F", "V"]);
    setEssayAnswer("");
    setLayoutConfig(DEFAULT_LAYOUT);
  };

  const openCreate = () => {
    resetForm();
    setStep(1);
    setIsModalOpen(true);
  };

  const openEdit = (q: Question) => {
    setEditingId(q.id);
    setStep(1);
    setTitle(q.title);
    setStatement(q.statement);
    setImageUrl(q.imageUrl || "");
    setType(q.type);
    setGradeId(q.gradeId);
    setSubjectId(q.subjectId);
    setTopicId(q.topicId);
    setSubTopicId(q.subTopicId || "");
    setOptions(Array.isArray(q.options) ? q.options : ["", "", "", "", ""]);
    if (q.type === "MULTIPLE_CHOICE" && typeof q.answerKey === "string") setMcAnswer(q.answerKey);
    if (q.type === "TRUE_FALSE" && Array.isArray(q.answerKey)) setTfAnswers(q.answerKey as Array<"V" | "F">);
    if (q.type === "ESSAY" && typeof q.answerKey === "string") setEssayAnswer(q.answerKey);
    setLayoutConfig({ ...DEFAULT_LAYOUT, ...(q.layoutConfig || {}) });
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const answerKey =
      type === "MULTIPLE_CHOICE"
        ? mcAnswer
        : type === "TRUE_FALSE"
          ? tfAnswers
          : essayAnswer;

    const payload = {
      title,
      statement,
      imageUrl: imageUrl.trim() || null,
      type,
      gradeId,
      subjectId,
      topicId,
      subTopicId: subTopicId || null,
      options: type === "ESSAY" ? null : options,
      answerKey,
      layoutConfig,
    };

    if (editingId) {
      await examService.updateQuestion(editingId, payload);
    } else {
      await examService.createQuestion(payload);
    }
    setIsModalOpen(false);
    resetForm();
    await loadData();
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Deseja realmente excluir esta questão?")) return;
    await examService.deleteQuestion(id);
    await loadData();
  };

  return (
    <WrapPages
      header={
        <nav className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 w-full h-full">
          <div className="w-full sm:w-auto">
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#0f1e36] flex items-center gap-2">
              <FileText size={22} className="text-[#44abff]" />
              <span>Banco de Questões</span>
            </h1>
            <p className="text-xs text-gray-500 font-normal mt-0.5">
              Gerencie suas questões, modelos de layout e gabaritos do portal CSFA.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 justify-start shrink-0 w-full sm:w-auto">
            <Button
              onClick={openCreate}
              icon={<Plus size={15} className="text-[#44abff]" />}
              size="md"
            >
              Criar Nova Questão
            </Button>
          </div>
        </nav>
      }
      actions={
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 w-full">
          <div className="bg-white p-4 sm:p-5 rounded-lg border border-[#e2e8f0] shadow-xs flex items-center justify-between">
            <div>
              <span className="text-xs font-semibold text-[#64748b] block">Total de Questões</span>
              <span className="text-2xl font-black text-[#0f1e36] tabular-nums">{stats.total}</span>
            </div>
            <div className="w-10 h-10 rounded-lg bg-[#44abff]/10 text-[#00629e] flex items-center justify-center border border-[#44abff]/30">
              <FileText size={18} />
            </div>
          </div>

          <div className="bg-white p-4 sm:p-5 rounded-lg border border-[#e2e8f0] shadow-xs flex items-center justify-between">
            <div>
              <span className="text-xs font-semibold text-[#64748b] block">Múltipla Escolha</span>
              <span className="text-2xl font-black text-emerald-700 tabular-nums">{stats.mc}</span>
            </div>
            <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center border border-emerald-200">
              <CheckCircle2 size={18} />
            </div>
          </div>

          <div className="bg-white p-4 sm:p-5 rounded-lg border border-[#e2e8f0] shadow-xs flex items-center justify-between">
            <div>
              <span className="text-xs font-semibold text-[#64748b] block">V/F e Dissertativas</span>
              <span className="text-2xl font-black text-amber-700 tabular-nums">
                {stats.tf + stats.essay}
              </span>
            </div>
            <div className="w-10 h-10 rounded-lg bg-amber-50 text-amber-700 flex items-center justify-center border border-amber-200">
              <HelpCircle size={18} />
            </div>
          </div>
        </div>
      }
      content={
        <div className="space-y-4 w-full h-full flex flex-col min-h-0">
          <div className="bg-white rounded-xl border border-[#e2e8f0] p-4 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3 shrink-0">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-2 md:pb-0">
              {[
                { id: "ALL", label: "Todas", count: stats.total },
                { id: "MULTIPLE_CHOICE", label: "Alternativas", count: stats.mc },
                { id: "TRUE_FALSE", label: "V ou F", count: stats.tf },
                { id: "ESSAY", label: "Dissertativas", count: stats.essay },
              ].map((t) => (
                <button
                  key={t.id}
                  onClick={() => setFilterType(t.id as any)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all flex items-center gap-1.5 ${
                    filterType === t.id
                      ? "bg-[#0f1e36] text-white shadow-xs"
                      : "bg-gray-50 text-gray-600 hover:bg-gray-100"
                  }`}
                >
                  {t.label}
                  <span
                    className={`text-[11px] px-1.5 py-0.5 rounded-full ${
                      filterType === t.id ? "bg-[#44abff] text-[#0f1e36]" : "bg-gray-200 text-gray-700"
                    }`}
                  >
                    {t.count}
                  </span>
                </button>
              ))}
            </div>

            <div className="flex items-center gap-3 w-full md:w-auto">
              <label className="flex items-center gap-1.5 text-xs text-gray-600 whitespace-nowrap">
                <input
                  type="checkbox"
                  checked={showAnswerKey}
                  onChange={(e) => setShowAnswerKey(e.target.checked)}
                />
                Gabarito
              </label>
              <div className="relative flex-1 md:w-64">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#64748b]" />
                <input
                  type="text"
                  placeholder="Buscar por título, série ou matéria..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-8 pr-3 py-2 text-xs rounded-xl bg-gray-50 border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#44abff]/30 text-[#0f1e36]"
                />
              </div>
            </div>
          </div>

          <div className="flex-1 bg-white rounded-xl border border-[#e2e8f0] shadow-xs flex flex-col justify-between overflow-hidden p-2 sm:p-4 min-h-0">
            {loading ? (
              <div className="flex-1 flex items-center justify-center text-sm text-gray-500">
                Carregando questões...
              </div>
            ) : filteredQuestions.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center py-12 px-4">
                <div className="w-12 h-12 rounded-xl bg-gray-100 text-gray-500 flex items-center justify-center mb-3">
                  <Inbox size={22} />
                </div>
                <p className="text-sm font-bold text-[#0f1e36]">Nenhuma questão encontrada</p>
                <p className="text-xs text-gray-500 mt-1 max-w-sm">
                  Não encontramos nenhuma questão correspondente aos critérios de busca ou filtro informados.
                </p>
              </div>
            ) : (
              <div className="flex-1 overflow-auto">
                <table className="w-full text-left border-collapse">
                  <thead className="sticky top-0 bg-gray-50/90 backdrop-blur-xs border-b border-[#e2e8f0] text-[11px] font-bold text-[#64748b] uppercase tracking-wider">
                    <tr>
                      <th className="py-3.5 px-4 sm:px-5">Título</th>
                      <th className="py-3.5 px-4 sm:px-5">Tipo</th>
                      <th className="py-3.5 px-4 sm:px-5">Série / Matéria</th>
                      {showAnswerKey && <th className="py-3.5 px-4 sm:px-5">Gabarito</th>}
                      <th className="py-3.5 px-4 sm:px-5 text-right">Ações</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#e2e8f0]">
                    {filteredQuestions.map((q) => {
                      const badge = TYPE_BADGE[q.type] ?? {
                        label: q.type,
                        cls: "bg-gray-100 text-gray-700 border border-gray-200",
                      };
                      return (
                        <tr key={q.id} className="hover:bg-gray-50/80 transition-colors group">
                          <td className="py-3.5 sm:py-4 px-4 sm:px-5 font-bold text-[#0f1e36]">
                            <p className="text-xs sm:text-sm group-hover:text-[#44abff] transition-colors line-clamp-2">
                              {q.title}
                            </p>
                          </td>
                          <td className="py-3.5 sm:py-4 px-4 sm:px-5 whitespace-nowrap">
                            <span
                              className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold ${badge.cls}`}
                            >
                              {badge.label}
                            </span>
                          </td>
                          <td className="py-3.5 sm:py-4 px-4 sm:px-5">
                            <div className="space-y-1">
                              <span className="text-xs font-semibold text-gray-700 block">
                                {q.grade?.name} • {q.subject?.name}
                              </span>
                              <span className="px-2 py-0.5 rounded-md bg-gray-100 border border-gray-200 text-[11px] font-semibold text-[#0f1e36] inline-block">
                                {q.topic?.title}
                              </span>
                            </div>
                          </td>
                          {showAnswerKey && (
                            <td className="py-3.5 sm:py-4 px-4 sm:px-5 max-w-xs">
                              <span className="text-xs font-semibold text-emerald-700 line-clamp-2">
                                {formatAnswerKey(q.answerKey)}
                              </span>
                            </td>
                          )}
                          <td className="py-3.5 sm:py-4 px-4 sm:px-5 text-right whitespace-nowrap">
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                type="button"
                                onClick={() => openEdit(q)}
                                className="p-2 rounded-xl text-gray-500 hover:text-[#0f1e36] hover:bg-gray-100 transition-colors cursor-pointer"
                                title="Editar Questão"
                              >
                                <Pencil size={16} />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDelete(q.id)}
                                className="p-2 rounded-xl text-gray-500 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                                title="Excluir Questão"
                              >
                                <Trash2 size={16} />
                              </button>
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

          {isModalOpen && (
            <div className="fixed inset-0 z-50 bg-[#0f1e36]/50 backdrop-blur-[1px] flex items-center justify-center p-4">
              <form
                onSubmit={handleSave}
                className="bg-white rounded-2xl border border-[#e2e8f0] shadow-xl max-w-2xl w-full max-h-[90vh] flex flex-col overflow-hidden"
              >
                <div className="px-6 py-4 border-b border-[#e2e8f0] flex items-center justify-between">
                  <div>
                    <h2 className="text-lg font-bold text-[#0f1e36]">
                      {editingId ? "Editar Questão" : "Criar Nova Questão"}
                    </h2>
                    <p className="text-xs text-gray-500">Etapa {step} de 3</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setIsPreviewOpen(true)}
                      className="px-3 py-1.5 rounded-lg border border-[#e2e8f0] text-xs font-semibold text-[#0f1e36] hover:bg-gray-50"
                    >
                      Visualizar Preview
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsModalOpen(false)}
                      className="px-2.5 py-1.5 rounded-lg text-xs font-semibold text-gray-500 hover:bg-gray-100"
                    >
                      Fechar
                    </button>
                  </div>
                </div>

                <div className="px-6 pt-4 flex items-center gap-2">
                  {[
                    { num: 1, label: "1. Dados & Enunciado" },
                    { num: 2, label: "2. Opções & Gabarito" },
                    { num: 3, label: "3. Layout na Folha" },
                  ].map((s) => (
                    <button
                      key={s.num}
                      type="button"
                      onClick={() => setStep(s.num as 1 | 2 | 3)}
                      className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-all ${
                        step === s.num
                          ? "bg-[#0f1e36] text-white"
                          : "bg-gray-50 text-gray-500 hover:bg-gray-100"
                      }`}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>

                <div className="p-6 overflow-y-auto space-y-4 flex-1">
                  {step === 1 && (
                    <div className="space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-semibold text-[#0f1e36] mb-1">Título</label>
                          <input
                            className="w-full border border-[#e2e8f0] rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#44abff]/30"
                            placeholder="Ex: Equação do 2º grau"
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
                            onChange={(e) => setType(e.target.value as QuestionType)}
                          >
                            <option value="MULTIPLE_CHOICE">Múltipla Escolha (A–E)</option>
                            <option value="TRUE_FALSE">Verdadeiro ou Falso (V/F)</option>
                            <option value="ESSAY">Dissertativa / Responder</option>
                          </select>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <select
                          className="border border-[#e2e8f0] rounded-xl px-3 py-2 text-xs"
                          value={gradeId}
                          onChange={(e) => {
                            setGradeId(e.target.value);
                            setSubjectId("");
                            setTopicId("");
                            setSubTopicId("");
                          }}
                          required
                        >
                          <option value="">Série / Ano *</option>
                          {tree.map((g) => (
                            <option key={g.id} value={g.id}>{g.name}</option>
                          ))}
                        </select>
                        <select
                          className="border border-[#e2e8f0] rounded-xl px-3 py-2 text-xs"
                          value={subjectId}
                          onChange={(e) => {
                            setSubjectId(e.target.value);
                            setTopicId("");
                            setSubTopicId("");
                          }}
                          required
                        >
                          <option value="">Matéria *</option>
                          {subjects.map((s) => (
                            <option key={s.id} value={s.id}>{s.name}</option>
                          ))}
                        </select>
                        <select
                          className="border border-[#e2e8f0] rounded-xl px-3 py-2 text-xs"
                          value={topicId}
                          onChange={(e) => {
                            setTopicId(e.target.value);
                            setSubTopicId("");
                          }}
                          required
                        >
                          <option value="">Conteúdo *</option>
                          {topics.map((t) => (
                            <option key={t.id} value={t.id}>{t.title}</option>
                          ))}
                        </select>
                        <select
                          className="border border-[#e2e8f0] rounded-xl px-3 py-2 text-xs"
                          value={subTopicId}
                          onChange={(e) => setSubTopicId(e.target.value)}
                        >
                          <option value="">Subconteúdo (opcional)</option>
                          {subTopics.map((st) => (
                            <option key={st.id} value={st.id}>{st.title}</option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-[#0f1e36] mb-1">Enunciado</label>
                        <textarea
                          className="w-full border border-[#e2e8f0] rounded-xl px-3 py-2 text-sm min-h-[110px] focus:outline-none focus:ring-2 focus:ring-[#44abff]/30"
                          placeholder="Digite o texto / corpo da questão..."
                          value={statement}
                          onChange={(e) => setStatement(e.target.value)}
                          required
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-[#0f1e36] mb-1">
                          Imagem ou Gráfico (URL opcional)
                        </label>
                        <input
                          className="w-full border border-[#e2e8f0] rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#44abff]/30"
                          placeholder="https://..."
                          value={imageUrl}
                          onChange={(e) => setImageUrl(e.target.value)}
                        />
                      </div>
                    </div>
                  )}

                  {step === 2 && (
                    <div className="space-y-3">
                      {type !== "ESSAY" ? (
                        <>
                          <p className="text-xs font-semibold text-[#0f1e36]">
                            {type === "MULTIPLE_CHOICE"
                              ? "Alternativas (A até E) e seleção da resposta correta"
                              : "Afirmações e gabarito (V para Verdadeiro / F para Falso)"}
                          </p>
                          {LETTERS.map((letter, idx) => (
                            <div key={letter} className="flex items-center gap-2">
                              <span className="w-6 text-xs font-bold text-[#0f1e36]">{letter})</span>
                              <input
                                className="flex-1 border border-[#e2e8f0] rounded-xl px-3 py-2 text-sm"
                                placeholder={`Texto da opção ${letter}`}
                                value={options[idx] || ""}
                                onChange={(e) => {
                                  const next = [...options];
                                  next[idx] = e.target.value;
                                  setOptions(next);
                                }}
                              />
                              {type === "MULTIPLE_CHOICE" ? (
                                <input
                                  type="radio"
                                  name="mcAnswer"
                                  checked={mcAnswer === letter}
                                  onChange={() => setMcAnswer(letter)}
                                  title="Marcar como correta"
                                />
                              ) : (
                                <select
                                  className="border border-[#e2e8f0] rounded-lg px-2 py-1.5 text-xs font-bold"
                                  value={tfAnswers[idx] || "V"}
                                  onChange={(e) => {
                                    const next = [...tfAnswers];
                                    next[idx] = e.target.value as "V" | "F";
                                    setTfAnswers(next);
                                  }}
                                >
                                  <option value="V">V</option>
                                  <option value="F">F</option>
                                </select>
                              )}
                            </div>
                          ))}
                        </>
                      ) : (
                        <div>
                          <label className="block text-xs font-semibold text-[#0f1e36] mb-1">
                            Resposta Esperada / Gabarito (visível apenas no painel)
                          </label>
                          <textarea
                            className="w-full border border-[#e2e8f0] rounded-xl px-3 py-2 text-sm min-h-[120px]"
                            placeholder="Digite o gabarito esperado..."
                            value={essayAnswer}
                            onChange={(e) => setEssayAnswer(e.target.value)}
                          />
                        </div>
                      )}
                    </div>
                  )}

                  {step === 3 && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <label className="text-xs font-semibold text-[#0f1e36]">
                        Posição da Imagem
                        <select
                          className="mt-1 w-full border border-[#e2e8f0] rounded-xl px-3 py-2 text-sm font-normal"
                          value={layoutConfig.imagePosition}
                          onChange={(e) =>
                            setLayoutConfig({ ...layoutConfig, imagePosition: e.target.value as any })
                          }
                        >
                          <option value="top">Acima do texto</option>
                          <option value="left">À esquerda</option>
                          <option value="right">À direita</option>
                          <option value="none">Sem imagem</option>
                        </select>
                      </label>
                      <label className="text-xs font-semibold text-[#0f1e36]">
                        Posição das Alternativas
                        <select
                          className="mt-1 w-full border border-[#e2e8f0] rounded-xl px-3 py-2 text-sm font-normal"
                          value={layoutConfig.optionsPosition}
                          onChange={(e) =>
                            setLayoutConfig({ ...layoutConfig, optionsPosition: e.target.value as any })
                          }
                        >
                          <option value="below">Embaixo</option>
                          <option value="left">À esquerda</option>
                          <option value="right">À direita</option>
                        </select>
                      </label>
                      <label className="text-xs font-semibold text-[#0f1e36]">
                        Espaço em branco para cálculo (px)
                        <input
                          type="number"
                          min={0}
                          max={300}
                          className="mt-1 w-full border border-[#e2e8f0] rounded-xl px-3 py-2 text-sm font-normal"
                          value={layoutConfig.calculationSpacePx}
                          onChange={(e) =>
                            setLayoutConfig({ ...layoutConfig, calculationSpacePx: Number(e.target.value) })
                          }
                        />
                      </label>
                      <label className="text-xs font-semibold text-[#0f1e36]">
                        Espaçamento até a próxima questão (px)
                        <input
                          type="number"
                          min={0}
                          max={200}
                          className="mt-1 w-full border border-[#e2e8f0] rounded-xl px-3 py-2 text-sm font-normal"
                          value={layoutConfig.bottomSpacingPx}
                          onChange={(e) =>
                            setLayoutConfig({ ...layoutConfig, bottomSpacingPx: Number(e.target.value) })
                          }
                        />
                      </label>
                    </div>
                  )}
                </div>

                <div className="px-6 py-4 border-t border-[#e2e8f0] bg-gray-50 flex items-center justify-between gap-2">
                  <div>
                    {step > 1 && (
                      <button
                        type="button"
                        onClick={() => setStep((s) => (s - 1) as 1 | 2 | 3)}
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
                    {step < 3 ? (
                      <Button type="button" onClick={() => setStep((s) => (s + 1) as 1 | 2 | 3)} size="md">
                        Próximo
                      </Button>
                    ) : (
                      <Button type="submit" size="md">
                        {editingId ? "Salvar Alterações" : "Salvar Questão"}
                      </Button>
                    )}
                  </div>
                </div>
              </form>
            </div>
          )}

          {isPreviewOpen && (
            <div className="fixed inset-0 z-[60] bg-[#0f1e36]/60 flex items-center justify-center p-4">
              <div className="bg-white rounded-2xl border border-[#e2e8f0] shadow-2xl max-w-xl w-full p-6 space-y-4">
                <div className="flex items-center justify-between border-b border-[#e2e8f0] pb-3">
                  <h3 className="text-base font-bold text-[#0f1e36]">Preview da Questão na Prova</h3>
                  <button
                    type="button"
                    onClick={() => setIsPreviewOpen(false)}
                    className="px-3 py-1 rounded-lg border text-xs font-semibold text-gray-600 hover:bg-gray-50"
                  >
                    Fechar
                  </button>
                </div>
                <div className="border border-[#e2e8f0] rounded-xl p-4 bg-gray-50 text-sm">
                  <p className="font-bold text-[#0f1e36]">{title || "Título da questão"}</p>
                  <div
                    className={`mt-2 flex gap-3 ${
                      layoutConfig.imagePosition === "left"
                        ? "flex-row"
                        : layoutConfig.imagePosition === "right"
                          ? "flex-row-reverse"
                          : "flex-col"
                    }`}
                  >
                    {imageUrl && layoutConfig.imagePosition !== "none" && (
                      <img src={imageUrl} alt="Ilustração" className="max-h-40 object-contain rounded border" />
                    )}
                    <p className="whitespace-pre-wrap text-gray-700 flex-1">
                      {statement || "O enunciado aparecerá aqui..."}
                    </p>
                  </div>
                  {type !== "ESSAY" && (
                    <ul className="mt-3 space-y-1">
                      {LETTERS.map((l, i) => (
                        <li key={l} className="text-xs text-gray-700">
                          {type === "TRUE_FALSE" ? "(  ) " : `${l}) `}
                          {options[i] || `Opção ${l}`}
                        </li>
                      ))}
                    </ul>
                  )}
                  {layoutConfig.calculationSpacePx > 0 && (
                    <div
                      style={{ height: layoutConfig.calculationSpacePx }}
                      className="mt-3 border border-dashed border-gray-300 rounded flex items-center justify-center text-[11px] text-gray-400"
                    >
                      Espaço cálculo ({layoutConfig.calculationSpacePx}px)
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      }
    />
  );
}
