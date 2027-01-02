import { useState, useEffect, useMemo } from "react";
import { Outlet, Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "@/features/auth";
import { envConfig } from "@/core/config/env.config";
import {
  notificationService,
  type AppNotification,
} from "@/features/notifications/services/notification.service";
import {
  LayoutDashboard,
  FileText,
  Users,
  Settings,
  HelpCircle,
  LogOut,
  Search,
  Bell,
  User,
  X,
  GraduationCap,
  ClipboardCheck,
  Calendar,
  Images,
  LayoutTemplate,
  Tag,
  Inbox,
  BookOpen,
  PanelLeftClose,
  PanelLeftOpen,
  Mail,
  MessageCircle,
  Globe,
  ArrowRight,
  Command,
  Menu,
} from "lucide-react";

type MenuGroupKey = "visao_geral" | "conteudo" | "operacao" | "administracao";

interface NavItem {
  label: string;
  path: string;
  icon: React.ReactNode;
  roles: string[];
  group: MenuGroupKey;
  moduleKey?: string;
  minLevel?: "view" | "editor" | "full";
}

const MENU_GROUPS: Array<{ key: MenuGroupKey; title: string }> = [
  { key: "visao_geral", title: "Visão Geral" },
  { key: "conteudo", title: "Conteúdo & Portal" },
  { key: "operacao", title: "Operação Escolar" },
  { key: "administracao", title: "Administração" },
];

const SIDEBAR_PIN_KEY = "csfa_sidebar_pinned";

export function DashboardLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const { logout, user, hasModuleAccess } = useAuth();

  // Responsive & pinned sidebar state
  const [isMobile, setIsMobile] = useState<boolean>(false);
  const [isHovered, setIsHovered] = useState<boolean>(false);
  const [isMobileOpen, setIsMobileOpen] = useState<boolean>(false);
  const [isPinned, setIsPinned] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(SIDEBAR_PIN_KEY);
      if (saved !== null) return saved === "true";
      return typeof window !== "undefined" ? window.innerWidth >= 1280 : true;
    } catch {
      return typeof window !== "undefined" ? window.innerWidth >= 1280 : true;
    }
  });

  // Command Palette (Ctrl + K) & Support Modal
  const [isCommandOpen, setIsCommandOpen] = useState<boolean>(false);
  const [commandQuery, setCommandQuery] = useState<string>("");
  const [isSupportOpen, setIsSupportOpen] = useState<boolean>(false);

  // Notifications, Chat unread & SSE state
  const [notificationsCount, setNotificationsCount] = useState<number>(0);
  const [unreadChatCount, setUnreadChatCount] = useState<number>(0);
  const [unreadNotifications, setUnreadNotifications] = useState<AppNotification[]>([]);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState<boolean>(false);
  const [toasts, setToasts] = useState<AppNotification[]>([]);

  const togglePin = () => {
    setIsPinned((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(SIDEBAR_PIN_KEY, String(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  // Monitor screen width (< 900px)
  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth < 900;
      setIsMobile(mobile);
      if (!mobile) {
        setIsMobileOpen(false);
      }
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Global keyboard shortcut: Ctrl+K / Cmd+K for Command Palette, Escape to close modals
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setIsCommandOpen((prev) => !prev);
        setCommandQuery("");
      } else if (e.key === "Escape") {
        setIsCommandOpen(false);
        setIsSupportOpen(false);
        setIsNotificationsOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Zera badge de chat não lido ao entrar na rota /dashboard/chat
  useEffect(() => {
    if (location.pathname.startsWith("/dashboard/chat")) {
      setUnreadChatCount(0);
    }
  }, [location.pathname]);

  // Fetch unread notifications & setup resilient SSE with auto-reconnect
  useEffect(() => {
    let active = true;
    let eventSource: EventSource | null = null;
    let reconnectTimer: ReturnType<typeof setTimeout> | null = null;
    let reconnectAttempt = 0;
    let hasConnectedOnce = false;

    const connectSse = () => {
      if (!active || !user?.id) return;

      eventSource?.close();
      eventSource = new EventSource(`${envConfig.api.baseURL}/notifications/stream`, {
        withCredentials: true,
      });

      eventSource.onopen = () => {
        if (!active) return;
        const isReconnect = hasConnectedOnce;
        hasConnectedOnce = true;
        reconnectAttempt = 0;
        window.dispatchEvent(
          new CustomEvent("csfa:sse_status", { detail: { status: "connected" } })
        );
        if (isReconnect) {
          window.dispatchEvent(new CustomEvent("csfa:sse_reconnected"));
        }
      };

      eventSource.onmessage = (event) => {
        if (!active) return;
        try {
          const payload = JSON.parse(event.data);

          // Multiplexação SSE: Chat, Presença e Grade Horária
          if (payload?.type === "chat_message") {
            window.dispatchEvent(new CustomEvent("csfa:chat_message", { detail: payload }));
            if (
              payload.message?.senderId &&
              payload.message.senderId !== user.id &&
              !window.location.pathname.startsWith("/dashboard/chat")
            ) {
              setUnreadChatCount((prev) => prev + 1);
            }
            return;
          }
          if (payload?.type === "presence_changed") {
            window.dispatchEvent(
              new CustomEvent("csfa:presence_changed", { detail: payload.presence })
            );
            return;
          }
          if (payload?.type === "chat_typing") {
            window.dispatchEvent(new CustomEvent("csfa:chat_typing", { detail: payload }));
            return;
          }
          if (payload?.type === "chat_conversation_created") {
            window.dispatchEvent(
              new CustomEvent("csfa:chat_conversation_created", { detail: payload })
            );
            return;
          }
          if (payload?.type === "schedule_updated") {
            window.dispatchEvent(new CustomEvent("csfa:schedule_updated", { detail: payload }));
            return;
          }
          if (payload?.type === "chat_read") {
            window.dispatchEvent(new CustomEvent("csfa:chat_read", { detail: payload }));
            return;
          }

          const newNotif: AppNotification = payload;
          if (!newNotif?.title) return;
          setNotificationsCount((prev) => prev + 1);
          setUnreadNotifications((prev) => [
            newNotif,
            ...prev.filter((n) => n.id !== newNotif.id),
          ]);
          setToasts((prev) => [...prev, newNotif]);
        } catch (e) {
          console.error("SSE Parse error", e);
        }
      };

      eventSource.onerror = () => {
        if (!active) return;
        eventSource?.close();
        eventSource = null;
        window.dispatchEvent(
          new CustomEvent("csfa:sse_status", { detail: { status: "reconnecting" } })
        );
        const delayMs = Math.min(2000 * Math.pow(2, reconnectAttempt), 15000);
        reconnectAttempt += 1;
        reconnectTimer = setTimeout(() => {
          connectSse();
        }, delayMs);
      };
    };

    const setupNotifications = async () => {
      const res = await notificationService.getMyNotifications();
      if (!active) return;

      const unread = res.filter((n) => !n.isRead);
      setUnreadNotifications(unread);
      setNotificationsCount(unread.length);

      connectSse();
    };

    setupNotifications();

    return () => {
      active = false;
      if (reconnectTimer) clearTimeout(reconnectTimer);
      if (eventSource) {
        eventSource.close();
      }
    };
  }, [user?.id]);

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const handleNotificationItemClick = async (notif: AppNotification) => {
    try {
      await notificationService.markAsRead(notif.id);
    } catch (e) {
      console.error("Erro ao marcar notificação como lida", e);
    }
    setUnreadNotifications((prev) => prev.filter((n) => n.id !== notif.id));
    setToasts((prev) => prev.filter((t) => t.id !== notif.id));
    setNotificationsCount((prev) => Math.max(0, prev - 1));
    setIsNotificationsOpen(false);
    navigate("/dashboard/notificacoes");
  };

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  const userRole = (user?.role || "ADMIN").toUpperCase();

  // Semantic 4-group navigation items with distinct icons
  const allMenuItems: NavItem[] = useMemo(
    () => [
      {
        label: "Dashboard",
        path: "/dashboard",
        icon: <LayoutDashboard size={19} />,
        roles: ["ADMIN", "COORDENACAO", "SECRETARIA", "MARKETING", "PROFESSOR", "TI"],
        group: "visao_geral",
      },
      {
        label: "Chat & Equipe",
        path: "/dashboard/chat",
        icon: <MessageCircle size={19} />,
        roles: ["ADMIN", "COORDENACAO", "SECRETARIA", "MARKETING", "PROFESSOR", "TI"],
        moduleKey: "chat",
        minLevel: "view",
        group: "visao_geral",
      },
      {
        label: "Perfis & Ramais",
        path: "/dashboard/perfis",
        icon: <Users size={19} />,
        roles: ["ADMIN", "COORDENACAO", "SECRETARIA", "MARKETING", "PROFESSOR", "TI"],
        group: "visao_geral",
      },
      {
        label: "Notificações",
        path: "/dashboard/notificacoes",
        icon: <Bell size={19} />,
        roles: ["ADMIN", "COORDENACAO", "SECRETARIA", "MARKETING", "PROFESSOR", "TI"],
        group: "visao_geral",
      },
      {
        label: userRole === "PROFESSOR" ? "Minhas Postagens" : "Postagens",
        path: "/dashboard/posts",
        icon: <FileText size={19} />,
        roles: ["ADMIN", "COORDENACAO", "MARKETING", "PROFESSOR", "TI"],
        moduleKey: "posts",
        minLevel: "editor",
        group: "conteudo",
      },
      {
        label: "Fila de Revisão",
        path: "/dashboard/revisao",
        icon: <ClipboardCheck size={19} />,
        roles: ["ADMIN", "COORDENACAO", "TI"],
        moduleKey: "posts",
        minLevel: "full",
        group: "conteudo",
      },
      {
        label: "Galeria de Fotos",
        path: "/dashboard/galeria",
        icon: <Images size={19} />,
        roles: ["ADMIN", "COORDENACAO", "MARKETING", "PROFESSOR", "TI"],
        moduleKey: "posts",
        minLevel: "editor",
        group: "conteudo",
      },
      {
        label: "Provas",
        path: "/dashboard/provas",
        icon: <ClipboardCheck size={19} />,
        roles: ["ADMIN", "COORDENACAO", "PROFESSOR", "TI"],
        moduleKey: "exams",
        minLevel: "view",
        group: "conteudo",
      },
      {
        label: "Questões",
        path: "/dashboard/questoes",
        icon: <FileText size={19} />,
        roles: ["ADMIN", "COORDENACAO", "PROFESSOR", "TI"],
        moduleKey: "questions",
        minLevel: "view",
        group: "conteudo",
      },
      {
        label: "Banners Portal",
        path: "/dashboard/banners",
        icon: <LayoutTemplate size={19} />,
        roles: ["ADMIN", "COORDENACAO", "MARKETING", "TI"],
        moduleKey: "banners",
        minLevel: "view",
        group: "conteudo",
      },
      {
        label: "Tags & Categorias",
        path: "/dashboard/tags",
        icon: <Tag size={19} />,
        roles: ["ADMIN", "COORDENACAO", "MARKETING", "TI"],
        moduleKey: "tags",
        minLevel: "view",
        group: "conteudo",
      },
      {
        label: "Atendimento & Contatos",
        path: "/dashboard/atendimento",
        icon: <Inbox size={19} />,
        roles: ["ADMIN", "COORDENACAO", "SECRETARIA", "TI"],
        moduleKey: "submissions",
        minLevel: "view",
        group: "operacao",
      },
      {
        label: userRole === "PROFESSOR" ? "Meu Quadro de Aulas" : "Grades & Quadro",
        path: "/dashboard/grade",
        icon: <GraduationCap size={19} />,
        roles: ["ADMIN", "COORDENACAO", "SECRETARIA", "PROFESSOR", "TI"],
        moduleKey: "timetable",
        minLevel: "view",
        group: "operacao",
      },
      {
        label: "Agenda Escolar",
        path: "/dashboard/agenda",
        icon: <Calendar size={19} />,
        roles: ["ADMIN", "COORDENACAO", "SECRETARIA", "MARKETING", "TI"],
        moduleKey: "agenda",
        minLevel: "view",
        group: "operacao",
      },
      {
        label: "Materiais",
        path: "/dashboard/materiais",
        icon: <BookOpen size={19} />,
        roles: ["ADMIN", "COORDENACAO", "SECRETARIA", "TI"],
        moduleKey: "materials",
        minLevel: "view",
        group: "operacao",
      },
      {
        label: userRole === "COORDENACAO" ? "Meus Professores" : "Usuários",
        path: "/dashboard/usuarios",
        icon: <Users size={19} />,
        roles: ["ADMIN", "TI", "COORDENACAO"],
        moduleKey: "users",
        minLevel: "view",
        group: "administracao",
      },
      {
        label: "Logs de Auditoria",
        path: "/dashboard/logs",
        icon: <Settings size={19} />,
        roles: ["ADMIN", "TI"],
        moduleKey: "logs",
        minLevel: "view",
        group: "administracao",
      },
    ],
    [userRole]
  );

  const menuItems = useMemo(
    () =>
      allMenuItems.filter((item) =>
        item.moduleKey
          ? hasModuleAccess(item.moduleKey, item.minLevel || "view")
          : item.roles.includes(userRole)
      ),
    [allMenuItems, hasModuleAccess, userRole]
  );

  const filteredCommandItems = useMemo(() => {
    const q = commandQuery.trim().toLowerCase();
    if (!q) return menuItems;
    return menuItems.filter(
      (item) =>
        item.label.toLowerCase().includes(q) || item.path.toLowerCase().includes(q)
    );
  }, [commandQuery, menuItems]);

  const getPageTitle = () => {
    const current = menuItems.find((item) => {
      if (item.path === "/dashboard") return location.pathname === "/dashboard";
      return location.pathname.startsWith(item.path);
    });
    return current ? current.label : "Dashboard";
  };

  const isSidebarExpanded = isMobile ? isMobileOpen : isPinned || isHovered;

  return (
    <div className="min-h-screen bg-[#f4f6f9] flex font-sans text-[#0f1e36] antialiased selection:bg-[#44abff]/20">
      {/* Mobile Backdrop Overlay */}
      {isMobile && isMobileOpen && (
        <div
          onClick={() => setIsMobileOpen(false)}
          className="fixed inset-0 bg-[#0f1e36]/40 backdrop-blur-xs z-40 transition-opacity duration-300"
          aria-hidden="true"
        />
      )}

      {/* SIDEBAR */}
      <aside
        onMouseEnter={() => !isMobile && !isPinned && setIsHovered(true)}
        onMouseLeave={() => !isMobile && !isPinned && setIsHovered(false)}
        className={`fixed top-0 left-0 bottom-0 z-50 bg-white border-r border-[#e2e8f0] flex flex-col justify-between transition-all duration-300 ease-in-out shadow-[4px_0_24px_rgba(15,30,54,0.04)] ${
          isSidebarExpanded
            ? "w-64"
            : isMobile
              ? "-translate-x-full w-64"
              : "w-[76px]"
        } ${isMobile && isMobileOpen ? "translate-x-0" : ""}`}
      >
        {/* TOPO DA SIDEBAR: LOGO + PIN/COLLAPSE */}
        <div className="h-[72px] flex items-center px-4 border-b border-slate-100 justify-between shrink-0">
          <button
            type="button"
            onClick={() => {
              if (isMobile) setIsMobileOpen(!isMobileOpen);
              else navigate("/dashboard");
            }}
            className="flex items-center gap-3 text-left group min-w-0 cursor-pointer"
            title="Colégio São Francisco de Assis"
          >
            <div className="w-10 h-10 rounded-lg bg-[#0f1e36] text-white flex items-center justify-center font-bold shadow-sm shadow-[#0f1e36]/15 group-hover:scale-105 transition-transform shrink-0 border border-[#44abff]/30 relative overflow-hidden">
              <img
                src="/logo-white.svg"
                alt="CSFA Logo"
                className="w-7 h-7 object-contain"
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                }}
              />
              <GraduationCap
                size={20}
                className="text-[#44abff] hidden [img[style*='display: none']~&]:block"
              />
            </div>

            <div
              className={`overflow-hidden transition-all duration-200 ${
                isSidebarExpanded ? "opacity-100 w-auto" : "opacity-0 w-0"
              }`}
            >
              <span className="font-black text-base tracking-tight text-[#0f1e36] whitespace-nowrap block leading-none">
                CSFA
              </span>
              <span className="text-[11px] font-semibold text-[#64748b] block mt-0.5 whitespace-nowrap">
                Painel CMS
              </span>
            </div>
          </button>

          {/* Desktop Pin/Unpin Toggle */}
          {!isMobile && isSidebarExpanded && (
            <button
              type="button"
              onClick={togglePin}
              className="p-1.5 rounded-xl text-[#64748b] hover:text-[#0f1e36] hover:bg-slate-100 transition-colors shrink-0 cursor-pointer"
              title={isPinned ? "Recolher menu lateral" : "Fixar menu lateral aberto"}
              aria-label={isPinned ? "Recolher menu lateral" : "Fixar menu lateral aberto"}
            >
              {isPinned ? <PanelLeftClose size={18} /> : <PanelLeftOpen size={18} />}
            </button>
          )}

          {/* Mobile Close Button */}
          {isMobile && isMobileOpen && (
            <button
              type="button"
              onClick={() => setIsMobileOpen(false)}
              className="p-1.5 rounded-xl text-[#64748b] hover:text-[#0f1e36] hover:bg-slate-100 transition-colors shrink-0 cursor-pointer"
              aria-label="Fechar menu"
            >
              <X size={20} />
            </button>
          )}
        </div>

        {/* LINKS DE NAVEGAÇÃO AGRUPADOS */}
        <nav
          aria-label="Menu principal"
          className="flex-1 py-4 px-3 space-y-5 overflow-y-auto"
        >
          {MENU_GROUPS.map((group) => {
            const items = menuItems.filter((i) => i.group === group.key);
            if (items.length === 0) return null;

            return (
              <div key={group.key} className="space-y-1">
                {isSidebarExpanded ? (
                  <p className="px-3 pb-1 text-[11px] font-bold uppercase tracking-wider text-[#64748b]">
                    {group.title}
                  </p>
                ) : (
                  <div className="mx-2 my-2 border-t border-slate-100" aria-hidden="true" />
                )}

                {items.map((item) => {
                  const isActive =
                    item.path === "/dashboard"
                      ? location.pathname === "/dashboard"
                      : location.pathname.startsWith(item.path);

                  return (
                    <Link
                      key={item.path}
                      to={item.path}
                      onClick={() => isMobile && setIsMobileOpen(false)}
                      className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 group relative ${
                        isActive
                          ? "bg-[#0f1e36] text-white shadow-sm shadow-[#0f1e36]/15 font-semibold"
                          : "text-[#475569] hover:bg-[#44abff]/10 hover:text-[#0f1e36]"
                      }`}
                      title={!isSidebarExpanded ? item.label : undefined}
                    >
                      <div
                        className={`shrink-0 flex items-center justify-center ${
                          isActive
                            ? "text-[#44abff]"
                            : "text-[#64748b] group-hover:text-[#0f1e36]"
                        }`}
                      >
                        {item.icon}
                      </div>

                      <span
                        className={`text-sm whitespace-nowrap transition-all duration-200 overflow-hidden flex-1 ${
                          isSidebarExpanded ? "opacity-100 w-auto" : "opacity-0 w-0"
                        }`}
                      >
                        {item.label}
                      </span>

                      {item.path === "/dashboard/notificacoes" &&
                        notificationsCount > 0 &&
                        isSidebarExpanded && (
                          <span className="px-2 py-0.5 text-[11px] font-bold rounded-full bg-[#44abff]/20 text-[#0f1e36] tabular-nums">
                            {notificationsCount}
                          </span>
                        )}

                      {item.path === "/dashboard/chat" &&
                        unreadChatCount > 0 &&
                        isSidebarExpanded && (
                          <span className="px-2 py-0.5 text-[11px] font-bold rounded-full bg-emerald-500 text-white tabular-nums">
                            {unreadChatCount}
                          </span>
                        )}

                      {!isSidebarExpanded && !isMobile && (
                        <div className="absolute left-full ml-3 px-2.5 py-1.5 bg-[#0f1e36] text-white text-xs font-medium rounded-xl opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity z-50 whitespace-nowrap shadow-lg">
                          {item.label}
                        </div>
                      )}
                    </Link>
                  );
                })}
              </div>
            );
          })}
        </nav>

        {/* RODAPÉ DA SIDEBAR */}
        <div className="p-3 border-t border-slate-100 space-y-1 bg-slate-50/60 shrink-0">
          <button
            type="button"
            onClick={() => {
              if (isMobile) setIsMobileOpen(false);
              setIsSupportOpen(true);
            }}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-[#475569] hover:bg-[#44abff]/10 hover:text-[#0f1e36] transition-colors group relative cursor-pointer"
            title={!isSidebarExpanded ? "Suporte" : undefined}
          >
            <HelpCircle size={19} className="shrink-0 text-[#64748b] group-hover:text-[#0f1e36]" />
            <span
              className={`whitespace-nowrap transition-all duration-200 overflow-hidden ${
                isSidebarExpanded ? "opacity-100 w-auto" : "opacity-0 w-0"
              }`}
            >
              Suporte
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              if (isMobile) setIsMobileOpen(false);
              handleLogout();
            }}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-rose-600 hover:bg-rose-50 hover:text-rose-700 transition-colors group relative cursor-pointer"
            title={!isSidebarExpanded ? "Sair" : undefined}
          >
            <LogOut size={19} className="shrink-0" />
            <span
              className={`whitespace-nowrap transition-all duration-200 overflow-hidden ${
                isSidebarExpanded ? "opacity-100 w-auto" : "opacity-0 w-0"
              }`}
            >
              Sair
            </span>
          </button>
        </div>
      </aside>

      {/* ÁREA DE CONTEÚDO PRINCIPAL */}
      <div
        className={`flex-1 flex flex-col min-w-0 min-h-screen min-[900px]:h-screen min-[900px]:overflow-hidden transition-all duration-300 ${
          isPinned ? "min-[900px]:pl-64" : "min-[900px]:pl-[76px]"
        }`}
      >
        {/* HEADER SUPERIOR */}
        <header className="shrink-0 z-30 bg-[#f4f6f9]/90 backdrop-blur-md border-b border-[#e2e8f0] py-2 px-4 sm:px-6 min-[900px]:px-6">
          <div className="max-w-7xl w-full mx-auto flex items-center justify-between gap-4">
            {/* Esquerda: Mobile Toggle + Título */}
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setIsMobileOpen(!isMobileOpen)}
                className="min-[900px]:hidden w-9 h-9 rounded-lg bg-[#0f1e36] text-[#44abff] flex items-center justify-center shrink-0 shadow-xs hover:bg-[#0f1e36]/90 transition-colors border border-[#44abff]/30 p-1.5 cursor-pointer"
                aria-label="Abrir menu lateral"
              >
                <img src="/logo-white.svg" alt="CSFA Logo" className="w-full h-full object-contain" />
              </button>

              <div className="min-w-0">
                <h1 className="text-lg sm:text-xl font-black tracking-tight text-[#0f1e36] truncate leading-tight">
                  {getPageTitle()}
                </h1>
                <p className="text-xs font-medium text-[#64748b] hidden sm:block truncate">
                  Colégio São Francisco de Assis — Painel Administrativo
                </p>
              </div>
            </div>

            {/* Centro-Direita: Gatilho Command Palette (Ctrl + K) */}
            <button
              type="button"
              onClick={() => {
                setCommandQuery("");
                setIsCommandOpen(true);
              }}
              className="hidden md:flex items-center justify-between gap-3 w-52 lg:w-64 xl:w-80 bg-white hover:bg-slate-50 text-xs text-[#64748b] px-3.5 py-2 rounded-lg border border-[#e2e8f0] shadow-xs transition-all cursor-pointer shrink-0"
              aria-label="Abrir busca rápida de módulos (Ctrl+K)"
            >
              <span className="flex items-center gap-2 truncate">
                <Search size={15} className="text-[#64748b] shrink-0" />
                <span>Buscar módulos ou atalhos...</span>
              </span>
              <kbd className="inline-flex items-center gap-0.5 px-2 py-0.5 text-[11px] font-semibold text-[#64748b] bg-slate-100 rounded-lg border border-slate-200">
                Ctrl K
              </kbd>
            </button>

            {/* Direita: Busca Mobile + Notificações + Perfil */}
            <div className="flex items-center gap-2.5 sm:gap-3">
              <button
                type="button"
                onClick={() => {
                  setCommandQuery("");
                  setIsCommandOpen(true);
                }}
                className="md:hidden w-9 h-9 rounded-full bg-white border border-[#e2e8f0] flex items-center justify-center text-[#0f1e36] hover:text-[#44abff] transition-colors cursor-pointer"
                aria-label="Busca rápida"
              >
                <Search size={16} />
              </button>

              {/* Notificações */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
                  className="relative w-9 h-9 rounded-full bg-white border border-[#e2e8f0] shadow-xs flex items-center justify-center text-[#0f1e36] hover:text-[#2993ed] hover:bg-slate-50 transition-colors shrink-0 cursor-pointer"
                  aria-label="Central de Notificações"
                >
                  <Bell size={17} />
                  {notificationsCount > 0 && (
                    <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 rounded-full bg-[#44abff] ring-2 ring-white" />
                  )}
                </button>

                {isNotificationsOpen && (
                  <>
                    <div
                      className="fixed inset-0 z-40"
                      onClick={() => setIsNotificationsOpen(false)}
                    />
                    <div className="absolute top-full right-0 mt-2 w-[320px] sm:w-[380px] bg-white rounded-xl shadow-xl border border-[#e2e8f0] z-50 overflow-hidden flex flex-col">
                      <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/60">
                        <h2 className="text-sm font-bold text-[#0f1e36]">Notificações</h2>
                        {notificationsCount > 0 && (
                          <span className="text-xs font-bold text-[#00629e] bg-[#44abff]/15 px-2.5 py-0.5 rounded-full tabular-nums">
                            {notificationsCount} novas
                          </span>
                        )}
                      </div>

                      <div className="overflow-y-auto max-h-[40vh] min-h-[150px] p-2.5 flex flex-col">
                        {unreadNotifications.length === 0 &&
                        toasts.length === 0 &&
                        notificationsCount === 0 ? (
                          <div className="flex-1 flex flex-col items-center justify-center py-6 text-center">
                            <div className="w-12 h-12 bg-slate-100 rounded-lg flex items-center justify-center text-[#64748b] mb-3">
                              <Bell size={20} />
                            </div>
                            <p className="text-sm font-bold text-[#0f1e36] mb-1">
                              Tudo tranquilo por aqui
                            </p>
                            <p className="text-xs text-[#64748b]">
                              Você não possui novas notificações no momento.
                            </p>
                          </div>
                        ) : (
                          <div className="space-y-1.5">
                            {unreadNotifications.map((t) => (
                              <button
                                type="button"
                                key={t.id}
                                onClick={() => handleNotificationItemClick(t)}
                                className="w-full text-left p-3 bg-slate-50 rounded-lg border border-transparent hover:border-[#e2e8f0] hover:bg-slate-100/70 cursor-pointer transition-colors flex gap-3"
                              >
                                <div className="w-8 h-8 rounded-full bg-[#0f1e36] text-white flex items-center justify-center shrink-0">
                                  <Bell size={14} className="text-[#44abff]" />
                                </div>
                                <div className="min-w-0 flex-1">
                                  <p className="text-xs font-bold text-[#0f1e36] truncate">
                                    {t.title}
                                  </p>
                                  <p className="text-xs text-[#64748b] line-clamp-2 mt-0.5">
                                    {t.message}
                                  </p>
                                  <p className="text-[11px] font-medium text-[#64748b] mt-1 tabular-nums">
                                    {new Date(t.createdAt).toLocaleTimeString([], {
                                      hour: "2-digit",
                                      minute: "2-digit",
                                    })}
                                  </p>
                                </div>
                              </button>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="p-3 border-t border-slate-100 bg-white">
                        <button
                          type="button"
                          onClick={() => {
                            setIsNotificationsOpen(false);
                            navigate("/dashboard/notificacoes");
                          }}
                          className="w-full py-2.5 bg-slate-100 hover:bg-slate-200/80 text-[#0f1e36] text-xs font-bold rounded-xl transition-colors cursor-pointer"
                        >
                          Acessar Central Completa
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </div>

              {/* Perfil (clicável -> /dashboard/perfil) */}
              <Link
                to="/dashboard/perfil"
                className="flex items-center gap-2 p-1 pr-3 bg-white hover:bg-slate-50 border border-[#e2e8f0] shadow-xs rounded-full shrink-0 transition-colors"
                title="Configurar Meu Perfil"
              >
                <div className="w-7 h-7 rounded-full bg-[#0f1e36] text-[#44abff] flex items-center justify-center font-bold text-xs border border-[#44abff]/20 overflow-hidden">
                  {user?.imageUrl ? (
                    <img src={user.imageUrl} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <User size={14} />
                  )}
                </div>
                <span className="hidden sm:inline text-xs font-bold text-[#0f1e36]">
                  {user?.firstName
                    ? `${user.firstName} ${user.lastName ?? ""}`.trim()
                    : "Meu Perfil"}
                </span>
              </Link>
            </div>
          </div>
        </header>

        {/* OUTLET (viewport-fit sem scroll no desktop >= 900px; scroll livre + pb-20 no mobile) */}
        <main className="flex-1 overflow-y-auto min-[900px]:overflow-hidden flex flex-col p-4 pb-20 sm:p-5 sm:pb-20 min-[900px]:px-6 min-[900px]:py-3 min-[900px]:pb-3 max-w-7xl w-full mx-auto min-h-0">
          <Outlet />
        </main>
      </div>

      {/* MOBILE BOTTOM APP MENU (< 900px) */}
      <nav
        aria-label="Navegação inferior mobile"
        className="min-[900px]:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#e2e8f0] h-16 px-2 flex items-center justify-around shadow-[0_-4px_16px_rgba(15,30,54,0.06)]"
      >
        {[
          {
            label: "Início",
            path: "/dashboard",
            icon: <LayoutDashboard size={20} />,
          },
          ...(menuItems.some((m) => m.path === "/dashboard/posts")
            ? [{ label: "Posts", path: "/dashboard/posts", icon: <FileText size={20} /> }]
            : []),
          ...(menuItems.some((m) => m.path === "/dashboard/revisao")
            ? [{ label: "Revisão", path: "/dashboard/revisao", icon: <ClipboardCheck size={20} /> }]
            : menuItems.some((m) => m.path === "/dashboard/agenda")
              ? [{ label: "Agenda", path: "/dashboard/agenda", icon: <Calendar size={20} /> }]
              : []),
          {
            label: "Avisos",
            path: "/dashboard/notificacoes",
            icon: <Bell size={20} />,
            badge: notificationsCount,
          },
        ].map((item) => {
          const isActive =
            item.path === "/dashboard"
              ? location.pathname === "/dashboard"
              : location.pathname.startsWith(item.path);
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`relative flex flex-col items-center justify-center gap-0.5 min-w-[56px] min-h-[44px] px-2 py-1 rounded-lg transition-colors ${
                isActive ? "text-[#0f1e36] font-bold" : "text-[#64748b] font-medium"
              }`}
            >
              <span className={isActive ? "text-[#2993ed]" : ""}>{item.icon}</span>
              <span className="text-[11px] leading-none">{item.label}</span>
              {"badge" in item && typeof item.badge === "number" && item.badge > 0 && (
                <span className="absolute top-1 right-2.5 w-2 h-2 rounded-full bg-[#44abff] ring-2 ring-white" />
              )}
            </Link>
          );
        })}

        <button
          type="button"
          onClick={() => setIsMobileOpen(true)}
          className={`flex flex-col items-center justify-center gap-0.5 min-w-[56px] min-h-[44px] px-2 py-1 rounded-lg transition-colors cursor-pointer ${
            isMobileOpen ? "text-[#0f1e36] font-bold" : "text-[#64748b] font-medium"
          }`}
          aria-label="Abrir menu completo"
        >
          <Menu size={20} />
          <span className="text-[11px] leading-none">Menu</span>
        </button>
      </nav>

      {/* COMMAND PALETTE MODAL (Ctrl + K) */}
      {isCommandOpen && (
        <div
          className="fixed inset-0 z-[110] bg-[#0f1e36]/40 backdrop-blur-xs flex items-start justify-center pt-[12vh] px-4"
          onClick={() => setIsCommandOpen(false)}
        >
          <div
            className="w-full max-w-lg bg-white rounded-xl border border-[#e2e8f0] shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 px-4 py-3.5 border-b border-slate-100">
              <Command size={18} className="text-[#44abff] shrink-0" />
              <input
                type="text"
                autoFocus
                value={commandQuery}
                onChange={(e) => setCommandQuery(e.target.value)}
                placeholder="Ir para módulo... (ex: Postagens, Agenda, Logs)"
                className="flex-1 text-sm text-[#0f1e36] placeholder-[#64748b] focus:outline-none bg-transparent"
              />
              <button
                type="button"
                onClick={() => setIsCommandOpen(false)}
                className="p-1 rounded-lg text-[#64748b] hover:text-[#0f1e36] hover:bg-slate-100 cursor-pointer"
                aria-label="Fechar busca rápida"
              >
                <X size={16} />
              </button>
            </div>
            <div className="max-h-80 overflow-y-auto p-2 space-y-1">
              {filteredCommandItems.length === 0 ? (
                <p className="py-8 text-center text-xs text-[#64748b]">
                  Nenhum módulo encontrado para &ldquo;{commandQuery}&rdquo;.
                </p>
              ) : (
                filteredCommandItems.map((item) => (
                  <button
                    key={item.path}
                    type="button"
                    onClick={() => {
                      setIsCommandOpen(false);
                      navigate(item.path);
                    }}
                    className="w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-lg text-left text-sm font-medium text-[#0f1e36] hover:bg-slate-100 transition-colors cursor-pointer group"
                  >
                    <span className="flex items-center gap-3">
                      <span className="text-[#64748b] group-hover:text-[#0f1e36]">
                        {item.icon}
                      </span>
                      <span>{item.label}</span>
                    </span>
                    <ArrowRight
                      size={15}
                      className="text-[#64748b] opacity-0 group-hover:opacity-100 transition-opacity"
                    />
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* MODAL INSTITUCIONAL DE SUPORTE (Substitui alert() nativo) */}
      {isSupportOpen && (
        <div
          className="fixed inset-0 z-[110] bg-[#0f1e36]/40 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setIsSupportOpen(false)}
        >
          <div
            className="w-full max-w-md bg-white rounded-xl border border-[#e2e8f0] shadow-2xl p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-[#0f1e36] text-[#44abff] flex items-center justify-center shrink-0">
                  <HelpCircle size={20} />
                </div>
                <div>
                  <h2 className="text-base font-bold text-[#0f1e36]">Central de Suporte CSFA</h2>
                  <p className="text-xs text-[#64748b]">Equipe de Tecnologia e Comunicação</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsSupportOpen(false)}
                className="p-1.5 rounded-xl text-[#64748b] hover:text-[#0f1e36] hover:bg-slate-100 cursor-pointer"
                aria-label="Fechar modal de suporte"
              >
                <X size={18} />
              </button>
            </div>

            <p className="text-sm text-[#475569] leading-relaxed">
              Se encontrar algum bug, funcionalidade que não está funcionando corretamente ou tiver
              alguma dúvida, entre em contato pelos canais abaixo.{" "}
              <span className="font-semibold text-[#0f1e36]">
                Anexe na mensagem prints, descreva o erro, o comportamento que era esperado e qual
                o módulo / página do erro.
              </span>
            </p>

            <div className="space-y-2.5">
              <a
                href="mailto:contato.devneto@gmail.com"
                className="flex items-center justify-between p-3.5 rounded-xl bg-slate-50 border border-gray-200/80 hover:border-[#44abff] hover:bg-white transition-colors"
              >
                <span className="flex items-center gap-2.5 text-sm font-semibold text-[#0f1e36]">
                  <Mail size={16} className="text-[#44abff] shrink-0" />
                  contato.devneto@gmail.com
                </span>
                <ArrowRight size={15} className="text-slate-400" />
              </a>

              <a
                href="https://wa.me/5511967338685"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between p-3.5 rounded-xl bg-slate-50 border border-gray-200/80 hover:border-emerald-500 hover:bg-white transition-colors"
              >
                <span className="flex items-center gap-2.5 text-sm font-semibold text-[#0f1e36]">
                  <MessageCircle size={16} className="text-emerald-600 shrink-0" />
                  WhatsApp: (11) 96733-8685
                </span>
                <ArrowRight size={15} className="text-slate-400" />
              </a>

              <a
                href="https://devneto.com.br"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between p-3.5 rounded-xl bg-slate-50 border border-gray-200/80 hover:border-[#44abff] hover:bg-white transition-colors"
              >
                <span className="flex items-center gap-2.5 text-sm font-semibold text-[#0f1e36]">
                  <Globe size={16} className="text-[#44abff] shrink-0" />
                  devneto.com.br
                </span>
                <ArrowRight size={15} className="text-slate-400" />
              </a>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={() => setIsSupportOpen(false)}
                className="px-5 py-2.5 rounded-lg bg-[#0f1e36] hover:bg-[#1a3154] text-white text-xs font-bold transition-colors cursor-pointer"
              >
                Entendido
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TOASTS PARA NOVAS NOTIFICAÇÕES */}
      <div className="fixed top-20 left-1/2 -translate-x-1/2 z-[100] flex flex-col items-center gap-3 pointer-events-none">
        {toasts.map((toast) => (
          <div
            key={`toast-${toast.id}`}
            className="pointer-events-auto bg-white rounded-lg shadow-xl shadow-[#0f1e36]/10 border border-[#44abff]/30 p-4 w-[340px] relative"
          >
            <button
              type="button"
              onClick={() => removeToast(toast.id)}
              className="absolute top-3 right-3 text-[#64748b] hover:text-[#0f1e36] transition-colors cursor-pointer"
              aria-label="Fechar notificação"
            >
              <X size={14} />
            </button>
            <div className="flex gap-3">
              <div className="w-8 h-8 rounded-full bg-[#0f1e36] text-white flex items-center justify-center shrink-0">
                <Bell size={14} className="text-[#44abff]" />
              </div>
              <div className="space-y-1 pr-4">
                <div className="text-xs font-bold text-[#0f1e36] leading-tight line-clamp-2">
                  {toast.title}
                </div>
                <div className="text-xs text-[#64748b] font-medium">
                  {toast.sender?.firstName
                    ? `Enviado por ${toast.sender.firstName}`
                    : "Aviso Institucional"}
                </div>
                <div className="text-xs text-[#475569] leading-snug line-clamp-2 mt-1">
                  {toast.message}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    removeToast(toast.id);
                    navigate("/dashboard/notificacoes");
                  }}
                  className="mt-2 text-xs font-bold text-[#2993ed] hover:text-[#0f1e36] transition-colors cursor-pointer"
                >
                  Ver Notificação
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
