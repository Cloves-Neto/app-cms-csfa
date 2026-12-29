import type { MouseEvent } from "react";
import { Phone, Mail, MessageCircle, FileText, ExternalLink, Trash2, MoreVertical } from "lucide-react";
import type { ContactSubmission } from "../types/submission.types";
import { getWhatsAppLink, parseExtra } from "../utils/submission.helpers";
import { SubmissionStatusBadge, SubmissionTypeBadge } from "./SubmissionBadges";

interface SubmissionRowProps {
  item: ContactSubmission;
  onOpen: (item: ContactSubmission) => void;
  onDelete: (id: string, e: MouseEvent) => void;
}

export function SubmissionRow({ item, onOpen, onDelete }: SubmissionRowProps) {
  const extra = parseExtra(item.extraData);

  return (
    <div
      onClick={() => onOpen(item)}
      className="p-4 sm:p-5 hover:bg-gray-50/70 transition-colors cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-left"
    >
      <div className="flex items-start gap-3.5 min-w-0">
        <div className="shrink-0 mt-0.5">
          <SubmissionTypeBadge type={item.type} />
        </div>
        <div className="min-w-0 space-y-1">
          <div className="flex items-center gap-2 flex-wrap">
            <h4 className="font-bold text-xs text-[#0f1e36]">{item.name}</h4>
            {item.subject && (
              <span className="text-[11px] text-gray-500 font-medium truncate max-w-xs">
                · {item.subject}
              </span>
            )}
          </div>
          <div className="flex items-center gap-3 text-[11px] text-[#64748b] flex-wrap">
            <span className="flex items-center gap-1">
              <Phone size={11} className="text-[#64748b]" />
              {item.phone}
            </span>
            <span>•</span>
            <span className="flex items-center gap-1">
              <Mail size={11} className="text-[#64748b]" />
              {item.email}
            </span>
            {extra.studentName && (
              <>
                <span>•</span>
                <span className="text-emerald-700 font-semibold">Aluno: {extra.studentName}</span>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-3 shrink-0 justify-between sm:justify-end">
        <SubmissionStatusBadge status={item.status} />
        <div className="flex items-center gap-1">
          <a
            href={getWhatsAppLink(item.phone, item.name)}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="p-2 rounded-xl bg-emerald-50 text-emerald-700 hover:bg-emerald-100 transition-colors"
            title="Conversar no WhatsApp"
          >
            <MessageCircle size={14} />
          </a>
          <a
            href={`mailto:${item.email}?subject=Contato%20CSFA`}
            onClick={(e) => e.stopPropagation()}
            className="p-2 rounded-xl bg-blue-50 text-[#0f1e36] hover:bg-blue-100 transition-colors"
            title="Enviar E-mail"
          >
            <Mail size={14} className="text-[#44abff]" />
          </a>
          {item.attachmentUrl && (
            <a
              href={item.attachmentUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="p-2 rounded-xl bg-purple-50 text-purple-600 hover:bg-purple-100 transition-colors"
              title="Baixar Currículo / Anexo"
            >
              <FileText size={14} />
            </a>
          )}
          {extra.linkType && extra.linkUrl && (
            <a
              href={extra.linkUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="p-2 rounded-xl bg-indigo-50 text-indigo-600 hover:bg-indigo-100 transition-colors flex items-center gap-1 text-[11px] font-bold"
              title={`Abrir ${extra.linkType}`}
            >
              <ExternalLink size={14} />
            </a>
          )}
          <button
            onClick={(e) => onDelete(item.id, e)}
            className="p-2 rounded-xl text-red-400 hover:bg-red-50 hover:text-red-600 transition-colors"
            title="Remover"
          >
            <Trash2 size={14} />
          </button>

          <div className="relative group/menu">
            <button
              onClick={(e) => e.stopPropagation()}
              className="p-2 rounded-xl text-[#64748b] hover:bg-gray-50 hover:text-[#0f1e36] transition-colors"
              title="Ver Histórico Rápido"
            >
              <MoreVertical size={14} />
            </button>
            <div
              className="absolute right-0 top-full mt-1 w-64 bg-white border border-[#e2e8f0] rounded-lg shadow-xl opacity-0 invisible group-hover/menu:opacity-100 group-hover/menu:visible transition-all z-10 p-3 flex flex-col gap-2 cursor-default"
              onClick={(e) => e.stopPropagation()}
            >
              <h5 className="text-[11px] font-bold text-[#64748b] uppercase tracking-wider mb-1">Histórico Rápido</h5>
              {item.history && item.history.length > 0 ? (
                <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                  {item.history.slice(0, 3).map((h) => (
                    <div key={h.id} className="text-left border-b border-gray-50 pb-2 last:border-0 last:pb-0">
                      <div className="flex items-center justify-between mb-0.5">
                        <p className="text-[11px] font-bold text-[#0f1e36] truncate">{h.userName}</p>
                        <span className="text-[9px] text-[#64748b]">{new Date(h.createdAt).toLocaleDateString("pt-BR")}</span>
                      </div>
                      <p className="text-[11px] text-gray-500 italic line-clamp-2">{h.note || "Sem anotação"}</p>
                      <div className="mt-1">
                        <SubmissionStatusBadge status={h.status} />
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-[11px] text-[#64748b]">Nenhum histórico registrado.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
