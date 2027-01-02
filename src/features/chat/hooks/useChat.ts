import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import { useAuth } from "@/features/auth";
import { chatService, type ChatService } from "../services/chat.service";
import type {
  ChatConversationItem,
  ChatMessageItem,
  PresenceStatus,
  UserPresenceItem,
} from "../types/chat.types";

export function useChat(service: ChatService = chatService) {
  const { user } = useAuth();
  const canCreateGroups = ["ADMIN", "TI", "COORDENACAO"].includes(
    String(user?.role || "").toUpperCase()
  );

  const [myPresence, setMyPresence] = useState<UserPresenceItem | null>(null);
  const [directory, setDirectory] = useState<UserPresenceItem[]>([]);
  const [conversations, setConversations] = useState<ChatConversationItem[]>([]);
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessageItem[]>([]);
  const [typingUser, setTypingUser] = useState<string | null>(null);

  const [sidebarTab, setSidebarTab] = useState<"chats" | "contacts">("chats");
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSending, setIsSending] = useState(false);
  const [isPresenceModalOpen, setIsPresenceModalOpen] = useState(false);
  const [isGroupModalOpen, setIsGroupModalOpen] = useState(false);

  const activeConvRef = useRef<string | null>(null);
  activeConvRef.current = activeConversationId;
  const typingTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const loadOverview = useCallback(async () => {
    try {
      const [pres, convs] = await Promise.all([
        service.getPresenceDirectory(),
        service.listConversations(),
      ]);
      setMyPresence(pres.me);
      setDirectory(pres.users);
      setConversations(convs);
    } finally {
      setIsLoading(false);
    }
  }, [service]);

  useEffect(() => {
    void loadOverview();
  }, [loadOverview]);

  const selectConversation = useCallback(
    async (convId: string) => {
      setActiveConversationId(convId);
      setConversations((prev) =>
        prev.map((c) => (c.id === convId ? { ...c, unreadCount: 0 } : c))
      );
      try {
        const res = await service.getMessages(convId);
        setMessages(res.messages || []);
      } catch {
        setMessages([]);
      }
    },
    [service]
  );

  // Listeners de eventos SSE despachados pelo DashboardLayout
  useEffect(() => {
    const onChatMsg = (ev: Event) => {
      const detail = (ev as CustomEvent).detail as {
        conversationId: string;
        message: ChatMessageItem;
      };
      if (!detail?.message) return;

      if (activeConvRef.current === detail.conversationId) {
        setMessages((prev) =>
          prev.some((m) => m.id === detail.message.id) ? prev : [...prev, detail.message]
        );
        if (detail.message.senderId !== user?.id) {
          void service.markRead(detail.conversationId);
        }
      }

      setConversations((prev) => {
        const exists = prev.some((c) => c.id === detail.conversationId);
        if (!exists) {
          void service.listConversations().then(setConversations);
          return prev;
        }
        return prev
          .map((c) => {
            if (c.id !== detail.conversationId) return c;
            const isCurrent = activeConvRef.current === c.id;
            const isFromMe = detail.message.senderId === user?.id;
            return {
              ...c,
              lastMessage: detail.message,
              lastMessageAt: detail.message.createdAt,
              unreadCount: isCurrent || isFromMe ? 0 : (c.unreadCount || 0) + 1,
            };
          })
          .sort(
            (a, b) =>
              new Date(b.lastMessageAt).getTime() - new Date(a.lastMessageAt).getTime()
          );
      });
    };

    const onPresenceChanged = (ev: Event) => {
      const pres = (ev as CustomEvent).detail as UserPresenceItem;
      if (!pres?.userId) return;
      if (pres.userId === user?.id) {
        setMyPresence((prev) => (prev ? { ...prev, ...pres } : pres));
      } else {
        setDirectory((prev) => {
          const exists = prev.some((u) => u.userId === pres.userId);
          return exists
            ? prev.map((u) => (u.userId === pres.userId ? pres : u))
            : [...prev, pres];
        });
      }
    };

    const onTyping = (ev: Event) => {
      const detail = (ev as CustomEvent).detail as {
        conversationId: string;
        userName: string;
      };
      if (detail?.conversationId === activeConvRef.current) {
        setTypingUser(detail.userName);
        if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
        typingTimerRef.current = setTimeout(() => {
          setTypingUser(null);
          typingTimerRef.current = null;
        }, 2800);
      }
    };

    const onConvCreated = () => {
      void service.listConversations().then(setConversations);
    };

    const onSseReconnected = () => {
      void loadOverview();
      if (activeConvRef.current) {
        void service.getMessages(activeConvRef.current).then((res) => {
          setMessages(res.messages || []);
        });
      }
    };

    window.addEventListener("csfa:chat_message", onChatMsg);
    window.addEventListener("csfa:presence_changed", onPresenceChanged);
    window.addEventListener("csfa:chat_typing", onTyping);
    window.addEventListener("csfa:chat_conversation_created", onConvCreated);
    window.addEventListener("csfa:sse_reconnected", onSseReconnected);

    return () => {
      if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
      window.removeEventListener("csfa:chat_message", onChatMsg);
      window.removeEventListener("csfa:presence_changed", onPresenceChanged);
      window.removeEventListener("csfa:chat_typing", onTyping);
      window.removeEventListener("csfa:chat_conversation_created", onConvCreated);
      window.removeEventListener("csfa:sse_reconnected", onSseReconnected);
    };
  }, [service, user?.id, loadOverview]);

  const handleStartDirectChat = useCallback(
    async (targetUserId: string) => {
      const conv = await service.openDirectConversation(targetUserId);
      setConversations((prev) =>
        prev.some((c) => c.id === conv.id)
          ? prev
          : [{ ...conv, unreadCount: 0 }, ...prev]
      );
      setSidebarTab("chats");
      await selectConversation(conv.id);
    },
    [service, selectConversation]
  );

  const handleCreateGroup = useCallback(
    async (data: {
      title: string;
      description?: string | null;
      departmentTag?: string | null;
      participantIds: string[];
    }) => {
      const conv = await service.createGroupConversation(data);
      setConversations((prev) => [{ ...conv, unreadCount: 0 }, ...prev]);
      setIsGroupModalOpen(false);
      setSidebarTab("chats");
      await selectConversation(conv.id);
    },
    [service, selectConversation]
  );

  const handleSendMessage = useCallback(
    async (content: string, file?: File | null) => {
      if (!activeConversationId) return;
      if (!content.trim() && !file) return;

      setIsSending(true);
      try {
        let attachment: {
          url: string;
          originalName: string;
          mimetype: string;
          size: number;
        } | null = null;

        if (file) {
          attachment = await service.uploadAttachment(file);
        }

        const sent = await service.sendMessage(activeConversationId, {
          content: content.trim(),
          attachmentUrl: attachment?.url || null,
          attachmentName: attachment?.originalName || null,
          attachmentMime: attachment?.mimetype || null,
          attachmentSize: attachment?.size || null,
        });

        setMessages((prev) =>
          prev.some((m) => m.id === sent.id) ? prev : [...prev, sent]
        );
        setConversations((prev) =>
          prev
            .map((c) =>
              c.id === activeConversationId
                ? {
                    ...c,
                    lastMessage: sent,
                    lastMessageAt: sent.createdAt,
                    unreadCount: 0,
                  }
                : c
            )
            .sort(
              (a, b) =>
                new Date(b.lastMessageAt).getTime() - new Date(a.lastMessageAt).getTime()
            )
        );
      } finally {
        setIsSending(false);
      }
    },
    [activeConversationId, service]
  );

  const handleUpdatePresence = useCallback(
    async (payload: {
      manualStatus?: PresenceStatus;
      customMessage?: string | null;
      untilTime?: string | null;
      scheduledStatus?: PresenceStatus | null;
      scheduledMessage?: string | null;
      scheduledFrom?: string | null;
      scheduledUntil?: string | null;
      clearSchedule?: boolean;
    }) => {
      const updated = await service.updateMyPresence(payload);
      setMyPresence(updated);
      setIsPresenceModalOpen(false);
    },
    [service]
  );

  const activeConversation = useMemo(
    () => conversations.find((c) => c.id === activeConversationId) || null,
    [conversations, activeConversationId]
  );

  const presenceMap = useMemo(() => {
    const map = new Map<string, UserPresenceItem>();
    directory.forEach((u) => map.set(u.userId, u));
    if (myPresence) map.set(myPresence.userId, myPresence);
    return map;
  }, [directory, myPresence]);

  return {
    currentUserId: user?.id || "",
    canCreateGroups,
    myPresence,
    directory,
    presenceMap,
    conversations,
    activeConversation,
    activeConversationId,
    selectConversation,
    messages,
    typingUser,
    sidebarTab,
    setSidebarTab,
    searchQuery,
    setSearchQuery,
    isLoading,
    isSending,
    isPresenceModalOpen,
    setIsPresenceModalOpen,
    isGroupModalOpen,
    setIsGroupModalOpen,
    handleStartDirectChat,
    handleCreateGroup,
    handleSendMessage,
    handleUpdatePresence,
    notifyTyping: () => {
      if (activeConversationId) void service.sendTyping(activeConversationId);
    },
  };
}
