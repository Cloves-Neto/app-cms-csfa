import { useState, useEffect, useCallback, useMemo } from "react";
import { useAuth } from "@/features/auth";
import type { AcademicGradeOption } from "@/features/profile";
import { timetableService, type TimetableService } from "../services/timetable.service";
import type {
  ClassScheduleSlot,
  ScheduleNoteType,
  SchedulePeriodTemplate,
  SchoolClassGroup,
  SchoolShift,
  TeacherScheduleNote,
  TimetableTeacherOption,
} from "../types/timetable.types";

function getMondayOfWeek(date: Date): Date {
  const d = new Date(date);
  const day = d.getDay(); // 0=Dom .. 6=Sáb
  const diff = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diff);
  d.setHours(0, 0, 0, 0);
  return d;
}

function toIsoDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function useTimetable(service: TimetableService = timetableService) {
  const { user } = useAuth();
  const roleUpper = String(user?.role || "PROFESSOR").toUpperCase();
  const canManage = ["ADMIN", "TI", "COORDENACAO"].includes(roleUpper);

  const [weekStart, setWeekStart] = useState<Date>(() => getMondayOfWeek(new Date()));
  const [selectedTeacherId, setSelectedTeacherId] = useState<string>("");
  const [selectedClassGroupId, setSelectedClassGroupId] = useState<string>("");

  const [periods, setPeriods] = useState<SchedulePeriodTemplate[]>([]);
  const [classGroups, setClassGroups] = useState<SchoolClassGroup[]>([]);
  const [teachers, setTeachers] = useState<TimetableTeacherOption[]>([]);
  const [grades, setGrades] = useState<AcademicGradeOption[]>([]);

  const [slots, setSlots] = useState<ClassScheduleSlot[]>([]);
  const [notes, setNotes] = useState<TeacherScheduleNote[]>([]);
  const [currentClass, setCurrentClass] = useState<ClassScheduleSlot | null>(null);
  const [nextClass, setNextClass] = useState<ClassScheduleSlot | null>(null);

  const [isLoading, setIsLoading] = useState(true);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Modals / Drawers
  const [isSlotModalOpen, setIsSlotModalOpen] = useState(false);
  const [editingSlot, setEditingSlot] = useState<ClassScheduleSlot | null>(null);
  const [isClassGroupModalOpen, setIsClassGroupModalOpen] = useState(false);
  const [isPeriodModalOpen, setIsPeriodModalOpen] = useState(false);
  const [isCsvModalOpen, setIsCsvModalOpen] = useState(false);
  const [activeLessonForNote, setActiveLessonForNote] = useState<{
    slot: ClassScheduleSlot;
    lessonDate: string;
  } | null>(null);

  const minWeekDate = useMemo(() => getMondayOfWeek(new Date()), []);

  const maxWeekDate = useMemo(() => {
    const max = getMondayOfWeek(new Date());
    max.setMonth(max.getMonth() + 3);
    return max;
  }, []);

  const weekDates = useMemo(() => {
    const map: Record<number, string> = {};
    for (let day = 1; day <= 6; day++) {
      const d = new Date(weekStart);
      d.setDate(weekStart.getDate() + (day - 1));
      map[day] = toIsoDate(d);
    }
    return map;
  }, [weekStart]);

  const loadCatalog = useCallback(async () => {
    try {
      const [cat, curr] = await Promise.all([
        service.getCatalog(),
        service.getCurriculumGrades(),
      ]);
      setPeriods(cat.periods);
      setClassGroups(cat.classGroups);
      setTeachers(cat.teachers);
      setGrades(curr);
    } catch {
      // fallback silencioso
    }
  }, [service]);

  const loadWeekly = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await service.getWeekly({
        teacherId: canManage ? selectedTeacherId || undefined : undefined,
        classGroupId: canManage ? selectedClassGroupId || undefined : undefined,
        weekStart: toIsoDate(weekStart),
      });
      setSlots(res.slots || []);
      setNotes(res.notes || []);
      setCurrentClass(res.currentClass || null);
      setNextClass(res.nextClass || null);
    } catch (err: any) {
      setFeedback({ type: "error", text: err?.message || "Erro ao carregar grade semanal." });
    } finally {
      setIsLoading(false);
    }
  }, [service, canManage, selectedTeacherId, selectedClassGroupId, weekStart]);

  useEffect(() => {
    void loadCatalog();
  }, [loadCatalog]);

  useEffect(() => {
    void loadWeekly();
  }, [loadWeekly]);

  // Atualização em tempo real quando a coordenação altera/distribui grade
  useEffect(() => {
    const handler = () => {
      void loadWeekly();
    };
    window.addEventListener("csfa:schedule_updated", handler);
    return () => window.removeEventListener("csfa:schedule_updated", handler);
  }, [loadWeekly]);

  const goPrevWeek = useCallback(() => {
    setWeekStart((prev) => {
      const next = new Date(prev);
      next.setDate(prev.getDate() - 7);
      if (next.getTime() < minWeekDate.getTime()) return prev;
      return next;
    });
  }, [minWeekDate]);

  const goNextWeek = useCallback(() => {
    setWeekStart((prev) => {
      const next = new Date(prev);
      next.setDate(prev.getDate() + 7);
      if (next.getTime() > maxWeekDate.getTime()) return prev;
      return next;
    });
  }, [maxWeekDate]);

  const goTodayWeek = useCallback(() => {
    setWeekStart(getMondayOfWeek(new Date()));
  }, []);

  const canGoPrevWeek = useMemo(() => {
    const candidate = new Date(weekStart);
    candidate.setDate(weekStart.getDate() - 7);
    return candidate.getTime() >= minWeekDate.getTime();
  }, [weekStart, minWeekDate]);

  const canGoNextWeek = useMemo(() => {
    const candidate = new Date(weekStart);
    candidate.setDate(weekStart.getDate() + 7);
    return candidate.getTime() <= maxWeekDate.getTime();
  }, [weekStart, maxWeekDate]);

  const handleCreatePeriod = useCallback(
    async (data: {
      shift: SchoolShift;
      label: string;
      startTime: string;
      endTime: string;
      order?: number;
      isBreak?: boolean;
    }) => {
      const created = await service.createPeriod(data);
      setPeriods((prev) =>
        [...prev, created].sort((a, b) => a.startTime.localeCompare(b.startTime))
      );
      setFeedback({ type: "success", text: `Horário "${created.label}" cadastrado!` });
    },
    [service]
  );

  const handleDeletePeriod = useCallback(
    async (id: string) => {
      await service.deletePeriod(id);
      setPeriods((prev) => prev.filter((p) => p.id !== id));
      setFeedback({ type: "success", text: "Horário removido do turno." });
    },
    [service]
  );

  const handleCreateClassGroup = useCallback(
    async (data: {
      academicYear: number;
      segment: string;
      gradeId: string;
      name: string;
      shift: SchoolShift;
      defaultRoom?: string | null;
    }) => {
      const created = await service.createClassGroup(data);
      setClassGroups((prev) => [...prev, created]);
      setSelectedClassGroupId(created.id);
      setIsClassGroupModalOpen(false);
      setFeedback({ type: "success", text: `Turma "${created.name}" cadastrada!` });
    },
    [service]
  );

  const handleCreateSlot = useCallback(
    async (data: {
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
    }) => {
      await service.createSlot(data);
      setIsSlotModalOpen(false);
      setEditingSlot(null);
      setFeedback({
        type: "success",
        text: data.validFrom
          ? "Programação específica desta semana salva com sucesso!"
          : "Horário adicionado à grade com sucesso!",
      });
      await loadWeekly();
    },
    [service, loadWeekly]
  );

  const handleUpdateSlot = useCallback(
    async (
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
    ) => {
      await service.updateSlot(slotId, data);
      setIsSlotModalOpen(false);
      setEditingSlot(null);
      setFeedback({ type: "success", text: "Card da grade atualizado com sucesso!" });
      await loadWeekly();
    },
    [service, loadWeekly]
  );

  const handleImportCsv = useCallback(
    async (csvText: string) => {
      const result = await service.importCsv(csvText);
      await Promise.all([loadCatalog(), loadWeekly()]);
      setFeedback({
        type: result.imported > 0 ? "success" : "error",
        text: `${result.imported} aula(s) importada(s) via CSV${result.skipped > 0 ? ` (${result.skipped} ignorada(s))` : ""}.`,
      });
      return result;
    },
    [service, loadCatalog, loadWeekly]
  );

  const handleDeleteSlot = useCallback(
    async (slotId: string) => {
      await service.deleteSlot(slotId);
      setFeedback({ type: "success", text: "Horário removido da grade." });
      await loadWeekly();
    },
    [service, loadWeekly]
  );

  const handleDistribute = useCallback(async () => {
    const count = await service.distribute({
      classGroupId: selectedClassGroupId || undefined,
      teacherId: selectedTeacherId || undefined,
    });
    setFeedback({
      type: "success",
      text: `Grade publicada e notificação enviada para ${count} professor(es)!`,
    });
    await loadWeekly();
  }, [service, selectedClassGroupId, selectedTeacherId, loadWeekly]);

  const handleAddNote = useCallback(
    async (data: {
      slotId: string;
      lessonDate: string;
      noteType: ScheduleNoteType;
      title?: string | null;
      content: string;
    }) => {
      const created = await service.createNote(data);
      setNotes((prev) => [...prev, created]);
      setFeedback({ type: "success", text: "Observação/atividade registrada para esta aula!" });
    },
    [service]
  );

  const handleDeleteNote = useCallback(
    async (noteId: string) => {
      await service.deleteNote(noteId);
      setNotes((prev) => prev.filter((n) => n.id !== noteId));
    },
    [service]
  );

  return {
    canManage,
    weekStartIso: toIsoDate(weekStart),
    weekDates,
    canGoPrevWeek,
    canGoNextWeek,
    goPrevWeek,
    goNextWeek,
    goTodayWeek,
    selectedTeacherId,
    setSelectedTeacherId,
    selectedClassGroupId,
    setSelectedClassGroupId,
    periods,
    classGroups,
    teachers,
    grades,
    slots,
    notes,
    currentClass,
    nextClass,
    isLoading,
    feedback,
    setFeedback,
    isSlotModalOpen,
    setIsSlotModalOpen,
    editingSlot,
    setEditingSlot,
    isClassGroupModalOpen,
    setIsClassGroupModalOpen,
    isPeriodModalOpen,
    setIsPeriodModalOpen,
    isCsvModalOpen,
    setIsCsvModalOpen,
    activeLessonForNote,
    setActiveLessonForNote,
    handleCreatePeriod,
    handleDeletePeriod,
    handleCreateClassGroup,
    handleCreateSlot,
    handleUpdateSlot,
    handleImportCsv,
    handleDeleteSlot,
    handleDistribute,
    handleAddNote,
    handleDeleteNote,
  };
}
