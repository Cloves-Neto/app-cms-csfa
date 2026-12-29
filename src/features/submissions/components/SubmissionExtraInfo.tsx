import { ExternalLink, FileText } from "lucide-react";
import type { ContactSubmission } from "../types/submission.types";
import { parseExtra } from "../utils/submission.helpers";
import { SubmissionStatusBadge } from "./SubmissionBadges";

export function SubmissionExtraInfo({ item }: { item: ContactSubmission }) {
  const extra = parseExtra(item.extraData);
  const linkLabel =
    extra.linkType === "LINKEDIN"
      ? "LinkedIn"
      : extra.linkType === "INSTAGRAM"
      ? "Instagram"
      : extra.linkType === "WEBSITE"
      ? "Site / Portfólio"
      : "Link do Currículo";

  return (
    <>
      {item.extraData && (
        <div className="space-y-2">
          <h4 className="text-xs font-bold text-[#0f1e36] uppercase tracking-wider">Informações Adicionais</h4>
          <div className="bg-blue-50/50 border border-blue-100 p-4 rounded-lg text-xs space-y-2">
            {extra.studentName && (
              <div className="flex justify-between">
                <span className="text-gray-500">Nome do Aluno:</span>
                <span className="font-bold text-[#0f1e36]">{extra.studentName}</span>
              </div>
            )}
            {extra.birthDate && (
              <div className="flex justify-between">
                <span className="text-gray-500">Data de Nascimento:</span>
                <span className="font-bold text-[#0f1e36]">{extra.birthDate}</span>
              </div>
            )}
            {extra.grade && (
              <div className="flex justify-between">
                <span className="text-gray-500">Turma pretendida:</span>
                <span className="font-bold text-[#0f1e36]">{extra.grade}</span>
              </div>
            )}
            {extra.linkedinUrl && (
              <div className="flex justify-between items-center">
                <span className="text-gray-500">LinkedIn:</span>
                <a href={extra.linkedinUrl} target="_blank" rel="noopener noreferrer" className="text-[#44abff] hover:underline font-bold flex items-center gap-1">
                  Acessar LinkedIn
                  <ExternalLink size={12} />
                </a>
              </div>
            )}
            {extra.linkType && extra.linkUrl && (
              <div className="flex justify-between items-center">
                <span className="text-gray-500">{linkLabel}:</span>
                <a href={extra.linkUrl} target="_blank" rel="noopener noreferrer" className="text-[#44abff] hover:underline font-bold flex items-center gap-1">
                  Acessar
                  <ExternalLink size={12} />
                </a>
              </div>
            )}
          </div>
        </div>
      )}

      {item.history && item.history.length > 0 && (
        <div className="space-y-3 pt-4 border-t border-[#e2e8f0]">
          <h4 className="text-xs font-bold text-[#0f1e36] uppercase tracking-wider">Histórico de Atendimento</h4>
          <div className="space-y-4">
            {item.history.map((hist, idx) => (
              <div key={hist.id} className="relative flex gap-3">
                <div className="flex flex-col items-center">
                  <div className="w-2 h-2 rounded-full bg-[#44abff] mt-1.5 shrink-0" />
                  {idx !== item.history!.length - 1 && <div className="w-0.5 h-full bg-gray-100 my-1" />}
                </div>
                <div className="pb-1">
                  <div className="text-xs font-bold text-[#0f1e36]">
                    {hist.userName} <span className="text-[#64748b] font-normal">({hist.userRole})</span>
                  </div>
                  <div className="text-[11px] text-[#64748b] font-medium">
                    {new Date(hist.createdAt).toLocaleString("pt-BR")}
                  </div>
                  <div className="mt-1 flex items-center gap-2">
                    <SubmissionStatusBadge status={hist.status} />
                    {hist.note && <span className="text-xs text-gray-600 bg-gray-50 px-2 py-1 rounded-md">{hist.note}</span>}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {item.message && (
        <div className="space-y-1.5">
          <h4 className="text-xs font-bold text-[#0f1e36] uppercase tracking-wider">Mensagem / Observação</h4>
          <div className="p-4 rounded-lg bg-gray-50 border border-[#e2e8f0] text-xs text-gray-700 whitespace-pre-line leading-relaxed">
            {item.message}
          </div>
        </div>
      )}

      {item.attachmentUrl && (
        <div className="p-3 bg-purple-50 border border-purple-200 rounded-lg flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-bold text-purple-900">
            <FileText size={16} className="text-purple-600" />
            <span>Currículo / Anexo</span>
          </div>
          <a
            href={item.attachmentUrl}
            target="_blank"
            rel="noopener noreferrer"
            download
            className="px-3 py-1.5 rounded-xl bg-purple-600 text-white text-xs font-bold hover:bg-purple-700 transition-colors flex items-center gap-1"
          >
            Download
            <ExternalLink size={12} />
          </a>
        </div>
      )}
    </>
  );
}
