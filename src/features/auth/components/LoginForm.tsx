import { useState, useEffect, type FormEvent } from "react";
import { Lock, Mail, Eye, EyeOff, Loader2, AlertCircle, X, ArrowRight } from "lucide-react";
import { loginSchema, type LoginFormData } from "../schemas/login.schema";
import type { LoginInput } from "../types/auth.types";

interface LoginFormProps {
  onSubmit: (credentials: LoginInput) => Promise<void>;
  isLoading?: boolean;
  errorMessage?: string | null;
  onClearError?: () => void;
}

export function LoginForm({
  onSubmit,
  isLoading = false,
  errorMessage,
  onClearError,
}: LoginFormProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({});
  const [localError, setLocalError] = useState<string | null>(null);

  useEffect(() => {
    if (errorMessage !== undefined) {
      setLocalError(errorMessage);
    }
  }, [errorMessage]);

  const clearErrors = () => {
    setLocalError(null);
    onClearError?.();
  };

  const validateForm = (): LoginFormData | null => {
    setFieldErrors({});
    setLocalError(null);

    const result = loginSchema.safeParse({ email, password });

    if (!result.success) {
      const formattedErrors: { email?: string; password?: string } = {};
      result.error.issues.forEach((err: { path: PropertyKey[]; message: string }) => {
        const field = err.path[0] as "email" | "password";
        if (field && !formattedErrors[field]) {
          formattedErrors[field] = err.message;
        }
      });
      setFieldErrors(formattedErrors);
      return null;
    }

    return result.data;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (isLoading) return;

    const validatedData = validateForm();
    if (!validatedData) return;

    try {
      await onSubmit(validatedData);
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : "Credenciais inválidas. Verifique seu e-mail e senha.";
      setLocalError(message);
    }
  };

  const activeError = errorMessage || localError;

  return (
    <form onSubmit={handleSubmit} className="space-y-5 w-full" noValidate>
      {/* Alerta de Erro de Credenciais */}
      {activeError && (
        <div
          role="alert"
          className="p-3.5 bg-rose-50 text-rose-800 text-xs rounded-xl border border-rose-200/80 flex items-start gap-2.5"
        >
          <AlertCircle size={17} className="text-rose-600 shrink-0 mt-0.5" />
          <div className="flex-1">
            <p className="font-bold text-rose-900">Falha na Autenticação</p>
            <p className="text-rose-700 mt-0.5 leading-relaxed">
              {activeError.includes("401") ||
              activeError.toLowerCase().includes("inval") ||
              activeError.toLowerCase().includes("credencia")
                ? "Credenciais incorretas. Verifique seu e-mail e senha."
                : activeError}
            </p>
          </div>
          <button
            type="button"
            onClick={clearErrors}
            className="text-rose-500 hover:text-rose-700 transition-colors p-0.5 cursor-pointer"
            aria-label="Fechar alerta de erro"
          >
            <X size={15} />
          </button>
        </div>
      )}

      {/* E-mail Institucional */}
      <div className="space-y-1.5">
        <label htmlFor="login-email" className="block text-xs font-bold uppercase tracking-wider text-slate-600">
          E-mail institucional
        </label>
        <div className="relative group">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 group-focus-within:text-[#44abff] transition-colors">
            <Mail size={17} />
          </div>
          <input
            id="login-email"
            type="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (activeError) clearErrors();
              if (fieldErrors.email) {
                setFieldErrors((prev) => ({ ...prev, email: undefined }));
              }
            }}
            autoComplete="email"
            className={`w-full pl-10 pr-4 py-3 border rounded-xl text-sm font-medium transition-all text-[#0f1e36] placeholder-slate-400 focus:outline-none focus:ring-2 ${
              fieldErrors.email
                ? "border-rose-400 focus:ring-rose-400/25 focus:border-rose-500 bg-rose-50/30"
                : "border-gray-200/80 bg-slate-50/70 focus:bg-white focus:ring-[#44abff]/25 focus:border-[#44abff]"
            } ${isLoading ? "opacity-60 cursor-not-allowed bg-slate-100" : ""}`}
            placeholder="nome@csfa.com.br"
            disabled={isLoading}
          />
        </div>
        {fieldErrors.email && (
          <p className="text-rose-600 text-xs font-medium flex items-center gap-1">
            <span>•</span> {fieldErrors.email}
          </p>
        )}
      </div>

      {/* Senha */}
      <div className="space-y-1.5">
        <label htmlFor="login-password" className="block text-xs font-bold uppercase tracking-wider text-slate-600">
          Senha
        </label>
        <div className="relative group">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 group-focus-within:text-[#44abff] transition-colors">
            <Lock size={17} />
          </div>
          <input
            id="login-password"
            type={showPassword ? "text" : "password"}
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              if (activeError) clearErrors();
              if (fieldErrors.password) {
                setFieldErrors((prev) => ({ ...prev, password: undefined }));
              }
            }}
            autoComplete="current-password"
            className={`w-full pl-10 pr-11 py-3 border rounded-xl text-sm font-medium transition-all text-[#0f1e36] placeholder-slate-400 focus:outline-none focus:ring-2 ${
              fieldErrors.password
                ? "border-rose-400 focus:ring-rose-400/25 focus:border-rose-500 bg-rose-50/30"
                : "border-gray-200/80 bg-slate-50/70 focus:bg-white focus:ring-[#44abff]/25 focus:border-[#44abff]"
            } ${isLoading ? "opacity-60 cursor-not-allowed bg-slate-100" : ""}`}
            placeholder="••••••••"
            disabled={isLoading}
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            disabled={isLoading}
            className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-[#0f1e36] transition-colors cursor-pointer"
            aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
          >
            {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
          </button>
        </div>
        {fieldErrors.password && (
          <p className="text-rose-600 text-xs font-medium flex items-center gap-1">
            <span>•</span> {fieldErrors.password}
          </p>
        )}
      </div>

      {/* Botão Primário Marinho CSFA */}
      <button
        type="submit"
        disabled={isLoading}
        className="w-full bg-[#0f1e36] hover:bg-[#172e52] active:bg-[#091324] text-white py-3.5 rounded-xl font-bold text-sm transition-all duration-200 shadow-lg shadow-[#0f1e36]/15 disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2 mt-2 cursor-pointer"
      >
        {isLoading ? (
          <>
            <Loader2 size={17} className="animate-spin text-[#44abff]" />
            <span>Autenticando...</span>
          </>
        ) : (
          <>
            <span>Acessar Painel</span>
            <ArrowRight size={16} className="text-[#44abff]" />
          </>
        )}
      </button>
    </form>
  );
}
