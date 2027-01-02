export type SchoolShift = "MANHA" | "TARDE" | "INTEGRAL" | "NOITE";
export type ScheduleNoteType = "ATIVIDADE" | "PROVA" | "MATERIAL" | "LEMBRETE" | "OBSERVACAO";

export interface SchedulePeriodTemplate {
  id: string;
  shift: SchoolShift;
  label: string;
  startTime: string;
  endTime: string;
  order: number;
  isBreak: boolean;
}

export interface SchoolClassGroup {
  id: string;
  academicYear: number;
  segment: string;
  gradeId: string;
  name: string;
  shift: SchoolShift;
  defaultRoom?: string | null;
  grade: {
    id: string;
    name: string;
    segment?: string | null;
    order?: number;
  };
  _count?: { slots: number };
}

export interface TimetableTeacherOption {
  id: string;
  name: string;
  firstName?: string | null;
  lastName?: string | null;
  email: string;
  role: string;
  jobTitle?: string | null;
  imageUrl?: string | null;
  teachingSegments: string[];
  teacherAssignments: Array<{
    gradeId: string;
    subjectId: string;
    grade: { id: string; name: string; segment?: string | null };
    subject: { id: string; name: string };
  }>;
}

export interface TeacherScheduleNote {
  id: string;
  slotId: string;
  teacherId: string;
  lessonDate: string;
  noteType: ScheduleNoteType;
  title?: string | null;
  content: string;
  createdAt: string;
}

export interface ClassScheduleSlot {
  id: string;
  classGroupId: string;
  subjectId: string;
  teacherId: string;
  periodTemplateId?: string | null;
  dayOfWeek: number; // 1 = Seg .. 6 = Sáb
  startTime: string;
  endTime: string;
  room?: string | null;
  isPublished: boolean;
  validFrom?: string | null;
  validUntil?: string | null;
  classGroup: {
    id: string;
    name: string;
    shift: SchoolShift;
    defaultRoom?: string | null;
    grade: { id: string; name: string; segment?: string | null };
  };
  subject: { id: string; name: string; gradeId: string };
  teacher: {
    id: string;
    name: string;
    email: string;
    imageUrl?: string | null;
  };
  lessonDate?: string;
  remainingMinutes?: number;
  startsInMinutes?: number;
  notes?: TeacherScheduleNote[];
}

export interface WeeklyScheduleResponse {
  slots: ClassScheduleSlot[];
  notes: TeacherScheduleNote[];
  currentClass: ClassScheduleSlot | null;
  nextClass: ClassScheduleSlot | null;
}

export const WEEK_DAYS = [
  { day: 1, short: "Seg", label: "Segunda-feira" },
  { day: 2, short: "Ter", label: "Terça-feira" },
  { day: 3, short: "Qua", label: "Quarta-feira" },
  { day: 4, short: "Qui", label: "Quinta-feira" },
  { day: 5, short: "Sex", label: "Sexta-feira" },
  { day: 6, short: "Sáb", label: "Sábado" },
] as const;
