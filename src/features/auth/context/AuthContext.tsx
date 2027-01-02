import { createContext, useMemo, useEffect, useCallback, useState, type ReactNode } from "react";
import { httpClient } from "@/core/http";
import { authService, AuthService } from "../services/auth.service";
import { useSession, signIn, signOut } from "../services/better-auth.client";
import type {
  AuthContextType,
  LoginInput,
  PermissionLevel,
  UserCoordinatorSummary,
  UserPermissionItem,
  UserRole,
  UserSession,
} from "../types/auth.types";

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
  service?: AuthService;
}

const USER_STORAGE_KEY = "csfa_user_session";

const LEVEL_WEIGHT: Record<PermissionLevel, number> = {
  none: 0,
  view: 1,
  editor: 2,
  full: 3,
};

export const DEFAULT_ROLE_PERMISSIONS: Record<UserRole, Record<string, PermissionLevel>> = {
  ADMIN: { agenda: "full", posts: "full", banners: "full", tags: "full", users: "full", roles: "full", materials: "full", submissions: "full", notifications: "full", logs: "view", curriculum: "full", exams: "full", questions: "full", timetable: "full", chat: "full" },
  TI: { agenda: "full", posts: "full", banners: "full", tags: "full", users: "full", roles: "view", materials: "full", submissions: "full", notifications: "full", logs: "view", curriculum: "full", exams: "full", questions: "full", timetable: "full", chat: "full" },
  COORDENACAO: { agenda: "full", posts: "full", banners: "full", tags: "full", users: "view", roles: "none", materials: "full", submissions: "editor", notifications: "editor", logs: "none", curriculum: "full", exams: "full", questions: "full", timetable: "full", chat: "full" },
  SECRETARIA: { agenda: "editor", posts: "none", banners: "none", tags: "none", users: "view", roles: "none", materials: "full", submissions: "full", notifications: "editor", logs: "none", curriculum: "view", exams: "none", questions: "none", timetable: "view", chat: "editor" },
  PROFESSOR: { agenda: "none", posts: "editor", banners: "none", tags: "none", users: "none", roles: "none", materials: "none", submissions: "none", notifications: "view", logs: "none", curriculum: "view", exams: "editor", questions: "editor", timetable: "editor", chat: "editor" },
  MARKETING: { agenda: "view", posts: "editor", banners: "full", tags: "view", users: "none", roles: "none", materials: "none", submissions: "none", notifications: "view", logs: "none", curriculum: "none", exams: "none", questions: "none", timetable: "none", chat: "editor" },
};

function mapBetterAuthUser(raw: Record<string, any> | undefined | null): UserSession | null {
  if (!raw?.id) return null;
  const nameParts = typeof raw.name === "string" ? raw.name.trim().split(/\s+/) : [];
  const firstName = raw.firstName || nameParts[0] || "";
  const lastName = raw.lastName ?? (nameParts.length > 1 ? nameParts.slice(1).join(" ") : undefined);

  return {
    id: String(raw.id),
    email: String(raw.email || ""),
    firstName,
    lastName,
    role: ((raw.role as string) || "PROFESSOR").toUpperCase() as UserRole,
    accessSchedule: raw.accessSchedule ? String(raw.accessSchedule) : "FULL",
    imageUrl: raw.imageUrl || raw.image || undefined,
    permissions: Array.isArray(raw.permissions) ? raw.permissions : undefined,
  };
}

