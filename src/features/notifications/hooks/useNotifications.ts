import { useState, useEffect, useCallback, useMemo, type FormEvent } from "react";
import { useAuth } from "@/features/auth";
import { userService, type UserService } from "@/features/users/services/user.service";
import {
  notificationService,
  type AppNotification,
  type NotificationService,
} from "../services/notification.service";

export type NotificationTab = "INBOX" | "SEND" | "HISTORY";
export type NotificationType = "INFO" | "WARNING" | "SUCCESS" | "DANGER";

export function useNotifications(
  service: NotificationService = notificationService,
  usersApi: UserService = userService
) {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<NotificationTab>("INBOX");
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [history, setHistory] = useState<AppNotification[]>([]);
  const [selectedNotification, setSelectedNotification] = useState<AppNotification | null>(null);
  const [readFilter, setReadFilter] = useState<"ALL" | "READ" | "UNREAD">("ALL");
  const [dateFilter, setDateFilter] = useState<string>("");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [usersList, setUsersList] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [type, setType] = useState<NotificationType>("INFO");
  const [targetUserId, setTargetUserId] = useState<string>("");
  const [targetRoles, setTargetRoles] = useState<string[]>([]);
  const [isSending, setIsSending] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [actionUrl, setActionUrl] = useState("");
  const [attachmentFile, setAttachmentFile] = useState<File | null>(null);

  const canSend =
    user?.role === "ADMIN" || user?.role === "COORDENACAO" || user?.role === "SECRETARIA";

  const loadInbox = useCallback(async () => {
    setIsLoading(true);
    const data = await service.getMyNotifications();
    setNotifications(data);
    setIsLoading(false);
  }, [service]);

  const loadHistory = useCallback(async () => {
    if (!canSend) return;
    setIsLoading(true);
    const data = await service.getHistory();
    setHistory(data);
    setIsLoading(false);
  }, [canSend, service]);

  const loadUsers = useCallback(async () => {
    if (!canSend) return;
    try {
      const data = await usersApi.getAll();
      setUsersList(data);
    } catch (e) {
      console.error(e);
    }
  }, [canSend, usersApi]);

  useEffect(() => {
    if (activeTab === "INBOX") loadInbox();
    if (activeTab === "HISTORY") loadHistory();
    if (activeTab === "SEND") loadUsers();
  }, [activeTab, loadInbox, loadHistory, loadUsers]);

  const filteredNotifications = useMemo(() => {
    return notifications.filter((n) => {
      if (readFilter === "READ" && !n.isRead) return false;
      if (readFilter === "UNREAD" && n.isRead) return false;
      if (dateFilter && new Date(n.createdAt).toISOString().split("T")[0] !== dateFilter) return false;
      if (searchQuery) {
        const lowerQ = searchQuery.toLowerCase();
        if (!n.title.toLowerCase().includes(lowerQ) && !n.message.toLowerCase().includes(lowerQ)) {
          return false;
        }
      }
      return true;
    });
  }, [notifications, readFilter, dateFilter, searchQuery]);

  const unreadCount = useMemo(() => notifications.filter((n) => !n.isRead).length, [notifications]);

  const handleMarkAsRead = async (id: string) => {
    await service.markAsRead(id);
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)));
  };

  const handleMarkAllRead = async () => {
    await service.markAllAsRead();
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
  };

  const handleOpenNotification = (item: AppNotification) => {
    setSelectedNotification(item);
    if (!item.isRead) handleMarkAsRead(item.id);
  };

  const toggleRole = (role: string) => {
    setTargetRoles((prev) => (prev.includes(role) ? prev.filter((x) => x !== role) : [...prev, role]));
  };

  const handleTargetUserChange = (val: string) => {
    setTargetUserId(val);
    if (val) setTargetRoles([]);
  };

  const handleClearTargets = () => {
    setTargetRoles([]);
    setTargetUserId("");
  };

  const handleSelectRole = (role: string) => {
    setTargetUserId("");
    toggleRole(role);
  };

  const handleSendNotification = async (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !message.trim()) return;
    try {
      setIsSending(true);
      const isGlobal = targetRoles.length === 0 && !targetUserId;
      const uploaded = attachmentFile ? await service.uploadAttachment(attachmentFile) : null;

      await service.send({
        title,
        message,
        type,
        targetUserId: targetUserId || null,
        targetRoles,
        isGlobal,
        actionUrl: actionUrl || undefined,
        attachmentUrl: uploaded?.url || undefined,
        attachmentType: uploaded?.type || undefined,
      });

      setStatusMessage("Notificação enviada com sucesso!");
      setTitle("");
      setMessage("");
      setTargetUserId("");
      setTargetRoles([]);
      setActionUrl("");
      setAttachmentFile(null);
      setTimeout(() => setStatusMessage(null), 4000);
    } catch {
      alert("Erro ao disparar notificação.");
    } finally {
      setIsSending(false);
    }
  };

  const handleDeleteSent = async (id: string) => {
    if (!confirm("Deseja realmente excluir esta notificação enviada?")) return;
    try {
      await service.delete(id);
      setHistory((prev) => prev.filter((n) => n.id !== id));
    } catch {
      alert("Erro ao excluir notificação.");
    }
  };

  const handleResend = (item: AppNotification) => {
    setTitle(item.title);
    setMessage(item.message);
    setType(item.type);
    setTargetUserId(item.isGlobal ? "" : item.targetUserId || "");
    setTargetRoles(item.isGlobal ? [] : item.targetRoles || []);
    setActionUrl(item.actionUrl || "");
    setActiveTab("SEND");
  };

  return {
    canSend,
    activeTab,
    setActiveTab,
    notifications,
    filteredNotifications,
    unreadCount,
    history,
    selectedNotification,
    setSelectedNotification,
    readFilter,
    setReadFilter,
    dateFilter,
    setDateFilter,
    searchQuery,
    setSearchQuery,
    usersList,
    isLoading,
    title,
    setTitle,
    message,
    setMessage,
    type,
    setType,
    targetUserId,
    setTargetUserId,
    targetRoles,
    setTargetRoles,
    toggleRole,
    handleTargetUserChange,
    handleClearTargets,
    handleSelectRole,
    isSending,
    statusMessage,
    actionUrl,
    setActionUrl,
    setAttachmentFile,
    handleMarkAllRead,
    handleOpenNotification,
    handleSendNotification,
    handleDeleteSent,
    handleResend,
  };
}
