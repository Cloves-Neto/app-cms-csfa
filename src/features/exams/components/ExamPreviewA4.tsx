import { useState } from "react";
import { Printer, X } from "lucide-react";
import type { Exam, SchoolHeaderConfig } from "../types/exam.types";

interface ExamPreviewA4Props {
  exam: Exam;
  headerConfig: SchoolHeaderConfig;
  onClose: () => void;
}

export function ExamPreviewA4({ exam, headerConfig, onClose }: ExamPreviewA4Props) {
  const [showAnswersInPanel, setShowAnswersInPanel] = useState(false);

  return (
    <div className="bg-white border border-[#e2e8f0] rounded-xl p-5 space-y-4 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        <div className="flex flex-wrap items-center gap-4">
          <h2 className="text-sm font-bold text-[#0f1e36]">Preview A4: {exam.title}</h2>
          <label className="flex items-center gap-2 text-xs text-[#64748b] cursor-pointer">
            <input
              type="checkbox"
              checked={showAnswersInPanel}
              onChange={(e) => setShowAnswersInPanel(e.target.checked)}
            />
            Exibir gabarito no painel (oculto na impressão)
          </label>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#0f1e36] text-white text-xs font-semibold cursor-pointer"
          >
            <Printer size={13} className="text-[#44abff]" />
            Imprimir (A4)
          </button>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-[#e2e8f0] text-xs font-semibold text-[#475569] cursor-pointer"
          >
            <X size={13} />
            Fechar
          </button>
        </div>
      </div>

      <div className="mx-auto w-[210mm] max-w-full min-h-[297mm] p-[18mm] border border-[#e2e8f0] bg-white shadow-xs print:shadow-none print:border-none">
        {exam.hasHeader && (
          <div className="border-b pb-3 mb-5 flex items-center gap-4">
            {headerConfig.logoUrl && (
              <img src={headerConfig.logoUrl} alt="Logo" className="h-14 w-14 object-contain" />
            )}
            <div>
              <h3 className="font-bold text-base text-[#0f1e36]">{headerConfig.schoolName}</h3>
              <p className="text-xs text-slate-600">
                {exam.title} • {exam.grade?.name}{" "}
                {exam.classGroup ? `- Turma ${exam.classGroup}` : ""} • {exam.subject?.name}
              </p>
              {headerConfig.showPhrase && headerConfig.subtitlePhrase && (
                <p className="text-xs italic text-slate-500 mt-0.5">{headerConfig.subtitlePhrase}</p>
              )}
            </div>
          </div>
        )}

        <div className="space-y-6">
          {exam.questions?.map((item, idx) => (
            <div key={item.questionId} className="break-inside-avoid">
              <p className="font-semibold text-sm text-[#0f1e36]">
                {idx + 1}. {item.question?.title}
              </p>
              <p className="text-sm text-slate-800 whitespace-pre-wrap mt-1">
                {item.question?.statement}
              </p>
              {showAnswersInPanel && item.question?.answerKey !== undefined && (
                <p className="text-xs text-emerald-700 font-semibold mt-1 print:hidden">
                  Gabarito: {JSON.stringify(item.question.answerKey)}
                </p>
              )}
            </div>
          ))}
        </div>

        {exam.showPageNumbers && (
          <div className="mt-8 pt-2 border-t text-right text-xs text-slate-400">Página 1</div>
        )}
      </div>
    </div>
  );
}
