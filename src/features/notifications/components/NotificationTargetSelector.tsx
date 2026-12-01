interface NotificationTargetSelectorProps {
  targetUserId: string;
  onTargetUserChange: (v: string) => void;
  targetRoles: string[];
  onClearTargets: () => void;
  onClearUserAndSelectRole: (role: string) => void;
  usersList: any[];
}

const ROLE_OPTIONS = [
  { id: "PROFESSOR", label: "👩‍🏫 Professores" },
  { id: "SECRETARIA", label: "📋 Secretaria" },
  { id: "COORDENACAO", label: "🎓 Coordenação" },
  { id: "ADMIN", label: "⚙️ Administração" },
];

export function NotificationTargetSelector({
  targetUserId,
  onTargetUserChange,
  targetRoles,
  onClearTargets,
  onClearUserAndSelectRole,
  usersList,
}: NotificationTargetSelectorProps) {
  return (
    <>
      <div className="space-y-3">
        <label className="text-xs font-bold text-[#0f1e36]">Destinatários (Setores)</label>
        <div className="flex flex-wrap gap-3">
          <label className="flex items-center gap-2 cursor-pointer bg-gray-50 border border-gray-200 px-3 py-2 rounded-xl">
            <input
              type="checkbox"
              checked={targetRoles.length === 0 && !targetUserId}
              onChange={onClearTargets}
              className="rounded text-[#44abff] focus:ring-[#44abff]"
            />
            <span className="text-xs font-semibold text-gray-700">📢 Todos (Global)</span>
          </label>
          {ROLE_OPTIONS.map((role) => (
            <label
              key={role.id}
              className={`flex items-center gap-2 cursor-pointer border px-3 py-2 rounded-xl transition-colors ${
                targetRoles.includes(role.id) ? "bg-blue-50/50 border-[#44abff]/40" : "bg-gray-50 border-gray-200 hover:bg-gray-100"
              }`}
            >
              <input
                type="checkbox"
                checked={targetRoles.includes(role.id)}
                onChange={() => onClearUserAndSelectRole(role.id)}
                className="rounded text-[#44abff] focus:ring-[#44abff]"
              />
              <span className="text-xs font-semibold text-gray-700">{role.label}</span>
            </label>
          ))}
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-bold text-[#0f1e36]">Ou Usuário Específico</label>
        <select
          value={targetUserId}
          onChange={(e) => onTargetUserChange(e.target.value)}
          className="w-full text-xs p-3 rounded-2xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#44abff]/30 focus:border-[#44abff] bg-white text-[#0f1e36]"
        >
          <option value="">Nenhum (usar regras acima)</option>
          {usersList.map((u) => (
            <option key={u.id} value={u.id}>
              👤 {u.name || (u.firstName ? `${u.firstName} ${u.lastName ?? ""}` : u.email)} ({u.role})
            </option>
          ))}
        </select>
      </div>
    </>
  );
}
