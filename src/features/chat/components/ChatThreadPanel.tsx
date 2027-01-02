import { useEffect, useRef, useState, type FormEvent } from "react";
import { FileText, MessageCircle, Paperclip, Send, User, X } from "lucide-react";
import { UserProfileSummaryModal } from "@/features/profile";
import {
  PRESENCE_BADGE_MAP,
  type ChatConversationItem,
  type ChatMessageItem,
  type UserPresenceItem,
} from "../types/chat.types";

interface ChatThreadPanelProps {
  currentUserId: string;
  conversation: ChatConversationItem | null;
  messages: ChatMessageItem[];
  presenceMap: Map<string, UserPresenceItem>;
  typingUser: string | null;
  isSending: boolean;
  onSendMessage: (content: string, file?: File | null) => Promise<void>;
  onTyping: () => void;
}

export function ChatThreadPanel({
  currentUserId,
  conversation,
  messages,
  presenceMap,
  typingUser,
  isSending,
  onSendMessage,
  onTyping,
}: ChatThreadPanelProps) {
  const [text, setText] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [viewingProfileId, setViewingProfileId] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, conversation?.id]);

  if (!conversation) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 text-center bg-white">
        <div className="w-14 h-14 rounded-2xl bg-[#0f1e36]/5 text-[#44abff] flex items-center justify-center mb-3">
          <MessageCircle size={28} />
        </div>
        <h3 className="text-base font-black text-[#0f1e36]">Chat Interno CSFA</h3>
        <p className="text-xs text-gray-500 max-w-xs mt-1">
          Selecione uma conversa ou um colega na lista ao lado para enviar mensagens, documentos e ver o status em tempo real.
        </p>
      </div>
    );
  }

  const peer = !conversation.isGroup
    ? conversation.participants.find((p) => p.userId !== currentUserId)?.user
    : null;
  const peerPresence = peer ? presenceMap.get(peer.id) : null;
  const title = conversation.isGroup ? conversation.title || "Grupo" : peer?.name || "Colaborador";
  const badge = peerPresence ? PRESENCE_BADGE_MAP[peerPresence.effectiveStatus] : null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if ((!text.trim() && !file) || isSending) return;
    const currentText = text;
    const currentFile = file;
    setText("");
    setFile(null);
    await onSendMessage(currentText, currentFile);
  };

  return (
    <div className="flex-1 flex flex-col min-w-0 bg-white">
      {/* Header da conversa */}
      <div className="px-5 py-3.5 border-b border-gray-200/80 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-black text-[#0f1e36] truncate">{title}</h3>
            {conversation.departmentTag && (
              <span className="px-2 py-0.5 rounded-full bg-slate-100 text-[#0f1e36] text-[10px] font-bold">
                {conversation.departmentTag}
              </span>
            )}
            {badge && (
              <span className={`px-2 py-0.5 rounded-full border text-[10px] font-bold ${badge.badgeClass}`}>
                {peerPresence?.statusLabel}
              </span>
            )}
          </div>
          <p className="text-[11px] text-gray-500 truncate">
            {typingUser
              ? `${typingUser} está digitando...`
              : conversation.isGroup
                ? `${conversation.participants.length} participantes no grupo`
                : peerPresence?.customMessage || peer?.jobTitle || peer?.role || ""}
          </p>
        </div>

        {peer && (
          <button
            type="button"
            onClick={() => setViewingProfileId(peer.id)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-gray-200 bg-slate-50 hover:bg-slate-100 text-xs font-bold text-[#0f1e36] cursor-pointer shrink-0 transition-colors"
          >
            <User size={13} className="text-[#44abff]" />
            <span>Ver perfil</span>
          </button>
        )}
      </div>

      <UserProfileSummaryModal
        userId={viewingProfileId}
        onClose={() => setViewingProfileId(null)}
      />

      {/* Mensagens */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3 bg-slate-50/40">
        {messages.map((m) => {
          const isMine = m.senderId === currentUserId;
          const isImage = m.attachmentMime?.startsWith("image/");
          return (
            <div key={m.id} className={`flex ${isMine ? "justify-end" : "justify-start"}`}>
              <div
                className={`max-w-[78%] rounded-2xl px-3.5 py-2.5 text-xs space-y-1.5 shadow-2xs ${
                  isMine
                    ? "bg-[#0f1e36] text-white rounded-br-sm"
                    : "bg-white border border-gray-200/80 text-[#0f1e36] rounded-bl-sm"
                }`}
              >
                {conversation.isGroup && !isMine && (
                  <p className="text-[10px] font-black text-[#44abff]">{m.sender?.name}</p>
                )}
                {m.attachmentUrl && (
                  isImage ? (
                    <a href={m.attachmentUrl} target="_blank" rel="noreferrer">
                      <img src={m.attachmentUrl} alt={m.attachmentName || "Imagem"} className="max-h-52 rounded-xl object-cover" />
                    </a>
                  ) : (
                    <a
                      href={m.attachmentUrl}
                      target="_blank"
                      rel="noreferrer"
                      className={`flex items-center gap-2 p-2 rounded-xl border ${
                        isMine ? "border-white/20 bg-white/10 text-white" : "border-gray-200 bg-slate-50 text-[#0f1e36]"
                      }`}
                    >
                      <FileText size={15} className="text-[#44abff] shrink-0" />
                      <span className="truncate font-semibold underline">{m.attachmentName || "Abrir anexo"}</span>
                    </a>
                  )
                )}
                {m.content && <p className="whitespace-pre-wrap leading-relaxed">{m.content}</p>}
                <p className={`text-[10px] text-right tabular-nums ${isMine ? "text-slate-300" : "text-gray-400"}`}>
                  {new Date(m.createdAt).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}
                </p>
              </div>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>

      {/* Composer */}
      <form onSubmit={handleSubmit} className="p-3.5 border-t border-gray-200/80 bg-white space-y-2">
        {file && (
          <div className="flex items-center justify-between px-3 py-1.5 rounded-xl bg-slate-100 text-xs text-[#0f1e36]">
            <span className="truncate font-semibold">📎 {file.name}</span>
            <button type="button" onClick={() => setFile(null)} className="text-gray-500 hover:text-rose-600">
              <X size={14} />
            </button>
          </div>
        )}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="p-2.5 rounded-xl border border-gray-200 text-gray-500 hover:text-[#0f1e36] hover:bg-slate-50 cursor-pointer"
            title="Anexar imagem ou documento (PDF/Word)"
          >
            <Paperclip size={16} />
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="image/*,.pdf,.doc,.docx"
            className="hidden"
            onChange={(e) => {
              setFile(e.target.files?.[0] || null);
              e.target.value = "";
            }}
          />
          <input
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              onTyping();
            }}
            placeholder="Escreva sua mensagem..."
            className="flex-1 px-4 py-2.5 rounded-xl bg-slate-50 border border-gray-200 text-xs text-[#0f1e36] focus:outline-none focus:ring-2 focus:ring-[#44abff]/30"
          />
          <button
            type="submit"
            disabled={isSending || (!text.trim() && !file)}
            className="px-4 py-2.5 rounded-xl bg-[#0f1e36] text-white text-xs font-bold flex items-center gap-1.5 disabled:opacity-40 cursor-pointer"
          >
            <Send size={14} className="text-[#44abff]" />
            <span className="hidden sm:inline">Enviar</span>
          </button>
        </div>
      </form>
    </div>
  );
}
