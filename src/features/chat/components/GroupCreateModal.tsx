import { useState, type FormEvent } from "react";
import { Check, Users, X } from "lucide-react";
import type { UserPresenceItem } from "../types/chat.types";

interface GroupCreateModalProps {
  isOpen: boolean;
  onClose: () => void;
  users: UserPresenceItem[];
  onCreate: (data: {
    title: string;
    description?: string | null;
    departmentTag?: string | null;
    participantIds: string[];
  }) => Promise<void>;
}

export function GroupCreateModal({
  isOpen,
  onClose,
  users,
  onCreate,
}: GroupCreateModalProps) {
  const [title, setTitle] = useState("");
  const [departmentTag, setDepartmentTag] = useState("Coordenação");
  const [description, setDescription] = useState("");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);

  if (!isOpen) return null;

  const toggleUser = (uid: string) => {
    setSelectedIds((prev) =>
      prev.includes(uid) ? prev.filter((id) => id !== uid) : [...prev, uid]
    );
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || selectedIds.length === 0) return;
    setSaving(true);
    try {
      await onCreate({
        title: title.trim(),
        departmentTag: departmentTag.trim() || null,
        description: description.trim() || null,
        participantIds: selectedIds,
      });
      setTitle("");
      setDescription("");
      setSelectedIds([]);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#0f1e36]/60 backdrop-blur-xs flex items-center justify-center p-4">
      <form onSubmit={handleSubmit} className="bg-white rounded-3xl max-w-lg w-full p-6 border border-gray-200 shadow-2xl space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Users size={19} className="text-[#44abff]" />
            <h3 className="text-base font-black text-[#0f1e36]">Novo Grupo / Canal por Setor</h3>
          </div>
          <button type="button" onClick={onClose} className="p-1.5 rounded-full text-gray-400 hover:bg-gray-100">
            <X size={18} />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Ex: Docentes — Anos Finais"
            className="px-3.5 py-2.5 rounded-xl bg-slate-50 border border-gray-200 text-xs font-bold text-[#0f1e36]"
          />
          <select
            value={departmentTag}
            onChange={(e) => setDepartmentTag(e.target.value)}
            className="px-3.5 py-2.5 rounded-xl bg-slate-50 border border-gray-200 text-xs font-bold text-[#0f1e36]"
          >
            <option value="Coordenação">Coordenação</option>
            <option value="Educação Infantil">Educação Infantil</option>
            <option value="Anos Iniciais">Anos Iniciais</option>
            <option value="Anos Finais">Anos Finais</option>
            <option value="Ensino Médio">Ensino Médio</option>
            <option value="Secretaria & Adm">Secretaria & Adm</option>
            <option value="Geral CSFA">Geral CSFA</option>
          </select>
        </div>

        <input
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Objetivo do grupo (opcional)..."
          className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-gray-200 text-xs text-[#0f1e36]"
        />

        <div>
          <p className="text-[11px] font-bold text-gray-500 uppercase mb-2">
            Participantes ({selectedIds.length} selecionados)
          </p>
          <div className="max-h-52 overflow-y-auto divide-y divide-gray-100 border border-gray-200 rounded-2xl">
            {users.map((u) => {
              const checked = selectedIds.includes(u.userId);
              return (
                <button
                  key={u.userId}
                  type="button"
                  onClick={() => toggleUser(u.userId)}
                  className={`w-full px-3.5 py-2.5 text-left flex items-center justify-between text-xs transition-colors cursor-pointer ${
                    checked ? "bg-[#44abff]/10 font-bold text-[#0f1e36]" : "hover:bg-slate-50 text-gray-700"
                  }`}
                >
                  <span className="truncate">
                    {u.name}{" "}
                    <span className="text-[11px] text-gray-400">• {u.jobTitle || u.role}</span>
                  </span>
                  {checked && <Check size={14} className="text-[#0f1e36] shrink-0" />}
                </button>
              );
            })}
          </div>
        </div>

        <button
          type="submit"
          disabled={saving || selectedIds.length === 0}
          className="w-full py-2.5 rounded-xl bg-[#0f1e36] text-white text-xs font-bold disabled:opacity-50 cursor-pointer"
        >
          {saving ? "Criando grupo..." : "Criar Grupo no Chat"}
        </button>
      </form>
    </div>
  );
}
