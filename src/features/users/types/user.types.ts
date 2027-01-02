/**
 * Tipos e contratos do domínio de Usuários e Gestão de Acessos CSFA.
 * Compatível com o modelo de dados do backend Prisma (`api-csfa`) e necessidades da UI.
 */

export type UserStatus = "active" | "inactive" | "blocked";
export type AccessSchedule = "full" | "business_hours" | "restricted"; // "Livre 24h" vs "Durante Expediente" vs "Restrito"
export type PermissionLevel = "none" | "view" | "editor" | "full";
export type UserRole = "PROFESSOR" | "TI" | "COORDENACAO" | "SECRETARIA" | "MARKETING" | "ADMIN";

export type ModuleKey =
  | "agenda"
  | "posts"
  | "banners"
  | "tags"
  | "users"
  | "roles"
  | "materials"
  | "submissions"
  | "notifications"
  | "logs"
  | "curriculum"
  | "questions"
  | "exams"
  | "timetable"
  | "chat";

export interface CustomRoleItem {
  id: string;
  key: string;
  name: string;
  description?: string | null;
  color: string;
  baseRole: UserRole;
  isSystem: boolean;
  usersCount?: number;
  permissions: Array<{
    moduleKey: ModuleKey | string;
    level: PermissionLevel;
  }>;
}

export interface CreateCustomRoleInput {
  name: string;
  description?: string | null;
  color?: string;
  baseRole: UserRole;
  permissions: Array<{
    moduleKey: ModuleKey | string;
    level: PermissionLevel;
  }>;
}

export interface ModulePermission {
  moduleKey: ModuleKey;
  moduleName: string;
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

export interface UserItem {
  id: string | number;
  name: string;
  firstName?: string;
  lastName?: string;
  email: string;
  avatar: string;
  role: string;
  jobTitle?: string | null;
  systemRole?: UserRole;
  customRoleId?: string | null;
  customRole?: CustomRoleItem | null;
  status: UserStatus;
  accessSchedule: AccessSchedule;
  coordinatorId?: string | null;
  coordinator?: UserCoordinatorSummary | null;
  lastAccess: string;
  createdAt: string;
  permissions: ModulePermission[];
}

export interface CreateUserInput {
  name: string;
  email: string;
  password?: string;
  role: string;
  jobTitle?: string | null;
  systemRole?: UserRole;
  customRoleId?: string | null;
  status: UserStatus;
  accessSchedule: AccessSchedule;
  coordinatorId?: string | null;
  avatar?: string;
  permissions: ModulePermission[];
}

export interface UpdateUserInput extends Partial<CreateUserInput> {
  id: string | number;
}

export interface UserStats {
  total: number;
  active: number;
  businessHours: number;
  blocked: number;
}

export interface UserFiltersState {
  searchQuery: string;
  status: "all" | UserStatus;
  roleFilter: string;
  currentPage: number;
  itemsPerPage: number;
}
