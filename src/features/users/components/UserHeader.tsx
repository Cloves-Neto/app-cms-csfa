import { Users as UsersIcon, UserPlus, Shield } from "lucide-react";
import { Button } from "@/components/common/Button";

interface UserHeaderProps {
  onNewUserClick: () => void;
  onManageRolesClick?: () => void;
  canManageRoles?: boolean;
  isCoordinatorView?: boolean;
}

export function UserHeader({
  onNewUserClick,
  onManageRolesClick,
  canManageRoles = false,
  isCoordinatorView = false,
}: UserHeaderProps) {
  return (
    <nav className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 w-full h-full">
      <div className="w-full sm:w-auto">
        <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#0f1e36] flex items-center gap-2">
          <UsersIcon size={22} className="text-[#44abff]" />
          <span>{isCoordinatorView ? "Meus Professores" : "Gestão de Usuários & Acessos"}</span>
        </h1>
        <p className="text-xs text-gray-500 font-normal mt-0.5">
          {isCoordinatorView
            ? "Professores vinculados à sua coordenação pedagógica (somente leitura)."
            : "Cadastre administradores, professores, roles customizadas e controle granular de permissões."}
        </p>
      </div>

      {!isCoordinatorView && (
        <div className="flex flex-wrap items-center gap-2 justify-start shrink-0 w-full sm:w-auto">
          {canManageRoles && onManageRolesClick && (
            <Button
              variant="outline"
              onClick={onManageRolesClick}
              icon={<Shield size={15} className="text-[#0f1e36]" />}
              size="md"
            >
              Perfis & Roles
            </Button>
          )}
          <Button
            onClick={onNewUserClick}
            icon={<UserPlus size={15} className="text-[#44abff]" />}
            size="md"
          >
            Novo Usuário
          </Button>
        </div>
      )}
    </nav>
  );
}
