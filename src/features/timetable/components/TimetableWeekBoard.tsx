import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronDown, ChevronLeft, ChevronRight, Clock, Filter, MapPin, Pencil, StickyNote, Trash2, X } from "lucide-react";
import { EmptyState } from "@/components/common";
import {
  WEEK_DAYS,
  type ClassScheduleSlot,
  type SchedulePeriodTemplate,
  type SchoolClassGroup,
  type TeacherScheduleNote,
  type TimetableTeacherOption,
} from "../types/timetable.types";

interface TimetableWeekBoardProps {
  canManage: boolean;
  weekDates: Record<number, string>;
  canGoPrevWeek: boolean;
  canGoNextWeek: boolean;
  onPrevWeek: () => void;
  onNextWeek: () => void;
  onTodayWeek: () => void;
  teachers: TimetableTeacherOption[];
  classGroups: SchoolClassGroup[];
  periods: SchedulePeriodTemplate[];
  selectedTeacherId: string;
  selectedClassGroupId: string;
  onTeacherChange: (id: string) => void;
  onClassGroupChange: (id: string) => void;
  slots: ClassScheduleSlot[];
  notes: TeacherScheduleNote[];
  onSelectLessonForNote: (slot: ClassScheduleSlot, lessonDate: string) => void;
  onEditSlot: (slot: ClassScheduleSlot) => void;
  onDeleteSlot: (slotId: string) => void;
}

function formatBrDay(iso: string): string {
  const [, m, d] = iso.split("-");
  return `${d}/${m}`;
}