export function AuthProvider({ children, service = authService }: AuthProviderProps) {
  const { data: sessionData, isPending, refetch } = useSession();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [hydratedPermissions, setHydratedPermissions] = useState<UserPermissionItem[] | undefined>(undefined);
  const [hydratedSchedule, setHydratedSchedule] = useState<string | undefined>(undefined);
  const [hydratedCoordinator, setHydratedCoordinator] = useState<UserCoordinatorSummary | null | undefined>(undefined);
  const [hydratedProfileMeta, setHydratedProfileMeta] = useState<Partial<UserSession>>({});

  const baseUser = useMemo(() => mapBetterAuthUser(sessionData?.user as any), [sessionData?.user]);

  const refreshUserSession = useCallback(async () => {
    const res = await httpClient.get<any>("/auth/me");
    const me = res?.data || res;
    if (!me) return;
    if (Array.isArray(me?.permissions)) {
      setHydratedPermissions(
        me.permissions.map((p: any) => ({
          moduleKey: String(p.moduleKey),
          level: String(p.level || "none").toLowerCase() as PermissionLevel,
        }))
      );
    }
    if (me?.accessSchedule) {
      setHydratedSchedule(String(me.accessSchedule));
    }
    if ("coordinator" in me) {
      setHydratedCoordinator(me.coordinator ?? null);
    }
    setHydratedProfileMeta({
      firstName: me.firstName || undefined,
      lastName: me.lastName ?? undefined,
      email: me.email || undefined,
      imageUrl: me.imageUrl || me.image || undefined,
      jobTitle: me.jobTitle ?? null,
      customRoleId: me.customRoleId ?? null,
      customRole: me.customRole
        ? {
            id: me.customRole.id,
            key: me.customRole.key,
            name: me.customRole.name,
            color: me.customRole.color,
            baseRole: me.customRole.baseRole,
            permissions: Array.isArray(me.customRole.permissions)
              ? me.customRole.permissions.map((p: any) => ({
                  moduleKey: String(p.moduleKey),
                  level: String(p.level || "none").toLowerCase() as PermissionLevel,
                }))
              : [],
          }
        : null,
    });
  }, []);

  useEffect(() => {
    if (!baseUser?.id) {
      setHydratedPermissions(undefined);
      setHydratedSchedule(undefined);
      setHydratedCoordinator(undefined);
      setHydratedProfileMeta({});
      return;
    }

    let active = true;
    refreshUserSession().catch(() => {
      if (!active) return;
    });

    return () => {
      active = false;
    };
  }, [baseUser?.id, refreshUserSession]);

  const user = useMemo<UserSession | null>(() => {
    if (!baseUser) return null;
    return {
      ...baseUser,
      ...hydratedProfileMeta,
      accessSchedule: hydratedSchedule || baseUser.accessSchedule,
      coordinator: hydratedCoordinator !== undefined ? hydratedCoordinator : baseUser.coordinator,
      permissions: hydratedPermissions ?? baseUser.permissions,
    };
  }, [baseUser, hydratedProfileMeta, hydratedPermissions, hydratedSchedule, hydratedCoordinator]);

  useEffect(() => {
    if (user) {
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
    } else if (!isPending) {
      localStorage.removeItem(USER_STORAGE_KEY);
    }
  }, [user, isPending]);

  const hasModuleAccess = useCallback(
    (moduleKey: string, minLevel: Exclude<PermissionLevel, "none"> = "view"): boolean => {
      if (!user?.role) return false;
      const role = user.role;
      const explicit = user.permissions?.find((p) => p.moduleKey === moduleKey)?.level;
      const customRoleLevel = user.customRole?.permissions?.find((p) => p.moduleKey === moduleKey)?.level;
      const effectiveLevel: PermissionLevel =
        explicit && explicit in LEVEL_WEIGHT
          ? explicit
          : customRoleLevel && customRoleLevel in LEVEL_WEIGHT
            ? customRoleLevel
            : DEFAULT_ROLE_PERMISSIONS[role]?.[moduleKey] ?? "none";

      return LEVEL_WEIGHT[effectiveLevel] >= LEVEL_WEIGHT[minLevel];
    },
    [user]
  );

  const logout = useCallback(async () => {
    try {
      await signOut();
    } catch {
      // Continua limpeza local caso sessão já esteja expirada no servidor
    } finally {
      service.removeStoredToken();
      localStorage.removeItem(USER_STORAGE_KEY);
      setHydratedPermissions(undefined);
    }
  }, [service]);

  useEffect(() => {
    const handleUnauthorized = () => {
      void logout();
    };

    window.addEventListener("auth:unauthorized", handleUnauthorized);
    return () => {
      window.removeEventListener("auth:unauthorized", handleUnauthorized);
    };
  }, [logout]);

  const login = useCallback(
    async (credentials: LoginInput) => {
      setIsSubmitting(true);
      try {
        const result = await signIn.email({
          email: credentials.email,
          password: credentials.password,
        });

        if (result.error) {
          throw new Error(result.error.message || "Credenciais inválidas.");
        }

        await refetch();
      } finally {
        setIsSubmitting(false);
      }
    },
    [refetch]
  );

  const value: AuthContextType = {
    user,
    token: (sessionData?.session as any)?.token ?? null,
    isAuthenticated: Boolean(user),
    isLoading: isPending || isSubmitting,
    hasModuleAccess,
    refreshUserSession,
    login,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
