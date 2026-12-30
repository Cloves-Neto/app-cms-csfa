import { GraduationCap } from "lucide-react";
import type { ExamTab } from "../hooks/useExams";

interface ExamHeaderProps {
  tab: ExamTab;
  onTabChange: (tab: ExamTab) => void;
  isReviewer: boolean;
  isAdmin: boolean;
}

export function ExamHeader({ tab, onTabChange, isReviewer, isAdmin }: ExamHeaderProps) {
  const tabs: Array<{ id: ExamTab; label: string; visible: boolean }> = [
    { id: "mine", label: "Minhas Provas", visible: true },
    { id: "shared", label: "Provas Compartilhadas", visible: true },
    { id: "review", label: "Fila de Revisão", visible: isReviewer },
    { id: "header", label: "Cabeçalho do Colégio", visible: isAdmin },
  ];

  return (
    <nav className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 w-full print:hidden">
      <div className="w-full sm:w-auto">
        <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#0f1e36] flex items-center gap-2">
          <GraduationCap size={22} className="text-[#44abff]" />
          <span>Provas e Atividades (A4)</span>
        </h1>
        <p className="text-xs text-gray-500 font-normal mt-0.5">
          Monte avaliações, envie para revisão da coordenação e acesse o acervo compartilhado.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-1.5 shrink-0">
        {tabs
          .filter((t) => t.visible)
          .map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => onTabChange(t.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                tab === t.id
                  ? "bg-[#0f1e36] text-white shadow-xs"
                  : "bg-white border border-[#e2e8f0] text-[#475569] hover:bg-slate-50"
              }`}
            >
              {t.label}
            </button>
          ))}
      </div>
    </nav>
  );
}
