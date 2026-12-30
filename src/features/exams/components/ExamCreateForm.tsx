import { useState, type FormEvent } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/common";
import type { AcademicGrade, ExamType, Question } from "../types/exam.types";
import type { CreateExamFormPayload } from "../hooks/useExams";

interface ExamCreateFormProps {
  tree: AcademicGrade[];
  questions: Question[];
  onSubmit: (payload: CreateExamFormPayload) => Promise<void>;
}

export function ExamCreateForm({ tree, questions, onSubmit }: ExamCreateFormProps) {
  const [title, setTitle] = useState("");
  const [type, setType] = useState<ExamType>("PROVA");
  const [gradeId, setGradeId] = useState("");
  const [classGroup, setClassGroup] = useState("");
  const [subjectId, setSubjectId] = useState("");
  const [hasHeader, setHasHeader] = useState(true);
  const [showPageNumbers, setShowPageNumbers] = useState(true);
  const [selectedQuestionIds, setSelectedQuestionIds] = useState<string[]>([]);
  const [isSaving, setIsSaving] = useState(false);

  const subjects = tree.find((g) => g.id === gradeId)?.subjects ?? [];

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (selectedQuestionIds.length < 2 || selectedQuestionIds.length > 99) {
      alert("Selecione entre 2 e 99 questões para montar a prova.");
      return;
    }
    setIsSaving(true);
    try {
      await onSubmit({
        title,
        type,
        gradeId,
        classGroup,
        subjectId,
        hasHeader,
        showPageNumbers,
        questionIds: selectedQuestionIds,
      });
      setTitle("");
      setSelectedQuestionIds([]);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white border border-[#e2e8f0] rounded-xl p-4 sm:p-5 space-y-4 shadow-xs print:hidden"
    >
      <h2 className="text-sm font-bold text-[#0f1e36]">Montar Nova Prova / Atividade</h2>
      <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
        <input
          className="sm:col-span-2 bg-slate-50 border border-[#e2e8f0] rounded-xl px-3 py-2 text-xs text-[#0f1e36]"
          placeholder="Nome da prova"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />
        <select
          className="bg-slate-50 border border-[#e2e8f0] rounded-xl px-3 py-2 text-xs text-[#0f1e36]"
          value={type}
          onChange={(e) => setType(e.target.value as ExamType)}
        >
          <option value="PROVA">Prova</option>
          <option value="ATIVIDADE">Atividade</option>
          <option value="TESTE">Teste</option>
          <option value="SIMULADO">Simulado</option>
        </select>
        <select
          className="bg-slate-50 border border-[#e2e8f0] rounded-xl px-3 py-2 text-xs text-[#0f1e36]"
          value={gradeId}
          onChange={(e) => {
            setGradeId(e.target.value);
            setSubjectId("");
          }}
          required
        >
          <option value="">Série/Ano</option>
          {tree.map((g) => (
            <option key={g.id} value={g.id}>{g.name}</option>
          ))}
        </select>
        <select
          className="bg-slate-50 border border-[#e2e8f0] rounded-xl px-3 py-2 text-xs text-[#0f1e36]"
          value={subjectId}
          onChange={(e) => setSubjectId(e.target.value)}
          required
        >
          <option value="">Matéria</option>
          {subjects.map((s) => (
            <option key={s.id} value={s.id}>{s.name}</option>
          ))}
        </select>
      </div>

      <div className="flex flex-wrap items-center gap-4 text-xs text-[#475569]">
        <input
          className="bg-slate-50 border border-[#e2e8f0] rounded-xl px-3 py-1.5 text-xs w-36"
          placeholder="Turma (A, B, C)"
          value={classGroup}
          onChange={(e) => setClassGroup(e.target.value)}
        />
        <label className="flex items-center gap-2 cursor-pointer">
          <input type="checkbox" checked={hasHeader} onChange={(e) => setHasHeader(e.target.checked)} />
          Incluir cabeçalho
        </label>
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={showPageNumbers}
            onChange={(e) => setShowPageNumbers(e.target.checked)}
          />
          Numerar páginas
        </label>
      </div>

      <div>
        <p className="text-xs font-semibold text-[#64748b] mb-2">
          Selecione as questões (mín. 2, máx. 99) — Selecionadas: {selectedQuestionIds.length}
        </p>
        <div className="max-h-36 overflow-y-auto border border-[#e2e8f0] rounded-xl p-2 space-y-1 bg-slate-50/50">
          {questions.map((q) => {
            const checked = selectedQuestionIds.includes(q.id);
            return (
              <label key={q.id} className="flex items-center gap-2 text-xs py-1 px-2 hover:bg-white rounded-lg cursor-pointer">
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() =>
                    setSelectedQuestionIds((prev) =>
                      checked ? prev.filter((id) => id !== q.id) : [...prev, q.id]
                    )
                  }
                />
                <span className="text-[#0f1e36]">{q.title}</span>
              </label>
            );
          })}
        </div>
      </div>

      <Button type="submit" disabled={isSaving} icon={<Plus size={14} className="text-[#44abff]" />}>
        {isSaving ? "Salvando..." : "Salvar Rascunho"}
      </Button>
    </form>
  );
}
