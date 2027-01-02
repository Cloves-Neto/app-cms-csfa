import { useState, useEffect, type FormEvent } from "react";
import { X, ChevronLeft, ChevronRight, Check, Clock, Globe } from "lucide-react";
import { DEFAULT_ROLE_PERMISSIONS, useAuth } from "@/features/auth";
import { StepWizard, type Step } from "@/components/common/StepWizard";
import { CONFIGURABLE_MODULES, UserPermissionsStep } from "./UserPermissionsStep";
import type { AccessSchedule, CreateUserInput, ModuleKey, ModulePermission, PermissionLevel, UserItem, UserRole, UserStatus } from "../types/user.types";

function buildPermissionsForRole(targetRole: UserRole, overrides?: ModulePermission[]): ModulePermission[] {
  const roleDefaults = DEFAULT_ROLE_PERMISSIONS[targetRole] ?? {};
  return CONFIGURABLE_MODULES.map((mod) => {
    const explicit = overrides?.find((p) => p.moduleKey === mod.key)?.level;
    const defaultLevel = roleDefaults[mod.key] ?? "none";
    return {
      moduleKey: mod.key,
      moduleName: mod.name,
      level: explicit || defaultLevel,
    };
  });
}

interface UserFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: CreateUserInput) => Promise<void>;
  editingUser?: UserItem | null;
  coordinators?: UserItem[];
  customRoles?: import("../types/user.types").CustomRoleItem[];
}

const userModalSteps: Step[] = [
  { id: 1, title: "Dados Pessoais", subtitle: "Nome, E-mail & Cargo" },
  { id: 2, title: "Horário & Status", subtitle: "Regras de Acesso" },
  { id: 3, title: "Módulos & Permissões", subtitle: "Acessos às Funcionalidades" },
];

