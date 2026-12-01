import type { FormEvent } from "react";
import { Send } from "lucide-react";
import type { NotificationType } from "../hooks/useNotifications";
import { NotificationTargetSelector } from "./NotificationTargetSelector";

interface NotificationSendFormProps {
  title: string;
  onTitleChange: (v: string) => void;
  message: string;
  onMessageChange: (v: string) => void;
  type: NotificationType;
  onTypeChange: (v: NotificationType) => void;
  targetUserId: string;
  onTargetUserChange: (v: string) => void;
  targetRoles: string[];
  onClearTargets: () => void;
  onToggleRole: (role: string) => void;
  onClearUserAndSelectRole: (role: string) => void;
  usersList: any[];
  actionUrl: string;
  onActionUrlChange: (v: string) => void;
  onAttachmentChange: (file: File | null) => void;
  isSending: boolean;
  statusMessage: string | null;
  onSubmit: (e: FormEvent) => void;
}

const TYPE_OPTIONS: Array<{ id: NotificationType; label: string; color: string }> = [
  { id: "INFO", label: "Informativo", color: "border-blue-200 bg-blue-50 text-blue-800" },
  { id: "SUCCESS", label: "Sucesso", color: "border-emerald-200 bg-emerald-50 text-emerald-800" },
  { id: "WARNING", label: "Aviso/Alerta", color: "border-amber-200 bg-amber-50 text-amber-800" },
  { id: "DANGER", label: "Urgente", color: "border-red-200 bg-red-50 text-red-800" },
];

export function NotificationSendForm(props: NotificationSendFormProps) {
  return (
    <form onSubmit={props.onSubmit} className="max-w-2xl mx-auto space-y-4 text-left">
      {props.statusMessage && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-2xl font-bold">
          {props.statusMessage}
        </div>
      )}

      <NotificationTargetSelector
        targetUserId={props.targetUserId}
        onTargetUserChange={props.onTargetUserChange}
        targetRoles={props.targetRoles}
        onClearTargets={props.onClearTargets}
        onClearUserAndSelectRole={props.onClearUserAndSelectRole}
        usersList={props.usersList}
      />

      <div className="space-y-1.5">
        <label className="text-xs font-bold text-[#0f1e36]">Tipo de Aviso</label>
        <div className="grid grid-cols-4 gap-2">
          {TYPE_OPTIONS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => props.onTypeChange(t.id)}
              className={`p-2 rounded-xl text-xs font-bold border transition-all text-center ${
                props.type === t.id ? `${t.color} ring-2 ring-[#44abff]` : "border-gray-200 bg-white text-gray-500"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-bold text-[#0f1e36]">Título do Aviso</label>
        <input
          type="text"
          value={props.title}
          onChange={(e) => props.onTitleChange(e.target.value)}
          placeholder="Ex: Reunião Pedagógica Geral do Trimestre"
          required
          className="w-full text-xs p-3 rounded-2xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#44abff]/30 focus:border-[#44abff] text-[#0f1e36]"
        />
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-bold text-[#0f1e36]">Mensagem</label>
        <textarea
          value={props.message}
          onChange={(e) => props.onMessageChange(e.target.value)}
          placeholder="Digite o conteúdo detalhado da notificação..."
          rows={4}
          required
          className="w-full text-xs p-3 rounded-2xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#44abff]/30 focus:border-[#44abff] text-[#0f1e36]"
        />
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-bold text-[#0f1e36]">Link de Ação (Opcional)</label>
        <input
          type="url"
          id="actionUrl"
          value={props.actionUrl}
          onChange={(e) => props.onActionUrlChange(e.target.value)}
          placeholder="Ex: https://csfa.edu.br/documento"
          className="w-full text-xs p-3 rounded-2xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#44abff]/30 focus:border-[#44abff] text-[#0f1e36]"
        />
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-bold text-[#0f1e36]">Anexo (Imagem, PDF, DOC)</label>
        <input
          type="file"
          id="attachmentFile"
          accept="image/*,.pdf,.doc,.docx"
          onChange={(e) => props.onAttachmentChange(e.target.files?.[0] || null)}
          className="w-full text-xs p-2 rounded-2xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#44abff]/30 focus:border-[#44abff] text-[#0f1e36] bg-white file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-[#44abff]/10 file:text-[#44abff] hover:file:bg-[#44abff]/20"
        />
      </div>

      <div className="pt-2 flex justify-end">
        <button
          type="submit"
          disabled={props.isSending}
          className="px-6 py-2.5 rounded-2xl bg-[#0f1e36] text-white font-bold text-xs hover:bg-[#0f1e36]/90 transition-all shadow-md flex items-center gap-2"
        >
          <Send size={14} className="text-[#44abff]" />
          {props.isSending ? "Enviando..." : "Disparar Notificação"}
        </button>
      </div>
    </form>
  );
}