export function TimetableWeekBoard(props: TimetableWeekBoardProps) {
  const [selectedSubjectId, setSelectedSubjectId] = useState("");
  const [selectedTimeSlot, setSelectedTimeSlot] = useState("");
  const [localClassGroupId, setLocalClassGroupId] = useState("");
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const filterPopoverRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isFilterOpen) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (filterPopoverRef.current && !filterPopoverRef.current.contains(event.target as Node)) {
        setIsFilterOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isFilterOpen]);

  const effectiveClassGroupId = props.canManage ? props.selectedClassGroupId : localClassGroupId;

  const availableClassGroups = useMemo(() => {
    if (props.canManage && props.classGroups.length > 0) {
      return props.classGroups.map((cg) => ({
        id: cg.id,
        label: `${cg.grade.name} — ${cg.name} (${cg.shift})`,
      }));
    }
    const map = new Map<string, string>();
    for (const s of props.slots) {
      if (!map.has(s.classGroupId)) {
        map.set(
          s.classGroupId,
          `${s.classGroup.grade.name} — ${s.classGroup.name} (${s.classGroup.shift})`
        );
      }
    }
    return Array.from(map.entries())
      .map(([id, label]) => ({ id, label }))
      .sort((a, b) => a.label.localeCompare(b.label));
  }, [props.canManage, props.classGroups, props.slots]);

  const availableSubjects = useMemo(() => {
    const map = new Map<string, string>();
    for (const s of props.slots) {
      if (!map.has(s.subjectId)) {
        map.set(s.subjectId, s.subject.name);
      }
    }
    return Array.from(map.entries())
      .map(([id, name]) => ({ id, name }))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [props.slots]);

  const availableTimes = useMemo(() => {
    const set = new Set<string>();
    for (const s of props.slots) {
      set.add(`${s.startTime}–${s.endTime}`);
    }
    return Array.from(set).sort();
  }, [props.slots]);

  const filteredSlots = useMemo(() => {
    return props.slots.filter((s) => {
      if (!props.canManage && localClassGroupId && s.classGroupId !== localClassGroupId) {
        return false;
      }
      if (selectedSubjectId && s.subjectId !== selectedSubjectId) {
        return false;
      }
      if (selectedTimeSlot && `${s.startTime}–${s.endTime}` !== selectedTimeSlot) {
        return false;
      }
      return true;
    });
  }, [props.slots, props.canManage, localClassGroupId, selectedSubjectId, selectedTimeSlot]);

  const activeFiltersCount = [
    effectiveClassGroupId,
    selectedSubjectId,
    selectedTimeSlot,
    props.canManage ? props.selectedTeacherId : "",
  ].filter(Boolean).length;

  const hasActiveFilters = activeFiltersCount > 0;

  const handleClearFilters = () => {
    setSelectedSubjectId("");
    setSelectedTimeSlot("");
    setLocalClassGroupId("");
    if (props.canManage) {
      props.onClassGroupChange("");
      props.onTeacherChange("");
    }
  };

  const activeGroup = props.classGroups.find((c) => c.id === effectiveClassGroupId);
  const milestonePeriods = props.periods
    .filter((p) => p.isBreak && (!activeGroup || p.shift === activeGroup.shift))
    .sort((a, b) => a.startTime.localeCompare(b.startTime));

  return (
    <div className="bg-white rounded-3xl border border-gray-200/80 shadow-xs p-4 sm:p-5 flex flex-col gap-4 min-h-[460px]">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-gray-100">
        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            disabled={!props.canGoPrevWeek}
            onClick={props.onPrevWeek}
            title={!props.canGoPrevWeek ? "Exibição somente a partir da semana atual" : "Semana anterior"}
            className="p-2 rounded-xl border border-gray-200 hover:bg-gray-50 text-[#0f1e36] disabled:opacity-40 cursor-pointer shrink-0"
          >
            <ChevronLeft size={16} />
          </button>
          <button
            type="button"
            onClick={props.onTodayWeek}
            className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-[#0f1e36] cursor-pointer whitespace-nowrap"
          >
            Semana Atual ({formatBrDay(props.weekDates[1])} a {formatBrDay(props.weekDates[6])})
          </button>
          <button
            type="button"
            disabled={!props.canGoNextWeek}
            onClick={props.onNextWeek}
            title={!props.canGoNextWeek ? "Limite máximo de 3 meses à frente atingido" : "Próxima semana"}
            className="p-2 rounded-xl border border-gray-200 hover:bg-gray-50 text-[#0f1e36] disabled:opacity-40 cursor-pointer shrink-0"
          >
            <ChevronRight size={16} />
          </button>
          <span className="text-[11px] text-gray-400 hidden sm:inline whitespace-nowrap">
            Navegação até +3 meses
          </span>
        </div>

        <div className="relative flex items-center gap-2" ref={filterPopoverRef}>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleClearFilters}
              title="Limpar filtros"
              className="inline-flex items-center gap-1 px-2.5 py-2 rounded-xl border border-rose-200 bg-rose-50/70 hover:bg-rose-100 text-xs font-bold text-rose-600 cursor-pointer transition-colors"
            >
              <X size={13} />
              <span>Limpar</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setIsFilterOpen((prev) => !prev)}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
              isFilterOpen || hasActiveFilters
                ? "bg-[#0f1e36] text-white border-[#0f1e36] shadow-xs"
                : "bg-slate-50 hover:bg-slate-100 text-[#0f1e36] border-gray-200"
            }`}
          >
            <Filter size={14} className={isFilterOpen || hasActiveFilters ? "text-[#44abff]" : "text-[#44abff]"} />
            <span>Filtros</span>
            {activeFiltersCount > 0 && (
              <span className="px-1.5 py-0.5 rounded-full bg-[#44abff] text-[#0f1e36] text-[10px] font-black leading-none">
                {activeFiltersCount}
              </span>
            )}
            <ChevronDown
              size={14}
              className={`transition-transform ${isFilterOpen ? "rotate-180" : ""}`}
            />
          </button>

          {isFilterOpen && (
            <div className="absolute right-0 top-full mt-2 w-80 sm:w-96 z-30 bg-white rounded-2xl border border-gray-200 shadow-xl p-4 space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-gray-100">
                <span className="text-xs font-black text-[#0f1e36] flex items-center gap-1.5">
                  <Filter size={13} className="text-[#44abff]" />
                  Filtrar Grade Horária
                </span>
                <button
                  type="button"
                  onClick={() => setIsFilterOpen(false)}
                  className="p-1 rounded-lg text-gray-400 hover:bg-gray-100 cursor-pointer"
                >
                  <X size={14} />
                </button>
              </div>

              <div className="space-y-2.5">
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-gray-500">Turma</label>
                  <select
                    value={effectiveClassGroupId}
                    onChange={(e) =>
                      props.canManage
                        ? props.onClassGroupChange(e.target.value)
                        : setLocalClassGroupId(e.target.value)
                    }
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-gray-200 text-xs font-bold text-[#0f1e36]"
                  >
                    <option value="">Todas as Turmas</option>
                    {availableClassGroups.map((cg) => (
                      <option key={cg.id} value={cg.id}>
                        {cg.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-gray-500">Matéria / Disciplina</label>
                  <select
                    value={selectedSubjectId}
                    onChange={(e) => setSelectedSubjectId(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-gray-200 text-xs font-bold text-[#0f1e36]"
                  >
                    <option value="">Todas as Matérias</option>
                    {availableSubjects.map((sub) => (
                      <option key={sub.id} value={sub.id}>
                        {sub.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-gray-500">Horário</label>
                  <select
                    value={selectedTimeSlot}
                    onChange={(e) => setSelectedTimeSlot(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-gray-200 text-xs font-bold text-[#0f1e36]"
                  >
                    <option value="">Todos os Horários</option>
                    {availableTimes.map((time) => (
                      <option key={time} value={time}>
                        {time}
                      </option>
                    ))}
                  </select>
                </div>

                {props.canManage && (
                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-gray-500">Professor</label>
                    <select
                      value={props.selectedTeacherId}
                      onChange={(e) => props.onTeacherChange(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-gray-200 text-xs font-bold text-[#0f1e36]"
                    >
                      <option value="">Todos os Professores</option>
                      {props.teachers.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.name}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-gray-100">
                <button
                  type="button"
                  disabled={!hasActiveFilters}
                  onClick={handleClearFilters}
                  className="text-xs font-bold text-gray-500 hover:text-rose-600 disabled:opacity-40 cursor-pointer"
                >
                  Limpar tudo
                </button>
                <button
                  type="button"
                  onClick={() => setIsFilterOpen(false)}
                  className="px-3.5 py-1.5 rounded-xl bg-[#0f1e36] text-white text-xs font-bold cursor-pointer"
                >
                  Aplicar
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {milestonePeriods.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 px-3 py-2 rounded-2xl bg-slate-50 border border-gray-200/80">
          <span className="text-[10px] font-black uppercase tracking-wider text-gray-500 flex items-center gap-1">
            <Clock size={12} className="text-[#44abff]" />
            Entrada, Intervalos & Saída:
          </span>
          {milestonePeriods.map((p) => (
            <span
              key={p.id}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-white border border-gray-200 text-[11px] font-bold text-[#0f1e36]"
            >
              <span className="text-[#00629e] tabular-nums">
                {p.startTime}–{p.endTime}
              </span>
              <span>{p.label}</span>
              <span className="text-[10px] font-semibold text-gray-400">({p.shift})</span>
            </span>
          ))}
        </div>
      )}

      {filteredSlots.length === 0 ? (
        <div className="flex-1 flex items-center justify-center">
          <EmptyState
            title="Nenhuma aula cadastrada para este filtro"
            description="Quando a coordenação alocar os horários, o quadro semanal completo aparecerá aqui."
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-6 gap-3 flex-1">
          {WEEK_DAYS.map((wd) => {
            const dateIso = props.weekDates[wd.day];
            const daySlots = filteredSlots.filter((s) => s.dayOfWeek === wd.day);

            return (
              <div key={wd.day} className="rounded-2xl border border-gray-200/80 bg-slate-50/60 p-3 flex flex-col gap-2.5">
                <div className="flex items-center justify-between border-b border-gray-200/70 pb-2">
                  <span className="text-xs font-black text-[#0f1e36]">{wd.short}</span>
                  <span className="text-[11px] font-bold text-[#44abff] tabular-nums">{formatBrDay(dateIso)}</span>
                </div>

                {daySlots.length === 0 ? (
                  <p className="text-[11px] text-gray-400 text-center py-6">Sem aulas</p>
                ) : (
                  daySlots.map((slot) => {
                    const dayNotes = props.notes.filter(
                      (n) => n.slotId === slot.id && n.lessonDate.slice(0, 10) === dateIso
                    );
                    return (
                      <div
                        key={slot.id}
                        onClick={() => props.onSelectLessonForNote(slot, dateIso)}
                        className="p-2.5 rounded-xl bg-white border border-gray-200/90 hover:border-[#44abff] shadow-2xs transition-all cursor-pointer group relative space-y-1"
                      >
                        <div className="flex items-center justify-between text-[11px] font-black text-[#0f1e36]">
                          <span className="tabular-nums text-[#00629e]">
                            {slot.startTime} – {slot.endTime}
                          </span>
                          {props.canManage && (
                            <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  props.onEditSlot(slot);
                                }}
                                className="text-gray-400 hover:text-[#00629e] p-0.5"
                                title="Editar aula (fixa ou somente nesta semana)"
                              >
                                <Pencil size={12} />
                              </button>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  props.onDeleteSlot(slot.id);
                                }}
                                className="text-gray-400 hover:text-rose-600 p-0.5"
                                title="Remover horário"
                              >
                                <Trash2 size={12} />
                              </button>
                            </div>
                          )}
                        </div>
                        {(slot.validFrom || slot.validUntil) && (
                          <span className="inline-block px-1.5 py-0.5 rounded-md bg-amber-50 border border-amber-200 text-amber-700 text-[9px] font-bold">
                            Programação desta semana
                          </span>
                        )}
                        <p className="text-xs font-bold text-[#0f1e36] leading-snug">{slot.subject.name}</p>
                        <p className="text-[11px] text-gray-600">
                          {slot.classGroup.grade.name} • <strong>{slot.classGroup.name}</strong>
                        </p>
                        <p className="text-[11px] text-gray-500 flex items-center gap-1">
                          <MapPin size={11} className="text-[#44abff]" />
                          <span>{slot.room || slot.classGroup.defaultRoom || "Sala padrão"}</span>
                        </p>
                        {props.canManage && (
                          <p className="text-[10px] text-gray-400 truncate">Prof. {slot.teacher.name}</p>
                        )}
                        {dayNotes.length > 0 && (
                          <div className="pt-1">
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-700 text-[10px] font-bold">
                              <StickyNote size={10} /> {dayNotes.length} anotação(ões)
                            </span>
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
