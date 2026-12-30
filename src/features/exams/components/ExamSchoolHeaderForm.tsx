import { useState, type FormEvent } from "react";
import { Save } from "lucide-react";
import { Button } from "@/components/common";
import type { SchoolHeaderConfig } from "../types/exam.types";

interface ExamSchoolHeaderFormProps {
  config: SchoolHeaderConfig;
  onChange: (config: SchoolHeaderConfig) => void;
  onSave: (config: SchoolHeaderConfig) => Promise<void>;
}

export function ExamSchoolHeaderForm({ config, onChange, onSave }: ExamSchoolHeaderFormProps) {
  const [isSaving, setIsSaving] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await onSave(config);
      alert("Cabeçalho institucional atualizado!");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white border border-[#e2e8f0] rounded-xl p-5 space-y-3 max-w-xl shadow-xs"
    >
      <h2 className="text-sm font-bold text-[#0f1e36]">Configurar Cabeçalho do Colégio</h2>
      <input
        className="w-full bg-slate-50 border border-[#e2e8f0] rounded-xl px-3 py-2 text-xs text-[#0f1e36]"
        placeholder="Nome do Colégio"
        value={config.schoolName}
        onChange={(e) => onChange({ ...config, schoolName: e.target.value })}
        required
      />
      <input
        className="w-full bg-slate-50 border border-[#e2e8f0] rounded-xl px-3 py-2 text-xs text-[#0f1e36]"
        placeholder="URL da Logo"
        value={config.logoUrl || ""}
        onChange={(e) => onChange({ ...config, logoUrl: e.target.value })}
      />
      <label className="flex items-center gap-2 text-xs text-[#475569] cursor-pointer">
        <input
          type="checkbox"
          checked={config.showPhrase}
          onChange={(e) => onChange({ ...config, showPhrase: e.target.checked })}
        />
        Exibir frase abaixo do cabeçalho
      </label>
      {config.showPhrase && (
        <input
          className="w-full bg-slate-50 border border-[#e2e8f0] rounded-xl px-3 py-2 text-xs text-[#0f1e36]"
          placeholder="Frase institucional"
          value={config.subtitlePhrase || ""}
          onChange={(e) => onChange({ ...config, subtitlePhrase: e.target.value })}
        />
      )}
      <Button type="submit" disabled={isSaving} icon={<Save size={14} className="text-[#44abff]" />}>
        {isSaving ? "Salvando..." : "Salvar Cabeçalho"}
      </Button>
    </form>
  );
}
