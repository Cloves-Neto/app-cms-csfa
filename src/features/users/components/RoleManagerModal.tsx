import { useState, useEffect, type FormEvent } from "react";
import { Plus, Shield, Trash2, X, Check } from "lucide-react";
import { DEFAULT_ROLE_PERMISSIONS } from "@/features/auth";
import { CONFIGURABLE_MODULES, UserPermissionsStep } from "./UserPermissionsStep";
import type {
  CreateCustomRoleInput,
  CustomRoleItem,
  ModuleKey,
  ModulePermission,
  PermissionLevel,
  UserRole,
} from "../types/user.types";

interface RoleManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
  roles: CustomRoleItem[];
  onCreateRole: (input: CreateCustomRoleInput) => Promise<void>;
  onUpdateRole: (id: string, input: Partial<CreateCustomRoleInput>) => Promise<void>;
  onDeleteRole: (id: string) => Promise<void>;
}

function buildMatrixFromBase(baseRole: UserRole, overrides?: Array<{ moduleKey: string; level: PermissionLevel }>): ModulePermission[] {
  const defaults = DEFAULT_ROLE_PERMISSIONS[baseRole] ?? {};
  return CONFIGURABLE_MODULES.map((m) => ({
    moduleKey: m.key,
    moduleName: m.name,
    level: overrides?.find((p) => p.moduleKey === m.key)?.level || defaults[m.key] || "none",
  }));
}

