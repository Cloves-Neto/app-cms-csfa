import { Link } from "react-router-dom";
import { FilePlus, BellRing, UserPlus } from "lucide-react";
import { useAuth } from "@/features/auth";

interface DashboardHeaderProps {
  onOpenNotifyModal: () => void;
}

export function DashboardHeader({ onOpenNotifyModal }: DashboardHeaderProps) {
  const { user, hasModuleAccess } = useAuth();
  const userName = user?.firstName ?? "Administrador";
  const canCreatePost = hasModuleAccess("posts", "editor");
  const canSendNotification = hasModuleAccess("notifications", "editor");
  const canManageUsers = hasModuleAccess("users", "full");

  const currentDateStr = new Date().toLocaleDateString("pt-BR", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  return (
    <nav className="flex items-center justify-between gap-3 w-full">
      <div className="min-w-0">
        <h1 className="text-lg sm:text-xl font-bold tracking-tight text-[#0f1e36] truncate">
          Olá, {userName}
        </h1>
        <p className="text-xs text-[#64748b] font-medium mt-0.5 truncate capitalize">
          {currentDateStr}
        </p>
      </div>

      {/* Área de clique >= 42px no mobile com gap-3 para evitar toques acidentais */}
      <div className="flex items-center gap-3 sm:gap-2.5 shrink-0">
        {canCreatePost && (
          <Link
            to="/dashboard/posts/novo"
            title="Nova Postagem"
            aria-label="Nova Postagem"
            className="min-h-[42px] min-w-[42px] sm:min-h-[36px] sm:min-w-0 flex items-center justify-center gap-2 px-3 sm:px-3.5 py-2 rounded-lg bg-[#0f1e36] text-white text-xs font-semibold hover:bg-[#1a3154] transition-colors shadow-xs"
          >
            <FilePlus size={17} className="text-[#44abff] sm:w-4 sm:h-4" />
            <span className="hidden sm:inline">Nova Postagem</span>
          </Link>
        )}

        {canSendNotification && (
          <button
            type="button"
            onClick={onOpenNotifyModal}
            title="Enviar Aviso"
            aria-label="Enviar Aviso"
            className="min-h-[42px] min-w-[42px] sm:min-h-[36px] sm:min-w-0 flex items-center justify-center gap-2 px-3 sm:px-3.5 py-2 rounded-lg bg-white border border-[#e2e8f0] text-[#0f1e36] text-xs font-semibold hover:bg-slate-50 transition-colors shadow-xs cursor-pointer"
          >
            <BellRing size={17} className="text-[#2993ed] sm:w-4 sm:h-4" />
            <span className="hidden sm:inline">Aviso</span>
          </button>
        )}

        {canManageUsers && (
          <Link
            to="/dashboard/usuarios"
            title="Novo Usuário"
            aria-label="Novo Usuário"
            className="min-h-[42px] min-w-[42px] sm:min-h-[36px] sm:min-w-0 flex items-center justify-center gap-2 px-3 sm:px-3.5 py-2 rounded-lg bg-white border border-[#e2e8f0] text-[#0f1e36] text-xs font-semibold hover:bg-slate-50 transition-colors shadow-xs"
          >
            <UserPlus size={17} className="text-[#2993ed] sm:w-4 sm:h-4" />
            <span className="hidden sm:inline">Usuário</span>
          </Link>
        )}
      </div>
    </nav>
  );
}
