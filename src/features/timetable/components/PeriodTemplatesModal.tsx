import { useState, type FormEvent } from "react";
import { Clock, Coffee, DoorOpen, LogOut, Plus, Trash2, X } from "lucide-react";
import type { SchedulePeriodTemplate, SchoolShift } from "../types/timetable.types";

type PeriodKind = "ENTRADA" | "AULA" | "INTERVALO" | "SAIDA";

const SHIFT_LABELS: Record<SchoolShift, string> = {
  MANHA: "Manhã",
  TARDE: "Tarde",
  INTEGRAL: "Integral",
  NOITE: "Noite",
};

const KIND_PRESETS: Record<
  PeriodKind,
  { title: string; defaultLabel: string; isBreak: boolean; badgeClass: string }
> = {
  ENTRADA: {
    title: "Entrada",
    defaultLabel: "Entrada",
    isBreak: true,
    badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  AULA: {
    title: "Tempo de Aula",
    defaultLabel: "1º Tempo",
    isBreak: false,
    badgeClass: "bg-sky-50 text-[#00629e] border-sky-200",
  },
  INTERVALO: {
    title: "Intervalo / Recreio",
    defaultLabel: "Intervalo",
    isBreak: true,
    badgeClass: "bg-amber-50 text-amber-700 border-amber-200",
  },
  SAIDA: {
    title: "Saída",
    defaultLabel: "Saída",
    isBreak: true,
    badgeClass: "bg-rose-50 text-rose-700 border-rose-200",
  },
};

function inferPeriodKind(p: SchedulePeriodTemplate): PeriodKind {
  if (!p.isBreak) return "AULA";
  const lower = p.label.toLowerCase();
  if (lower.includes("entrada") || lower.includes("acolhida")) return "ENTRADA";
  if (lower.includes("saída") || lower.includes("saida")) return "SAIDA";
  return "INTERVALO";
}

export function PeriodTemplatesModal({
  isOpen,
  onClose,
  periods,
  onCreate,
  onDelete,
}: {
  isOpen: boolean;
  onClose: () => void;
  periods: SchedulePeriodTemplate[];
  onCreate: (data: {
    shift: SchoolShift;
    label: string;
    startTime: string;
    endTime: string;
    order?: number;
    isBreak?: boolean;
  }) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}) {
  const [shift, setShift] = useState<SchoolShift>("MANHA");
  const [kind, setKind] = useState<PeriodKind>("INTERVALO");
  const [label, setLabel] = useState("Intervalo");
  const [startTime, setStartTime] = useState("09:30");
  const [endTime, setEndTime] = useState("09:50");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  if (!isOpen) return null;

  const shiftPeriods = periods
    .filter((p) => p.shift === shift)
    .sort((a, b) => a.startTime.localeCompare(b.startTime));

  const handleSelectKind = (nextKind: PeriodKind) => {
    setKind(nextKind);
    setLabel(KIND_PRESETS[nextKind].defaultLabel);
    if (nextKind === "ENTRADA") {
      setStartTime(shift === "TARDE" ? "13:00" : "07:00");
      setEndTime(shift === "TARDE" ? "13:15" : "07:15");
    } else if (nextKind === "SAIDA") {
      setStartTime(shift === "TARDE" ? "17:30" : "12:00");
      setEndTime(shift === "TARDE" ? "17:45" : "12:15");
    } else if (nextKind === "INTERVALO") {
      setStartTime(shift === "TARDE" ? "15:10" : "09:40");
      setEndTime(shift === "TARDE" ? "15:30" : "10:00");
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!label.trim()) return;
    setError(null);
    setSaving(true);
    try {
      await onCreate({
        shift,
        label: label.trim(),
        startTime,
        endTime,
        order: shiftPeriods.length + 1,
        isBreak: KIND_PRESETS[kind].isBreak,
      });
    } catch (err: any) {
      setError(err?.message || "Erro ao cadastrar horário.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#0f1e36]/55 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-xl w-full p-6 border border-gray-200 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-black text-[#0f1e36] flex items-center gap-2">
              <Clock size={17} className="text-[#44abff]" />
              Horários, Entrada, Intervalos e Saída
            </h3>
            <p className="text-[11px] text-gray-500 mt-0.5">
              Defina os marcos de entrada, tempos de aula, intervalos/almoço e saída por turno.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full text-gray-400 hover:bg-gray-100 cursor-pointer"
          >
            <X size={17} />
          </button>
        </div>

        <div className="flex flex-wrap gap-1.5 p-1 rounded-2xl bg-slate-100">
          {(["MANHA", "TARDE", "INTEGRAL", "NOITE"] as SchoolShift[]).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setShift(s)}
              className={`flex-1 py-1.5 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                shift === s
                  ? "bg-[#0f1e36] text-white shadow-xs"
                  : "text-gray-600 hover:text-[#0f1e36]"
              }`}
            >
              {SHIFT_LABELS[s]}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="p-4 rounded-2xl bg-slate-50 border border-gray-200/80 space-y-3">
          {error && (
            <p className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold">
              {error}
            </p>
          )}

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {(
              [
                { k: "ENTRADA", icon: DoorOpen, text: "Entrada" },
                { k: "AULA", icon: Clock, text: "Aula" },
                { k: "INTERVALO", icon: Coffee, text: "Intervalo" },
                { k: "SAIDA", icon: LogOut, text: "Saída" },
              ] as const
            ).map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.k}
                  type="button"
                  onClick={() => handleSelectKind(item.k)}
                  className={`flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                    kind === item.k
                      ? "bg-[#0f1e36] text-white border-[#0f1e36]"
                      : "bg-white text-[#0f1e36] border-gray-200 hover:border-[#44abff]"
                  }`}
                >
                  <Icon size={13} />
                  <span>{item.text}</span>
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
            <input
              required
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              placeholder="Ex: Entrada, 1º Tempo, Intervalo, Almoço, Saída"
              className="sm:col-span-6 px-3 py-2 rounded-xl bg-white border border-gray-200 text-xs font-semibold text-[#0f1e36]"
            />
            <input
              type="time"
              required
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              className="sm:col-span-3 px-2.5 py-2 rounded-xl bg-white border border-gray-200 text-xs font-bold text-[#0f1e36]"
            />
            <input
              type="time"
              required
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
              className="sm:col-span-3 px-2.5 py-2 rounded-xl bg-white border border-gray-200 text-xs font-bold text-[#0f1e36]"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full py-2 rounded-xl bg-[#0f1e36] text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
          >
            <Plus size={14} className="text-[#44abff]" />
            {saving ? "Adicionando..." : `Adicionar no turno ${SHIFT_LABELS[shift]}`}
          </button>
        </form>

        <div className="space-y-2">
          <p className="text-[11px] font-bold uppercase tracking-wider text-gray-400">
            Grade de horários — {SHIFT_LABELS[shift]} ({shiftPeriods.length})
          </p>
          {shiftPeriods.length === 0 ? (
            <p className="text-xs text-gray-400 text-center py-5 border border-dashed border-gray-200 rounded-2xl">
              Nenhum horário, intervalo, entrada ou saída definido para este turno.
            </p>
          ) : (
            <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1">
              {shiftPeriods.map((p) => {
                const pKind = inferPeriodKind(p);
                return (
                  <div
                    key={p.id}
                    className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-white border border-gray-200/80"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="text-xs font-black text-[#00629e] tabular-nums">
                        {p.startTime} – {p.endTime}
                      </span>
                      <span className="text-xs font-bold text-[#0f1e36] truncate">{p.label}</span>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-lg border ${KIND_PRESETS[pKind].badgeClass}`}
                      >
                        {KIND_PRESETS[pKind].title}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => void onDelete(p.id)}
                      className="p-1.5 rounded-lg text-gray-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                      title="Remover horário"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
