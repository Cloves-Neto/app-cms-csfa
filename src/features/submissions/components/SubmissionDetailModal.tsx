import { Mail, MessageCircle, X } from "lucide-react";
import type { ContactSubmission, SubmissionStatus } from "../types/submission.types";
import { getWhatsAppLink } from "../utils/submission.helpers";
import { SubmissionStatusBadge, SubmissionTypeBadge } from "./SubmissionBadges";
import { SubmissionExtraInfo } from "./SubmissionExtraInfo";

interface SubmissionDetailModalProps {
  selectedItem: ContactSubmission | null;
  internalNotes: string;
  isUpdating: boolean;
  onInternalNotesChange: (notes: string) => void;
  onClose: () => void;
  onStatusClick: (status: SubmissionStatus) => void;
  onSaveNotes: () => void;
}

const STATUS_OPTIONS: Array<{ id: SubmissionStatus; label: string; color: string }> = [
  { id: "PENDING", label: "Pendente", color: "hover:bg-amber-50" },
  { id: "REVIEWED", label: "Em Análise", color: "hover:bg-blue-50" },
  { id: "CONTACTED", label: "Contatado", color: "hover:bg-emerald-50" },
  { id: "ARCHIVED", label: "Arquivado", color: "hover:bg-gray-100" },
];

export function SubmissionDetailModal({
  selectedItem,
  internalNotes,
  isUpdating,
  onInternalNotesChange,
  onClose,
  onStatusClick,
  onSaveNotes,
}: SubmissionDetailModalProps) {
  if (!selectedItem) return null;

  return (
    <div className="fixed inset-0 bg-[#0f1e36]/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl max-w-xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 shadow-2xl border border-[#e2e8f0] space-y-6 text-left animate-in fade-in zoom-in-95 duration-200">
        <div className="flex items-start justify-between gap-4 border-b border-[#e2e8f0] pb-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <SubmissionTypeBadge type={selectedItem.type} />
              <SubmissionStatusBadge status={selectedItem.status} />
            </div>
            <h3 className="text-lg font-black text-[#0f1e36]">{selectedItem.name}</h3>
            <p className="text-xs text-[#64748b]">
              Recebido em {new Date(selectedItem.createdAt).toLocaleString("pt-BR")}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-[#64748b] hover:text-[#0f1e36] hover:bg-gray-100 transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-gray-50 p-4 rounded-lg border border-[#e2e8f0] text-xs">
          <div>
            <span className="text-[#64748b] font-medium block">Telefone / WhatsApp</span>
            <span className="font-bold text-[#0f1e36]">{selectedItem.phone}</span>
          </div>
          <div>
            <span className="text-[#64748b] font-medium block">E-mail</span>
            <span className="font-bold text-[#0f1e36]">{selectedItem.email}</span>
          </div>
          {selectedItem.subject && (
            <div className="sm:col-span-2">
              <span className="text-[#64748b] font-medium block">Assunto / Interesse</span>
              <span className="font-bold text-[#0f1e36]">{selectedItem.subject}</span>
            </div>
          )}
        </div>

        <SubmissionExtraInfo item={selectedItem} />

        <div className="space-y-3 pt-2 border-t border-[#e2e8f0]">
          <h4 className="text-xs font-bold text-[#0f1e36] uppercase tracking-wider">
            Atualizar Status do Atendimento
          </h4>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {STATUS_OPTIONS.map((st) => (
              <button
                key={st.id}
                onClick={() => onStatusClick(st.id)}
                disabled={isUpdating}
                className={`py-2 px-3 rounded-xl text-xs font-bold border transition-all ${
                  selectedItem.status === st.id
                    ? "bg-[#0f1e36] text-white border-[#0f1e36]"
                    : `bg-white text-gray-600 border-gray-200 ${st.color}`
                }`}
              >
                {st.label}
              </button>
            ))}
          </div>

          <div className="space-y-1.5 pt-2">
            <label className="text-xs font-bold text-[#0f1e36]">Anotações Internas da Equipe</label>
            <textarea
              rows={3}
              value={internalNotes}
              onChange={(e) => onInternalNotesChange(e.target.value)}
              placeholder="Registre detalhes do contato (ex: Ligado dia 15/09, agendada visita para 18/09 com a secretaria)..."
              className="w-full text-xs p-3 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#44abff]/30 text-[#0f1e36]"
            />
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t border-[#e2e8f0]">
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <a
              href={getWhatsAppLink(selectedItem.phone, selectedItem.name)}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto px-4 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-md"
            >
              <MessageCircle size={14} />
              Chamar no WhatsApp
            </a>
            <a
              href={`mailto:${selectedItem.email}?subject=Colégio%20São%20Francisco%20de%20Assis`}
              className="w-full sm:w-auto px-4 py-2.5 rounded-lg bg-[#0f1e36] hover:bg-[#0f1e36]/90 text-white font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-md"
            >
              <Mail size={14} className="text-[#44abff]" />
              Responder E-mail
            </a>
          </div>
          <button
            onClick={onSaveNotes}
            disabled={isUpdating}
            className="w-full sm:w-auto px-6 py-2.5 rounded-lg bg-[#44abff] hover:bg-[#44abff]/90 text-[#0f1e36] font-black text-xs transition-colors shadow-md shadow-[#44abff]/20 disabled:opacity-50"
          >
            {isUpdating ? "Salvando..." : "Salvar Anotações"}
          </button>
        </div>
      </div>
    </div>
  );
}
