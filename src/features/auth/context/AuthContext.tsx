import { createContext, useMemo, useEffect, useCallback, useState, type ReactNode } from "react";
import { authService, AuthService } from "../services/auth.service";
import { useSession, signIn, signOut } from "../services/better-auth.client";
import type { AuthContextType, LoginInput, UserRole, UserSession } from "../types/auth.types";

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
  service?: AuthService;
}

const USER_STORAGE_KEY = "csfa_user_session";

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
    imageUrl: raw.imageUrl || raw.image || undefined,
  };
}

export function AuthProvider({ children, service = authService }: AuthProviderProps) {
  const { data: sessionData, isPending, refetch } = useSession();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const user = useMemo(() => mapBetterAuthUser(sessionData?.user as any), [sessionData?.user]);

  useEffect(() => {
    if (user) {
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
    } else if (!isPending) {
      localStorage.removeItem(USER_STORAGE_KEY);
    }
  }, [user, isPending]);

  const logout = useCallback(async () => {
    try {
      await signOut();
    } catch {
      // Continua limpeza local caso sessão já esteja expirada no servidor
    } finally {
      service.removeStoredToken();
      localStorage.removeItem(USER_STORAGE_KEY);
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
    login,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
