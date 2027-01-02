/**
 * Tipos e contratos do domínio de Autenticação e Sessão de Usuário.
 * Alinhado com as rotas do backend Express em `api-csfa/src/routers/AuthRouter.ts`.
 */

export type UserRole = "PROFESSOR" | "TI" | "COORDENACAO" | "SECRETARIA" | "MARKETING" | "ADMIN";
export type PermissionLevel = "none" | "view" | "editor" | "full";

export interface UserPermissionItem {
  moduleKey: string;
  level: PermissionLevel;
}

export interface UserCoordinatorSummary {
  id: string;
  name?: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  imageUrl?: string | null;
}

export interface UserCustomRoleSummary {
  id: string;
  key: string;
  name: string;
  color: string;
  baseRole: UserRole;
  permissions?: UserPermissionItem[];
}

export interface UserSession {
  id: string;
  email: string;
  firstName?: string;
  lastName?: string;
  role?: UserRole;
  jobTitle?: string | null;
  customRoleId?: string | null;
  customRole?: UserCustomRoleSummary | null;
  accessSchedule?: string;
  imageUrl?: string;
  coordinator?: UserCoordinatorSummary | null;
  permissions?: UserPermissionItem[];
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  user?: UserSession;
  message?: string;
}

export interface RegisterInput {
  email: string;
  password: string;
  firstName?: string;
  lastName?: string;
  role?: UserRole;
}

export interface ResetPasswordRequestInput {
  email: string;
}

export interface ResetPasswordConfirmInput {
  token: string;
  newPassword: string;
}

export interface AdminResetPasswordInput {
  userId: string;
  newPassword: string;
}

export interface AuthContextType {
  user: UserSession | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  hasModuleAccess: (moduleKey: string, minLevel?: Exclude<PermissionLevel, "none">) => boolean;
  refreshUserSession: () => Promise<void>;
  login: (credentials: LoginInput) => Promise<void>;
  logout: () => Promise<void> | void;
}
