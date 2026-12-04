import { type ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { useAuth, type PermissionLevel, type UserRole } from "@/features/auth";

interface RoleGuardProps {
  allowedRoles: UserRole[];
  moduleKey?: string;
  minLevel?: Exclude<PermissionLevel, "none">;
  children: ReactNode;
}

export function RoleGuard({
  allowedRoles,
  moduleKey,
  minLevel = "view",
  children,
}: RoleGuardProps) {
  const { user, isLoading, hasModuleAccess } = useAuth();

  if (isLoading) {
    return null;
  }

  const userRole = (user?.role || "").toUpperCase() as UserRole;
  const hasRole = Boolean(userRole && allowedRoles.includes(userRole));
  const hasScope = moduleKey ? hasModuleAccess(moduleKey, minLevel) : true;

  if (moduleKey ? !hasScope : !hasRole) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}
