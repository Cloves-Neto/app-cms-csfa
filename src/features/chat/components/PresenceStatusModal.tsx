import { useState, type FormEvent } from "react";
import { CalendarClock, Check, Clock, Trash2, X } from "lucide-react";
import {
  PRESENCE_BADGE_MAP,
  type PresenceStatus,
  type UserPresenceItem,
} from "../types/chat.types";

interface PresenceStatusModalProps {
  isOpen: boolean;
  onClose: () => void;
  myPresence: UserPresenceItem | null;
  onSave: (payload: {
    manualStatus?: PresenceStatus;
    customMessage?: string | null;
    untilTime?: string | null;
    scheduledStatus?: PresenceStatus | null;
    scheduledMessage?: string | null;
    scheduledFrom?: string | null;
    scheduledUntil?: string | null;
    clearSchedule?: boolean;
  }) => Promise<void>;
}

const SELECTABLE_STATUSES: PresenceStatus[] = [
  "ONLINE",
  "BUSY",
  "IN_MEETING",
  "IN_CLASS",
  "AWAY",
  "APPEAR_OFFLINE",
];

function buildTodayIsoTime(hhmm: string): string | null {
  if (!hhmm) return null;
  const [h, m] = hhmm.split(":").map(Number);
  const d = new Date();
  d.setHours(h, m, 0, 0);
  if (d.getTime() <= Date.now()) {
    d.setDate(d.getDate() + 1);
  }
  return d.toISOString();
}

export function PresenceStatusModal({
  isOpen,
  onClose,
  myPresence,
  onSave,
}: PresenceStatusModalProps) {
  const [mode, setMode] = useState<"now" | "schedule">("now");
  const [status, setStatus] = useState<PresenceStatus>(myPresence?.manualStatus || "ONLINE");
  const [customMessage, setCustomMessage] = useState(myPresence?.customMessage || "");
  const [untilHHMM, setUntilHHMM] = useState("");

  // Agendamento "De HH:mm até HH:mm" (ex: Em reunião de 13h até 15h)
  const [schedStatus, setSchedStatus] = useState<PresenceStatus>("IN_MEETING");
  const [schedFrom, setSchedFrom] = useState("13:00");
  const [schedUntil, setSchedUntil] = useState("15:00");
  const [schedMsg, setSchedMsg] = useState("");
  const [saving, setSaving] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (mode === "now") {
        await onSave({
          manualStatus: status,
          customMessage: customMessage.trim() || null,
          untilTime: untilHHMM ? buildTodayIsoTime(untilHHMM) : null,
        });
      } else {
        const base = new Date();
        const [fh, fm] = schedFrom.split(":").map(Number);
        const [uh, um] = schedUntil.split(":").map(Number);
        const fromDate = new Date(base);
        fromDate.setHours(fh, fm, 0, 0);
        const untilDate = new Date(base);
        untilDate.setHours(uh, um, 0, 0);
        await onSave({
          scheduledStatus: schedStatus,
          scheduledFrom: fromDate.toISOString(),
          scheduledUntil: untilDate.toISOString(),
          scheduledMessage: schedMsg.trim() || null,
        });
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#0f1e36]/60 backdrop-blur-xs flex items-center justify-center p-4">
      <form onSubmit={handleSubmit} className="bg-white rounded-3xl max-w-md w-full p-6 border border-gray-200 shadow-2xl space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-black text-[#0f1e36]">Status de Presença (Estilo MSN)</h3>
            <p className="text-xs text-gray-500">Defina seu status atual ou programe um horário.</p>
          </div>
          <button type="button" onClick={onClose} className="p-1.5 rounded-full text-gray-400 hover:bg-gray-100">
            <X size={18} />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-1.5 p-1 rounded-2xl bg-slate-100">
          <button
            type="button"
            onClick={() => setMode("now")}
            className={`py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer ${
              mode === "now" ? "bg-[#0f1e36] text-white" : "text-gray-600"
            }`}
          >
            <Clock size={13} /> Status Agora / Até...
          </button>
          <button
            type="button"
            onClick={() => setMode("schedule")}
            className={`py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer ${
              mode === "schedule" ? "bg-[#0f1e36] text-white" : "text-gray-600"
            }`}
          >
            <CalendarClock size={13} /> Programar Janela
          </button>
        </div>

        {mode === "now" ? (
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-2">
              {SELECTABLE_STATUSES.map((st) => {
                const info = PRESENCE_BADGE_MAP[st];
                return (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStatus(st)}
                    className={`p-2.5 rounded-xl border text-left text-xs font-bold flex items-center gap-2 cursor-pointer ${
                      status === st ? "border-[#44abff] bg-[#44abff]/10 text-[#0f1e36]" : "border-gray-200 text-gray-600"
                    }`}
                  >
                    <span className={`w-2.5 h-2.5 rounded-full ${info.dotClass}`} />
                    <span>{info.label}</span>
                  </button>
                );
              })}
            </div>

            <div>
              <label className="block text-[11px] font-bold text-gray-500 uppercase mb-1">
                Manter até (opcional — ex: até 15:00)
              </label>
              <input
                type="time"
                value={untilHHMM}
                onChange={(e) => setUntilHHMM(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-gray-200 text-xs font-bold text-[#0f1e36]"
              />
            </div>

            <input
              value={customMessage}
              onChange={(e) => setCustomMessage(e.target.value)}
              placeholder="Recado rápido (ex: Atendimento aos pais na Coordenação)"
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-gray-200 text-xs text-[#0f1e36]"
            />
          </div>
        ) : (
          <div className="space-y-3">
            <select
              value={schedStatus}
              onChange={(e) => setSchedStatus(e.target.value as PresenceStatus)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-gray-200 text-xs font-bold text-[#0f1e36]"
            >
              <option value="IN_MEETING">🟣 Em reunião</option>
              <option value="IN_CLASS">🔵 Em aula</option>
              <option value="BUSY">🔴 Ocupado</option>
              <option value="AWAY">🟡 Ausente</option>
            </select>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-gray-500 uppercase mb-1">Início (De)</label>
                <input type="time" required value={schedFrom} onChange={(e) => setSchedFrom(e.target.value)} className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-gray-200 text-xs font-bold text-[#0f1e36]" />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-gray-500 uppercase mb-1">Término (Até)</label>
                <input type="time" required value={schedUntil} onChange={(e) => setSchedUntil(e.target.value)} className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-gray-200 text-xs font-bold text-[#0f1e36]" />
              </div>
            </div>
            <input
              value={schedMsg}
              onChange={(e) => setSchedMsg(e.target.value)}
              placeholder="Motivo opcional (ex: Conselho de Classe)"
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-gray-200 text-xs text-[#0f1e36]"
            />
            {myPresence?.scheduledFrom && (
              <button
                type="button"
                onClick={() => onSave({ clearSchedule: true })}
                className="text-xs font-bold text-rose-600 flex items-center gap-1 hover:underline cursor-pointer"
              >
                <Trash2 size={13} /> Cancelar programação ativa
              </button>
            )}
          </div>
        )}

        <button
          type="submit"
          disabled={saving}
          className="w-full py-2.5 rounded-xl bg-[#0f1e36] text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <Check size={14} /> {saving ? "Aplicando..." : "Confirmar Status"}
        </button>
      </form>
    </div>
  );
}
