import { useEffect, useState, type FormEvent } from "react";
import { X, Check } from "lucide-react";
import type { AcademicGradeOption } from "@/features/profile";
import {
  WEEK_DAYS,
  type ClassScheduleSlot,
  type SchedulePeriodTemplate,
  type SchoolClassGroup,
  type SchoolShift,
  type TimetableTeacherOption,
} from "../types/timetable.types";

const SEGMENT_ALIASES: Record<string, string[]> = {
  EDUCACAO_INFANTIL: ["EDUCACAO_INFANTIL", "educacao-infantil"],
  ANOS_INICIAIS: ["ANOS_INICIAIS", "FUNDAMENTAL_1", "ENSINO_FUNDAMENTAL_I", "anos-iniciais"],
  ANOS_FINAIS: ["ANOS_FINAIS", "FUNDAMENTAL_2", "ENSINO_FUNDAMENTAL_II", "anos-finais"],
  ENSINO_MEDIO: ["ENSINO_MEDIO", "ensino-medio"],
};

export function ClassGroupFormModal({
  isOpen,
  onClose,
  grades,
  onSave,
}: {
  isOpen: boolean;
  onClose: () => void;
  grades: AcademicGradeOption[];
  onSave: (data: {
    academicYear: number;
    segment: string;
    gradeId: string;
    name: string;
    shift: SchoolShift;
    defaultRoom?: string | null;
  }) => Promise<void>;
}) {
  const [gradeId, setGradeId] = useState("");
  const [segment, setSegment] = useState("ANOS_FINAIS");
  const [classLetter, setClassLetter] = useState("");
  const [shift, setShift] = useState<SchoolShift>("MANHA");
  const [defaultRoom, setDefaultRoom] = useState("");
  const [saving, setSaving] = useState(false);

  if (!isOpen) return null;

  const allowedSegments = SEGMENT_ALIASES[segment] ?? [segment];
  const filteredGrades = grades.filter((g) => !g.segment || allowedSegments.includes(g.segment));

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const cleanedLetter = classLetter.trim().toUpperCase();
    if (!gradeId || !cleanedLetter) return;
    const formattedName = cleanedLetter.startsWith("TURMA ") ? cleanedLetter : `Turma ${cleanedLetter}`;
    setSaving(true);
    try {
      await onSave({
        academicYear: new Date().getFullYear(),
        segment,
        gradeId,
        name: formattedName,
        shift,
        defaultRoom: defaultRoom.trim() || null,
      });
      setGradeId("");
      setClassLetter("");
      setDefaultRoom("");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#0f1e36]/55 backdrop-blur-xs flex items-center justify-center p-4">
      <form onSubmit={handleSubmit} className="bg-white rounded-3xl max-w-md w-full p-6 border border-gray-200 shadow-2xl space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-black text-[#0f1e36]">Cadastrar Nova Turma</h3>
          <button type="button" onClick={onClose} className="p-1.5 rounded-full text-gray-400 hover:bg-gray-100">
            <X size={17} />
          </button>
        </div>
        <select
          required
          value={segment}
          onChange={(e) => {
            setSegment(e.target.value);
            setGradeId("");
          }}
          className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-gray-200 text-xs font-bold text-[#0f1e36]"
        >
          <option value="EDUCACAO_INFANTIL">Educação Infantil</option>
          <option value="ANOS_INICIAIS">Fundamental I (Anos Iniciais)</option>
          <option value="ANOS_FINAIS">Fundamental II (Anos Finais)</option>
          <option value="ENSINO_MEDIO">Ensino Médio</option>
        </select>
        <select required value={gradeId} onChange={(e) => setGradeId(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-gray-200 text-xs font-bold text-[#0f1e36]">
          <option value="">Selecione a Série / Ano...</option>
          {filteredGrades.map((g) => (
            <option key={g.id} value={g.id}>{g.name}</option>
          ))}
        </select>
        <div className="grid grid-cols-2 gap-3">
          <div className="flex items-center rounded-xl bg-slate-50 border border-gray-200 overflow-hidden focus-within:border-[#44abff]">
            <span className="px-3 py-2.5 text-xs font-bold text-gray-500 bg-slate-100 border-r border-gray-200">
              Turma
            </span>
            <input
              required
              maxLength={3}
              value={classLetter}
              onChange={(e) => setClassLetter(e.target.value.replace(/[^a-zA-Z0-9]/g, "").toUpperCase())}
              placeholder="A, B, C..."
              className="w-full px-3 py-2.5 bg-transparent text-xs font-black text-[#0f1e36] uppercase outline-none"
            />
          </div>
          <select value={shift} onChange={(e) => setShift(e.target.value as SchoolShift)} className="px-3.5 py-2.5 rounded-xl bg-slate-50 border border-gray-200 text-xs font-bold text-[#0f1e36]">
            <option value="MANHA">Manhã</option>
            <option value="TARDE">Tarde</option>
            <option value="INTEGRAL">Integral</option>
          </select>
        </div>
        <input value={defaultRoom} onChange={(e) => setDefaultRoom(e.target.value)} placeholder="Sala padrão (ex: Sala 12)" className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-gray-200 text-xs text-[#0f1e36]" />
        <button type="submit" disabled={saving} className="w-full py-2.5 rounded-xl bg-[#0f1e36] text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer">
          <Check size={14} /> {saving ? "Salvando..." : "Salvar Turma"}
        </button>
      </form>
    </div>
  );
}

export function ScheduleSlotFormModal({
  isOpen,
  onClose,
  classGroups,
  grades,
  teachers,
  periods,
  weekDates,
  editingSlot,
  onSave,
  onUpdate,
}: {
  isOpen: boolean;
  onClose: () => void;
  classGroups: SchoolClassGroup[];
  grades: AcademicGradeOption[];
  teachers: TimetableTeacherOption[];
  periods: SchedulePeriodTemplate[];
  weekDates: Record<number, string>;
  editingSlot?: ClassScheduleSlot | null;
  onSave: (data: {
    classGroupId: string;
    subjectId: string;
    teacherId: string;
    periodTemplateId?: string | null;
    dayOfWeek: number;
    startTime: string;
    endTime: string;
    room?: string | null;
    validFrom?: string | null;
    validUntil?: string | null;
  }) => Promise<void>;
  onUpdate?: (
    slotId: string,
    data: {
      classGroupId: string;
      subjectId: string;
      teacherId: string;
      periodTemplateId?: string | null;
      dayOfWeek: number;
      startTime: string;
      endTime: string;
      room?: string | null;
    }
  ) => Promise<void>;
}) {
  const [classGroupId, setClassGroupId] = useState("");
  const [subjectId, setSubjectId] = useState("");
  const [teacherId, setTeacherId] = useState("");
  const [dayOfWeek, setDayOfWeek] = useState(1);
  const [periodId, setPeriodId] = useState("");
  const [startTime, setStartTime] = useState("07:10");
  const [endTime, setEndTime] = useState("08:00");
  const [room, setRoom] = useState("");
  const [onlyThisWeek, setOnlyThisWeek] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setError(null);
    if (editingSlot) {
      setClassGroupId(editingSlot.classGroupId);
      setSubjectId(editingSlot.subjectId);
      setTeacherId(editingSlot.teacherId);
      setDayOfWeek(editingSlot.dayOfWeek);
      setPeriodId(editingSlot.periodTemplateId || "");
      setStartTime(editingSlot.startTime);
      setEndTime(editingSlot.endTime);
      setRoom(editingSlot.room || "");
      setOnlyThisWeek(Boolean(editingSlot.validFrom || editingSlot.validUntil));
    } else {
      setClassGroupId("");
      setSubjectId("");
      setTeacherId("");
      setDayOfWeek(1);
      setPeriodId("");
      setStartTime("07:10");
      setEndTime("08:00");
      setRoom("");
      setOnlyThisWeek(false);
    }
  }, [isOpen, editingSlot]);

  if (!isOpen) return null;

  const selectedGroup = classGroups.find((c) => c.id === classGroupId);
  const gradeSubjects = grades.find((g) => g.id === selectedGroup?.gradeId)?.subjects || [];
  const classPeriods = periods.filter((p) => !p.isBreak && (!selectedGroup || p.shift === selectedGroup.shift));

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      const basePayload = {
        classGroupId,
        subjectId,
        teacherId,
        periodTemplateId: periodId || null,
        dayOfWeek,
        startTime,
        endTime,
        room: room.trim() || selectedGroup?.defaultRoom || null,
      };

      const isEditingFixedAsWeekly =
        editingSlot && !editingSlot.validFrom && !editingSlot.validUntil && onlyThisWeek;

      if (editingSlot && !isEditingFixedAsWeekly && onUpdate) {
        await onUpdate(editingSlot.id, basePayload);
      } else {
        await onSave({
          ...basePayload,
          validFrom: onlyThisWeek ? weekDates[1] : null,
          validUntil: onlyThisWeek ? weekDates[6] : null,
        });
      }
    } catch (err: any) {
      setError(err?.message || "Conflito ou erro ao alocar aula.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#0f1e36]/55 backdrop-blur-xs flex items-center justify-center p-4">
      <form onSubmit={handleSubmit} className="bg-white rounded-3xl max-w-lg w-full p-6 border border-gray-200 shadow-2xl space-y-3.5">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-black text-[#0f1e36]">
            {editingSlot ? "Editar Card da Grade" : "Alocar Aula na Grade"}
          </h3>
          <button type="button" onClick={onClose} className="p-1.5 rounded-full text-gray-400 hover:bg-gray-100"><X size={17} /></button>
        </div>
        {error && <p className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold">{error}</p>}
        <select required value={classGroupId} onChange={(e) => { setClassGroupId(e.target.value); setSubjectId(""); }} className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-gray-200 text-xs font-bold text-[#0f1e36]">
          <option value="">1. Selecione a Turma...</option>
          {classGroups.map((c) => <option key={c.id} value={c.id}>{c.grade.name} — {c.name} ({c.shift})</option>)}
        </select>
        <select required value={subjectId} onChange={(e) => setSubjectId(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-gray-200 text-xs font-bold text-[#0f1e36]">
          <option value="">2. Selecione a Disciplina...</option>
          {gradeSubjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
        <select required value={teacherId} onChange={(e) => setTeacherId(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-gray-200 text-xs font-bold text-[#0f1e36]">
          <option value="">3. Selecione o Professor Responsável...</option>
          {teachers.map((t) => <option key={t.id} value={t.id}>{t.name} ({t.email})</option>)}
        </select>
        <div className="grid grid-cols-2 gap-3">
          <select value={dayOfWeek} onChange={(e) => setDayOfWeek(Number(e.target.value))} className="px-3.5 py-2.5 rounded-xl bg-slate-50 border border-gray-200 text-xs font-bold text-[#0f1e36]">
            {WEEK_DAYS.map((d) => <option key={d.day} value={d.day}>{d.label}</option>)}
          </select>
          <select
            value={periodId}
            onChange={(e) => {
              const pid = e.target.value;
              setPeriodId(pid);
              const found = periods.find((p) => p.id === pid);
              if (found) { setStartTime(found.startTime); setEndTime(found.endTime); }
            }}
            className="px-3.5 py-2.5 rounded-xl bg-slate-50 border border-gray-200 text-xs font-bold text-[#0f1e36]"
          >
            <option value="">Horário Livre Customizado</option>
            {classPeriods.map((p) => <option key={p.id} value={p.id}>{p.label} ({p.startTime}–{p.endTime})</option>)}
          </select>
        </div>
        <div className="grid grid-cols-3 gap-3">
          <input type="time" required value={startTime} onChange={(e) => setStartTime(e.target.value)} className="px-3 py-2 rounded-xl bg-slate-50 border border-gray-200 text-xs font-bold text-[#0f1e36]" />
          <input type="time" required value={endTime} onChange={(e) => setEndTime(e.target.value)} className="px-3 py-2 rounded-xl bg-slate-50 border border-gray-200 text-xs font-bold text-[#0f1e36]" />
          <input value={room} onChange={(e) => setRoom(e.target.value)} placeholder={selectedGroup?.defaultRoom || "Sala / Lab"} className="px-3 py-2 rounded-xl bg-slate-50 border border-gray-200 text-xs text-[#0f1e36]" />
        </div>
        <label className="flex items-center gap-2.5 p-3 rounded-xl bg-amber-50/70 border border-amber-200/80 cursor-pointer">
          <input
            type="checkbox"
            checked={onlyThisWeek}
            onChange={(e) => setOnlyThisWeek(e.target.checked)}
            className="rounded border-amber-300 text-[#0f1e36]"
          />
          <span className="text-xs font-bold text-[#0f1e36]">
            Aplicar somente nesta semana ({weekDates[1]?.split("-").reverse().slice(0, 2).join("/")} a{" "}
            {weekDates[6]?.split("-").reverse().slice(0, 2).join("/")})
          </span>
        </label>
        <button type="submit" disabled={saving} className="w-full py-2.5 rounded-xl bg-[#0f1e36] text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer">
          <Check size={14} /> {saving ? "Validando conflitos..." : editingSlot ? "Salvar Alterações" : "Alocar na Grade"}
        </button>
      </form>
    </div>
  );
}