export function RoleManagerModal({
  isOpen,
  onClose,
  roles,
  onCreateRole,
  onUpdateRole,
  onDeleteRole,
}: RoleManagerModalProps) {
  const [selectedId, setSelectedId] = useState<string | "new">("new");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [color, setColor] = useState("#44abff");
  const [baseRole, setBaseRole] = useState<UserRole>("PROFESSOR");
  const [permissions, setPermissions] = useState<ModulePermission[]>(() => buildMatrixFromBase("PROFESSOR"));
  const [isSaving, setIsSaving] = useState(false);

  const selectedRole = roles.find((r) => r.id === selectedId) || null;

  useEffect(() => {
    if (!isOpen) return;
    if (selectedRole) {
      setName(selectedRole.name);
      setDescription(selectedRole.description || "");
      setColor(selectedRole.color || "#44abff");
      setBaseRole(selectedRole.baseRole);
      setPermissions(buildMatrixFromBase(selectedRole.baseRole, selectedRole.permissions));
    } else {
      setName("");
      setDescription("");
      setColor("#44abff");
      setBaseRole("PROFESSOR");
      setPermissions(buildMatrixFromBase("PROFESSOR"));
    }
  }, [isOpen, selectedId, selectedRole]);

  if (!isOpen) return null;

  const handlePermissionChange = (moduleKey: ModuleKey, level: PermissionLevel) => {
    setPermissions((prev) =>
      prev.map((p) => (p.moduleKey === moduleKey ? { ...p, level } : p))
    );
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setIsSaving(true);
    try {
      const payload: CreateCustomRoleInput = {
        name: name.trim(),
        description: description.trim() || null,
        color,
        baseRole,
        permissions: permissions.map((p) => ({ moduleKey: p.moduleKey, level: p.level })),
      };
      if (selectedRole) {
        await onUpdateRole(selectedRole.id, payload);
      } else {
        await onCreateRole(payload);
        setSelectedId("new");
      }
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-[#0f1e36]/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-4xl w-full border border-gray-200/80 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        <div className="p-5 border-b border-gray-200/80 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Shield size={20} className="text-[#44abff]" />
            <div>
              <h2 className="text-base sm:text-lg font-black text-[#0f1e36]">Perfis & Roles de Acesso</h2>
              <p className="text-xs text-gray-500">Crie novos cargos e distribua permissões modulares reutilizáveis.</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-full text-gray-400 hover:bg-gray-100 hover:text-gray-700">
            <X size={18} />
          </button>
        </div>

        <div className="flex-1 flex flex-col md:flex-row min-h-0 overflow-hidden">
          <aside className="w-full md:w-64 border-b md:border-b-0 md:border-r border-gray-200/80 p-3 space-y-2 overflow-y-auto bg-slate-50/70">
            <button
              type="button"
              onClick={() => setSelectedId("new")}
              className={`w-full flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-xs font-bold transition-colors ${
                selectedId === "new" ? "bg-[#0f1e36] text-white" : "bg-white border border-gray-200 text-[#0f1e36] hover:bg-gray-100"
              }`}
            >
              <Plus size={14} /> Nova Role Customizada
            </button>
            <div className="space-y-1 pt-1">
              {roles.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setSelectedId(r.id)}
                  className={`w-full text-left p-2.5 rounded-xl border text-xs transition-all flex items-center justify-between ${
                    selectedId === r.id ? "border-[#44abff] bg-[#44abff]/10 font-bold text-[#0f1e36]" : "border-transparent hover:bg-white text-gray-700"
                  }`}
                >
                  <span className="flex items-center gap-2 truncate">
                    <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: r.color }} />
                    <span className="truncate">{r.name}</span>
                  </span>
                  {r.isSystem && <span className="text-[10px] px-1.5 py-0.5 rounded bg-gray-200 text-gray-600">Nativa</span>}
                </button>
              ))}
            </div>
          </aside>

          <form onSubmit={handleSubmit} className="flex-1 p-5 overflow-y-auto space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2">
                <label className="block text-[11px] font-bold text-gray-600 uppercase mb-1">Nome da Role / Cargo</label>
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ex: Orientação Educacional, Biblioteca..."
                  className="w-full px-3.5 py-2 rounded-xl bg-gray-50 border border-gray-200 text-xs font-semibold text-[#0f1e36]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-gray-600 uppercase mb-1">Base de Fluxo</label>
                <select
                  disabled={Boolean(selectedRole?.isSystem)}
                  value={baseRole}
                  onChange={(e) => {
                    const next = e.target.value as UserRole;
                    setBaseRole(next);
                    if (!selectedRole) setPermissions(buildMatrixFromBase(next));
                  }}
                  className="w-full px-3 py-2 rounded-xl bg-gray-50 border border-gray-200 text-xs font-bold text-[#0f1e36]"
                >
                  <option value="PROFESSOR">Docente (PROFESSOR)</option>
                  <option value="COORDENACAO">Coordenação</option>
                  <option value="SECRETARIA">Secretaria</option>
                  <option value="MARKETING">Marketing</option>
                  <option value="TI">TI</option>
                  <option value="ADMIN">Administração</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-[1fr_110px] gap-3">
              <input
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Descrição resumida das responsabilidades deste perfil..."
                className="w-full px-3.5 py-2 rounded-xl bg-gray-50 border border-gray-200 text-xs text-[#0f1e36]"
              />
              <input
                type="color"
                value={color}
                onChange={(e) => setColor(e.target.value)}
                className="w-full h-9 rounded-xl border border-gray-200 cursor-pointer bg-white p-1"
                title="Cor do badge"
              />
            </div>

            <UserPermissionsStep permissions={permissions} onChange={handlePermissionChange} />

            <div className="pt-3 border-t border-gray-200/80 flex items-center justify-between">
              {selectedRole && !selectedRole.isSystem ? (
                <button
                  type="button"
                  onClick={async () => {
                    await onDeleteRole(selectedRole.id);
                    setSelectedId("new");
                  }}
                  className="px-3.5 py-2 rounded-xl text-xs font-bold text-rose-600 hover:bg-rose-50 flex items-center gap-1.5"
                >
                  <Trash2 size={14} /> Excluir Role
                </button>
              ) : (
                <span className="text-[11px] text-gray-400">
                  {selectedRole?.isSystem ? "Role nativa: você pode calibrar seus módulos padrão." : "Preencha os dados e defina os módulos."}
                </span>
              )}

              <button
                type="submit"
                disabled={isSaving}
                className="px-5 py-2.5 rounded-xl bg-[#0f1e36] text-white text-xs font-bold hover:bg-[#0f1e36]/90 flex items-center gap-1.5"
              >
                <Check size={14} />
                {isSaving ? "Salvando..." : selectedRole ? "Salvar Alterações" : "Criar Nova Role"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
