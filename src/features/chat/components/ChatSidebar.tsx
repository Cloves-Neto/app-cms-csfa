import { MessageSquare, Plus, Search, SlidersHorizontal, Users } from "lucide-react";
import {
  PRESENCE_BADGE_MAP,
  type ChatConversationItem,
  type UserPresenceItem,
} from "../types/chat.types";

interface ChatSidebarProps {
  currentUserId: string;
  canCreateGroups: boolean;
  myPresence: UserPresenceItem | null;
  directory: UserPresenceItem[];
  presenceMap: Map<string, UserPresenceItem>;
  conversations: ChatConversationItem[];
  activeConversationId: string | null;
  tab: "chats" | "contacts";
  searchQuery: string;
  onTabChange: (t: "chats" | "contacts") => void;
  onSearchChange: (q: string) => void;
  onSelectConversation: (id: string) => void;
  onStartDirect: (userId: string) => void;
  onOpenPresenceModal: () => void;
  onOpenGroupModal: () => void;
}

export function ChatSidebar(props: ChatSidebarProps) {
  const myBadge = PRESENCE_BADGE_MAP[props.myPresence?.effectiveStatus || "ONLINE"];
  const q = props.searchQuery.trim().toLowerCase();

  const onlineUsers = props.directory.filter(
    (u) =>
      u.effectiveStatus !== "OFFLINE" &&
      (!q || u.name.toLowerCase().includes(q) || (u.jobTitle || u.role).toLowerCase().includes(q))
  );
  const offlineUsers = props.directory.filter(
    (u) =>
      u.effectiveStatus === "OFFLINE" &&
      (!q || u.name.toLowerCase().includes(q) || (u.jobTitle || u.role).toLowerCase().includes(q))
  );

  return (
    <aside className="w-full md:w-80 shrink-0 border-b md:border-b-0 md:border-r border-gray-200/80 flex flex-col bg-slate-50/50">
      {/* Cabeçalho estilo MSN com status próprio clicável */}
      <div className="p-3.5 border-b border-gray-200/80 bg-white space-y-3">
        <button
          type="button"
          onClick={props.onOpenPresenceModal}
          className="w-full p-2.5 rounded-2xl bg-slate-50 hover:bg-slate-100 border border-gray-200/80 flex items-center justify-between gap-2 text-left transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="relative shrink-0">
              <div className="w-9 h-9 rounded-xl bg-[#0f1e36] text-[#44abff] font-black text-xs flex items-center justify-center overflow-hidden">
                {props.myPresence?.avatarUrl ? (
                  <img src={props.myPresence.avatarUrl} alt="" className="w-full h-full object-cover" />
                ) : (
                  (props.myPresence?.name || "E").charAt(0)
                )}
              </div>
              <span className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full ring-2 ring-white ${myBadge.dotClass}`} />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-black text-[#0f1e36] truncate">{props.myPresence?.name || "Meu Status"}</p>
              <p className="text-[11px] font-semibold text-gray-500 truncate">
                {props.myPresence?.statusLabel || "Online"}
                {props.myPresence?.customMessage ? ` • ${props.myPresence.customMessage}` : ""}
              </p>
            </div>
          </div>
          <SlidersHorizontal size={14} className="text-gray-400 shrink-0" />
        </button>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => props.onTabChange("chats")}
            className={`flex-1 py-1.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer ${
              props.tab === "chats" ? "bg-[#0f1e36] text-white" : "bg-slate-100 text-gray-600"
            }`}
          >
            <MessageSquare size={13} /> Conversas
          </button>
          <button
            type="button"
            onClick={() => props.onTabChange("contacts")}
            className={`flex-1 py-1.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer ${
              props.tab === "contacts" ? "bg-[#0f1e36] text-white" : "bg-slate-100 text-gray-600"
            }`}
          >
            <Users size={13} /> Equipe ({onlineUsers.length})
          </button>
          {props.canCreateGroups && (
            <button
              type="button"
              onClick={props.onOpenGroupModal}
              title="Criar Grupo por Setor/Segmento"
              className="p-2 rounded-xl bg-[#44abff]/20 text-[#0f1e36] hover:bg-[#44abff]/30 cursor-pointer"
            >
              <Plus size={15} />
            </button>
          )}
        </div>

        <div className="relative">
          <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            value={props.searchQuery}
            onChange={(e) => props.onSearchChange(e.target.value)}
            placeholder="Buscar colega ou grupo..."
            className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-slate-50 border border-gray-200 text-xs text-[#0f1e36]"
          />
        </div>
      </div>

      {/* Lista de Conversas ou Lista MSN Online/Offline */}
      <div className="flex-1 overflow-y-auto p-2 space-y-1">
        {props.tab === "chats" ? (
          props.conversations.length === 0 ? (
            <p className="text-xs text-gray-400 text-center py-8 px-4">
              Nenhuma conversa iniciada. Clique em "Equipe" para chamar alguém online!
            </p>
          ) : (
            props.conversations.map((conv) => {
              const peer = !conv.isGroup
                ? conv.participants.find((p) => p.userId !== props.currentUserId)?.user
                : null;
              const title = conv.isGroup ? conv.title || "Grupo" : peer?.name || "Colaborador";
              if (q && !title.toLowerCase().includes(q)) return null;
              const peerPres = peer ? props.presenceMap.get(peer.id) : null;
              const dot = peerPres
                ? PRESENCE_BADGE_MAP[peerPres.effectiveStatus].dotClass
                : "bg-slate-300";

              return (
                <button
                  key={conv.id}
                  type="button"
                  onClick={() => props.onSelectConversation(conv.id)}
                  className={`w-full p-2.5 rounded-2xl text-left flex items-center gap-2.5 transition-colors cursor-pointer ${
                    props.activeConversationId === conv.id
                      ? "bg-[#0f1e36] text-white"
                      : "hover:bg-white text-[#0f1e36]"
                  }`}
                >
                  <div className="relative shrink-0">
                    <div className="w-9 h-9 rounded-xl bg-[#44abff]/20 text-[#0f1e36] font-black text-xs flex items-center justify-center overflow-hidden">
                      {conv.isGroup ? "#" : title.charAt(0)}
                    </div>
                    {!conv.isGroup && (
                      <span className={`absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full ring-2 ring-white ${dot}`} />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-xs font-bold truncate">{title}</span>
                      {conv.unreadCount > 0 && (
                        <span className="px-1.5 py-0.5 rounded-full bg-[#44abff] text-[#0f1e36] text-[10px] font-black">
                          {conv.unreadCount}
                        </span>
                      )}
                    </div>
                    <p className={`text-[11px] truncate ${props.activeConversationId === conv.id ? "text-slate-300" : "text-gray-500"}`}>
                      {peerPres && peerPres.effectiveStatus !== "OFFLINE"
                        ? peerPres.statusLabel
                        : conv.lastMessage?.content || (conv.lastMessage?.attachmentName ? `📎 ${conv.lastMessage.attachmentName}` : "Abrir conversa")}
                    </p>
                  </div>
                </button>
              );
            })
          )
        ) : (
          <div className="space-y-3 p-1">
            <div>
              <p className="px-2 pb-1 text-[10px] font-black uppercase text-emerald-600">
                Disponíveis / Ativos ({onlineUsers.length})
              </p>
              {onlineUsers.map((u) => (
                <button
                  key={u.userId}
                  type="button"
                  onClick={() => props.onStartDirect(u.userId)}
                  className="w-full p-2 rounded-xl hover:bg-white text-left flex items-center gap-2.5 cursor-pointer"
                >
                  <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${PRESENCE_BADGE_MAP[u.effectiveStatus].dotClass}`} />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold text-[#0f1e36] truncate">{u.name}</p>
                    <p className="text-[11px] text-gray-500 truncate">
                      {u.statusLabel} {u.customMessage ? `• ${u.customMessage}` : `• ${u.jobTitle || u.role}`}
                    </p>
                  </div>
                </button>
              ))}
            </div>
            <div>
              <p className="px-2 pb-1 text-[10px] font-black uppercase text-gray-400">
                Offline ({offlineUsers.length})
              </p>
              {offlineUsers.map((u) => (
                <button
                  key={u.userId}
                  type="button"
                  onClick={() => props.onStartDirect(u.userId)}
                  className="w-full p-2 rounded-xl hover:bg-white text-left flex items-center gap-2.5 opacity-70 cursor-pointer"
                >
                  <span className="w-2.5 h-2.5 rounded-full bg-slate-300 shrink-0" />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-gray-700 truncate">{u.name}</p>
                    <p className="text-[11px] text-gray-400 truncate">{u.jobTitle || u.role}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}
