export type PresenceStatus =
  | "ONLINE"
  | "BUSY"
  | "IN_MEETING"
  | "IN_CLASS"
  | "AWAY"
  | "APPEAR_OFFLINE"
  | "OFFLINE";

export interface UserPresenceItem {
  userId: string;
  name: string;
  email: string;
  role: string;
  jobTitle: string | null;
  customRoleName?: string | null;
  customRoleColor?: string | null;
  avatarUrl: string | null;
  isConnected: boolean;
  effectiveStatus: PresenceStatus;
  statusLabel: string;
  customMessage: string | null;
  activeWindowLabel: string | null;
  manualStatus: PresenceStatus;
  statusUntil: string | null;
  scheduledStatus: PresenceStatus | null;
  scheduledMessage: string | null;
  scheduledFrom: string | null;
  scheduledUntil: string | null;
  autoInClassStatus: boolean;
  lastSeenAt: string | null;
}

export interface ChatParticipantUser {
  id: string;
  name: string;
  firstName?: string | null;
  lastName?: string | null;
  email: string;
  role: string;
  jobTitle?: string | null;
  imageUrl?: string | null;
}

export interface ChatMessageItem {
  id: string;
  conversationId: string;
  senderId: string;
  content: string;
  attachmentUrl?: string | null;
  attachmentName?: string | null;
  attachmentMime?: string | null;
  attachmentSize?: number | null;
  createdAt: string;
  sender: ChatParticipantUser;
}

export interface ChatConversationItem {
  id: string;
  isGroup: boolean;
  title?: string | null;
  description?: string | null;
  departmentTag?: string | null;
  avatarColor?: string | null;
  lastMessageAt: string;
  unreadCount: number;
  lastMessage?: ChatMessageItem | null;
  participants: Array<{
    userId: string;
    isAdmin: boolean;
    lastReadAt: string;
    user: ChatParticipantUser;
  }>;
}

export const PRESENCE_BADGE_MAP: Record<
  PresenceStatus,
  { label: string; dotClass: string; badgeClass: string }
> = {
  ONLINE: {
    label: "Online",
    dotClass: "bg-emerald-500",
    badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  BUSY: {
    label: "Ocupado",
    dotClass: "bg-rose-500",
    badgeClass: "bg-rose-50 text-rose-700 border-rose-200",
  },
  IN_MEETING: {
    label: "Em reunião",
    dotClass: "bg-purple-600",
    badgeClass: "bg-purple-50 text-purple-700 border-purple-200",
  },
  IN_CLASS: {
    label: "Em aula",
    dotClass: "bg-[#44abff]",
    badgeClass: "bg-sky-50 text-sky-700 border-sky-200",
  },
  AWAY: {
    label: "Ausente",
    dotClass: "bg-amber-500",
    badgeClass: "bg-amber-50 text-amber-700 border-amber-200",
  },
  APPEAR_OFFLINE: {
    label: "Invisível",
    dotClass: "bg-slate-400",
    badgeClass: "bg-slate-100 text-slate-600 border-slate-200",
  },
  OFFLINE: {
    label: "Offline",
    dotClass: "bg-slate-300",
    badgeClass: "bg-slate-100 text-slate-500 border-slate-200",
  },
};
