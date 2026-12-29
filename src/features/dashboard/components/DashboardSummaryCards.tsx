import { Link } from "react-router-dom";
import {
  FileText,
  LayoutTemplate,
  Calendar,
  Users,
  ArrowUpRight,
  Inbox,
  ClipboardCheck,
} from "lucide-react";
import { useAuth } from "@/features/auth";
import type { DashboardMetrics } from "../types/dashboard.types";

interface DashboardSummaryCardsProps {
  metrics: DashboardMetrics;
}

export function DashboardSummaryCards({ metrics }: DashboardSummaryCardsProps) {
  const { user, hasModuleAccess } = useAuth();
  const role = (user?.role || "ADMIN").toUpperCase();
  const hasPending = metrics.pendingSubmissions > 0;

  const isProfessor = role === "PROFESSOR";
  const canPosts = hasModuleAccess("posts", "editor");
  const canReview = hasModuleAccess("posts", "full");
  const canBanners = hasModuleAccess("banners", "view");
  const canAgenda = hasModuleAccess("agenda", "view");
  const canUsers = hasModuleAccess("users", "full");
  const canSubmissions = hasModuleAccess("submissions", "view");

  const cards = [
    ...(canPosts
      ? [
          {
            label: isProfessor ? "Minhas Postagens" : "Postagens",
            value: metrics.totalPosts,
            meta: isProfessor ? "No portal" : "Publicadas",
            to: "/dashboard/posts",
            icon: <FileText size={16} />,
            accent: "text-[#00629e] bg-[#44abff]/10",
            highlight: false,
          },
        ]
      : []),
    ...(canReview && role === "COORDENACAO"
      ? [
          {
            label: "Revisão",
            value: "Fila",
            meta: "Aprovar matérias",
            to: "/dashboard/revisao",
            icon: <ClipboardCheck size={16} />,
            accent: "text-[#00629e] bg-[#44abff]/10",
            highlight: false,
          },
        ]
      : []),
    ...(canBanners && role !== "COORDENACAO"
      ? [
          {
            label: "Banners",
            value: metrics.activeBanners,
            meta: "Ativos",
            to: "/dashboard/banners",
            icon: <LayoutTemplate size={16} />,
            accent: "text-emerald-700 bg-emerald-50",
            highlight: false,
          },
        ]
      : []),
    ...(canAgenda || isProfessor
      ? [
          {
            label: "Eventos",
            value: metrics.upcomingEventsCount,
            meta: "Agenda escolar",
            to: canAgenda ? "/dashboard/agenda" : undefined,
            icon: <Calendar size={16} />,
            accent: "text-[#0f1e36] bg-slate-100",
            highlight: false,
          },
        ]
      : []),
    ...(canUsers
      ? [
          {
            label: "Usuários",
            value: metrics.activeUsers,
            meta: "Com acesso",
            to: "/dashboard/usuarios",
            icon: <Users size={16} />,
            accent: "text-[#0f1e36] bg-slate-100",
            highlight: false,
          },
        ]
      : []),
    ...(canSubmissions
      ? [
          {
            label: "Atendimentos",
            value: metrics.pendingSubmissions,
            meta: hasPending ? "Ação necessária" : "Tudo em dia",
            to: "/dashboard/atendimento",
            icon: <Inbox size={16} />,
            accent: hasPending ? "text-amber-700 bg-amber-50" : "text-emerald-700 bg-emerald-50",
            highlight: hasPending,
          },
        ]
      : []),
  ];

  const desktopColsClass =
    cards.length <= 2
      ? "min-[900px]:grid-cols-2"
      : cards.length === 3
        ? "min-[900px]:grid-cols-3"
        : cards.length === 4
          ? "min-[900px]:grid-cols-4"
          : "min-[900px]:grid-cols-5";

  return (
    <nav
      aria-label="Indicadores principais"
      className={`grid grid-cols-2 ${desktopColsClass} gap-2.5 w-full`}
    >
      {cards.map((card, idx) => {
        const isLastOddMobile = cards.length % 2 === 1 && idx === cards.length - 1;
        const spanClass = isLastOddMobile ? "col-span-2 min-[900px]:col-span-1" : "";
        const cardClasses = `${spanClass} relative bg-white px-3.5 py-2.5 rounded-xl border transition-all flex flex-col justify-between gap-1.5 group ${
          card.highlight
            ? "border-amber-300/90 hover:border-amber-400 shadow-xs"
            : "border-[#e2e8f0] hover:border-[#44abff]/70 shadow-[0_1px_2px_rgba(15,30,54,0.03)]"
        }`;

        const inner = (
          <>
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-[#64748b] truncate">{card.label}</span>
              <div className={`w-6 h-6 rounded-md flex items-center justify-center shrink-0 ${card.accent}`}>
                {card.icon}
              </div>
            </div>

            <div className="flex items-baseline justify-between gap-1.5">
              <span className="text-xl font-bold tracking-tight text-[#0f1e36] tabular-nums leading-none">
                {card.value}
              </span>
              <span
                className={`text-[11px] font-medium flex items-center gap-0.5 truncate ${
                  card.highlight ? "text-amber-700" : "text-[#64748b] group-hover:text-[#0f1e36]"
                }`}
              >
                <span className="truncate">{card.meta}</span>
                {card.to && (
                  <ArrowUpRight size={11} className="shrink-0 opacity-60 group-hover:opacity-100" />
                )}
              </span>
            </div>
          </>
        );

        return card.to ? (
          <Link key={card.label} to={card.to} className={cardClasses}>
            {inner}
          </Link>
        ) : (
          <div key={card.label} className={cardClasses}>
            {inner}
          </div>
        );
      })}
    </nav>
  );
}