export function UserFormModal({ isOpen, onClose, onSave, editingUser, coordinators = [], customRoles = [] }: UserFormModalProps) {
  const { user: currentUser } = useAuth();
  const isActorAdmin = String(currentUser?.role || "").toUpperCase() === "ADMIN";
  const [currentStep, setCurrentStep] = useState<number>(1);

  // Form State
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("Professor Titular");
  const [systemRole, setSystemRole] = useState<UserRole>("PROFESSOR");
  const [customRoleId, setCustomRoleId] = useState<string>("");
  const [status, setStatus] = useState<UserStatus>("active");
  const [accessSchedule, setAccessSchedule] = useState<AccessSchedule>("full");
  const [coordinatorId, setCoordinatorId] = useState<string>("");
  const [permissions, setPermissions] = useState<ModulePermission[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (editingUser) {
      const targetRole = editingUser.systemRole || "PROFESSOR";
      setName(editingUser.name);
      setEmail(editingUser.email);
      setPassword("");
      setRole(editingUser.role);
      setSystemRole(targetRole);
      setCustomRoleId(editingUser.customRoleId ? String(editingUser.customRoleId) : "");
      setStatus(editingUser.status);
      setAccessSchedule(editingUser.accessSchedule);
      setCoordinatorId(editingUser.coordinatorId ? String(editingUser.coordinatorId) : "");
      setPermissions(buildPermissionsForRole(targetRole, editingUser.permissions));
    } else {
      setName("");
      setEmail("");
      setPassword("");
      setRole("Professor Titular");
      setSystemRole("PROFESSOR");
      setCustomRoleId("");
      setStatus("active");
      setAccessSchedule("full");
      setCoordinatorId("");
      setPermissions(buildPermissionsForRole("PROFESSOR"));
    }
    setCurrentStep(1);
  }, [editingUser, isOpen]);

  if (!isOpen) return null;

  const handlePermissionChange = (moduleKey: ModuleKey, level: PermissionLevel) => {
    setPermissions((prev) => {
      const exists = prev.some((p) => p.moduleKey === moduleKey);
      if (exists) {
        return prev.map((p) => (p.moduleKey === moduleKey ? { ...p, level } : p));
      }
      const mod = CONFIGURABLE_MODULES.find((m) => m.key === moduleKey);
      return [...prev, { moduleKey, moduleName: mod?.name || moduleKey, level }];
    });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (currentStep < 3) {
      setCurrentStep((prev) => prev + 1);
      return;
    }
    if (!editingUser && password && password.length < 6) {
      alert("A senha inicial deve ter no mínimo 6 caracteres.");
      return;
    }
    setIsSubmitting(true);
    try {
      await onSave({
        name,
        email,
        password: !editingUser ? (password || "senha123") : undefined,
        role,
        jobTitle: role,
        systemRole,
        customRoleId: customRoleId || null,
        status,
        accessSchedule,
        coordinatorId: coordinatorId || null,
        permissions,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-[#0f1e36]/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl max-w-2xl w-full border border-[#e2e8f0] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="p-6 border-b border-[#e2e8f0] flex items-center justify-between">
          <div>
            <h2 className="text-lg font-black text-[#0f1e36]">
              {editingUser ? "Editar Cadastro de Usuário" : "Novo Usuário do Sistema"}
            </h2>
            <p className="text-xs text-gray-500 mt-0.5">
              Defina as credenciais, horário de login e permissões nos módulos.
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full text-[#64748b] hover:text-gray-600 hover:bg-gray-100 transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Wizard Steps Navigation */}
        <div className="px-6 pt-4 pb-2 bg-gray-50/50 border-b border-[#e2e8f0]">
          <StepWizard steps={userModalSteps} currentStep={currentStep} onStepClick={setCurrentStep} />
        </div>

        {/* Modal Body */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto flex-1 space-y-5">
          {/* STEP 1: Dados Pessoais */}
          {currentStep === 1 && (
            <div className="space-y-4 animate-in fade-in duration-200">
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                  Nome Completo
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-gray-50 px-4 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#44abff]/40 text-sm text-[#0f1e36]"
                  placeholder="Ex: Prof. Carlos Eduardo"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                  E-mail Institucional (@colsaofrancisco.com.br)
                </label>
                <input
                  type="email"
                  required
                  readOnly={Boolean(editingUser && !isActorAdmin)}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={`w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#44abff]/40 text-sm text-[#0f1e36] ${
                    editingUser && !isActorAdmin ? "bg-gray-100 text-gray-500 cursor-not-allowed" : "bg-gray-50"
                  }`}
                  placeholder="carlos.eduardo@colsaofrancisco.com.br"
                />
                {editingUser && !isActorAdmin && (
                  <p className="text-[11px] text-amber-600 mt-1">
                    Somente Administradores Gerais (ADMIN) podem alterar o e-mail de usuários cadastrados.
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                    Cargo / Função Exibida
                  </label>
                  <input
                    type="text"
                    required
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    className="w-full bg-gray-50 px-4 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#44abff]/40 text-sm text-[#0f1e36]"
                    placeholder="Ex: Coordenação Pedagógica"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                    Perfil de Sistema (Backend)
                  </label>
                  <select
                    value={systemRole}
                    onChange={(e) => {
                      const nextRole = e.target.value as UserRole;
                      setSystemRole(nextRole);
                      setPermissions(buildPermissionsForRole(nextRole));
                    }}
                    className="w-full bg-gray-50 px-4 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#44abff]/40 text-sm text-[#0f1e36] font-semibold"
                  >
                    <option value="PROFESSOR">PROFESSOR</option>
                    <option value="COORDENACAO">COORDENAÇÃO</option>
                    <option value="SECRETARIA">SECRETARIA</option>
                    <option value="MARKETING">MARKETING</option>
                    {isActorAdmin && <option value="ADMIN">Administrador Geral (ADMIN)</option>}
                    <option value="TI">TI / ADMINISTRADOR</option>
                  </select>
                </div>
              </div>

              {customRoles.length > 0 && (
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                    Role Customizada / Preset de Permissões (Opcional)
                  </label>
                  <select
                    value={customRoleId}
                    onChange={(e) => {
                      const nextId = e.target.value;
                      setCustomRoleId(nextId);
                      const found = customRoles.find((r) => r.id === nextId);
                      if (found) {
                        setSystemRole(found.baseRole);
                        if (!editingUser) setRole(found.name);
                        setPermissions(
                          CONFIGURABLE_MODULES.map((mod) => ({
                            moduleKey: mod.key,
                            moduleName: mod.name,
                            level:
                              found.permissions.find((p) => p.moduleKey === mod.key)?.level ||
                              "none",
                          }))
                        );
                      }
                    }}
                    className="w-full bg-gray-50 px-4 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#44abff]/40 text-sm text-[#0f1e36]"
                  >
                    <option value="">Usar apenas perfil base do sistema</option>
                    {customRoles.map((cr) => (
                      <option key={cr.id} value={cr.id}>
                        {cr.name} ({cr.isSystem ? "Nativa" : "Customizada"})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {!editingUser && (
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                    Senha Inicial (mínimo 6 caracteres)
                  </label>
                  <input
                    type="password"
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-gray-50 px-4 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#44abff]/40 text-sm text-[#0f1e36]"
                    placeholder="Padrão: senha123 (caso em branco)"
                  />
                </div>
              )}

              {systemRole === "PROFESSOR" && (
                <div className="animate-in fade-in slide-in-from-top-2 duration-300">
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                    Coordenador Responsável
                  </label>
                  <select
                    value={coordinatorId}
                    onChange={(e) => setCoordinatorId(e.target.value)}
                    className="w-full bg-gray-50 px-4 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#44abff]/40 text-sm text-[#0f1e36]"
                  >
                    <option value="">Nenhum coordenador vinculado</option>
                    {coordinators.map(coord => (
                      <option key={coord.id} value={String(coord.id)}>
                        {coord.name} ({coord.email})
                      </option>
                    ))}
                  </select>
                  <p className="text-[11px] text-gray-500 mt-1">
                    O coordenador selecionado receberá notificações diretas das publicações submetidas por este professor.
                  </p>
                </div>
              )}
            </div>
          )}

          {/* STEP 2: Horário & Status */}
          {currentStep === 2 && (
            <div className="space-y-5 animate-in fade-in duration-200">
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
                  Regra de Horário de Acesso ao Painel
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setAccessSchedule("full")}
                    className={`p-4 rounded-lg border text-left flex items-start gap-3 transition-all ${
                      accessSchedule === "full"
                        ? "border-[#44abff] bg-[#44abff]/5 ring-2 ring-[#44abff]/20"
                        : "border-gray-200 hover:bg-gray-50"
                    }`}
                  >
                    <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                      <Globe size={18} />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-[#0f1e36]">Livre 24 Horas</p>
                      <p className="text-[11px] text-gray-500 mt-0.5">
                        Permite acesso ao CMS a qualquer dia e horário (TI e Direção).
                      </p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setAccessSchedule("business_hours")}
                    className={`p-4 rounded-lg border text-left flex items-start gap-3 transition-all ${
                      accessSchedule === "business_hours"
                        ? "border-[#44abff] bg-[#44abff]/5 ring-2 ring-[#44abff]/20"
                        : "border-gray-200 hover:bg-gray-50"
                    }`}
                  >
                    <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                      <Clock size={18} />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-[#0f1e36]">Horário Comercial</p>
                      <p className="text-[11px] text-gray-500 mt-0.5">
                        Acesso bloqueado fora do expediente escolar (Seg-Sex, 07h às 19h).
                      </p>
                    </div>
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
                  Status Inicial da Conta
                </label>
                <div className="flex gap-2">
                  {(["active", "inactive", "blocked"] as UserStatus[]).map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setStatus(s)}
                      className={`px-4 py-2 rounded-xl text-xs font-bold capitalize transition-all border ${
                        status === s
                          ? "bg-[#0f1e36] text-white border-[#0f1e36]"
                          : "bg-gray-50 text-gray-600 border-gray-200 hover:bg-gray-100"
                      }`}
                    >
                      {s === "active" ? "Ativo" : s === "inactive" ? "Inativo" : "Bloqueado"}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: Módulos & Permissões */}
          {currentStep === 3 && (
            <UserPermissionsStep permissions={permissions} onChange={handlePermissionChange} />
          )}

          {/* Modal Footer Controls */}
          <div className="pt-4 border-t border-[#e2e8f0] flex items-center justify-between">
            {currentStep > 1 ? (
              <button
                type="button"
                onClick={() => setCurrentStep((prev) => prev - 1)}
                className="px-4 py-2 rounded-xl border border-gray-200 text-xs font-bold text-gray-600 hover:bg-gray-50 flex items-center gap-1.5"
              >
                <ChevronLeft size={14} />
                Voltar
              </button>
            ) : (
              <div />
            )}

            {currentStep < 3 ? (
              <button
                key="btn-next-step"
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  setCurrentStep((prev) => prev + 1);
                }}
                className="px-5 py-2.5 rounded-xl bg-[#0f1e36] text-white text-xs font-bold hover:bg-[#0f1e36]/90 flex items-center gap-1.5 shadow-xs"
              >
                Próximo
                <ChevronRight size={14} />
              </button>
            ) : (
              <button
                key="btn-submit-user"
                type="submit"
                disabled={isSubmitting}
                className="px-6 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 flex items-center gap-1.5 shadow-md shadow-emerald-600/20 disabled:opacity-60"
              >
                <Check size={14} />
                {isSubmitting ? "Salvando..." : editingUser ? "Atualizar Usuário" : "Concluir Cadastro"}
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
