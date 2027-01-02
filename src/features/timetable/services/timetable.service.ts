import { httpClient, type HttpClient } from "@/core/http";
import type { AcademicGradeOption } from "@/features/profile";
import type {
  ClassScheduleSlot,
  ScheduleNoteType,
  SchedulePeriodTemplate,
  SchoolClassGroup,
  SchoolShift,
  TeacherScheduleNote,
  TimetableTeacherOption,
  WeeklyScheduleResponse,
} from "../types/timetable.types";

export class TimetableService {
  private readonly client: HttpClient;

  constructor(client: HttpClient = httpClient) {
    this.client = client;
  }

  async getCatalog(academicYear?: number): Promise<{
    periods: SchedulePeriodTemplate[];
    classGroups: SchoolClassGroup[];
    teachers: TimetableTeacherOption[];
  }> {
    const res = await this.client.get<any>("/timetable/catalog", {
      params: academicYear ? { academicYear } : undefined,
    });
    return res?.data || res || { periods: [], classGroups: [], teachers: [] };
  }

  async getCurriculumGrades(): Promise<AcademicGradeOption[]> {
    const res = await this.client.get<any>("/curriculum/tree");
    const list = Array.isArray(res) ? res : res?.data || [];
    return Array.isArray(list) ? list : [];
  }

  async getWeekly(params: {
    teacherId?: string;
    classGroupId?: string;
    weekStart?: string;
  }): Promise<WeeklyScheduleResponse> {
    const res = await this.client.get<any>("/timetable/weekly", { params });
    return res?.data || res;
  }

  async createPeriod(data: {
    shift: SchoolShift;
    label: string;
    startTime: string;
    endTime: string;
    order?: number;
    isBreak?: boolean;
  }): Promise<SchedulePeriodTemplate> {
    const res = await this.client.post<any>("/timetable/periods", data);
    return res?.data || res;
  }

  async deletePeriod(id: string): Promise<void> {
    await this.client.delete(`/timetable/periods/${id}`);
  }

  async createClassGroup(data: {
    academicYear: number;
    segment: string;
    gradeId: string;
    name: string;
    shift: SchoolShift;
    defaultRoom?: string | null;
  }): Promise<SchoolClassGroup> {
    const res = await this.client.post<any>("/timetable/class-groups", data);
    return res?.data || res;
  }

  async createSlot(data: {
    classGroupId: string;
    subjectId: string;
    teacherId: string;
    periodTemplateId?: string | null;
    dayOfWeek: number;
    startTime: string;
    endTime: string;
    room?: string | null;
    isPublished?: boolean;
    validFrom?: string | null;
    validUntil?: string | null;
  }): Promise<ClassScheduleSlot> {
    const res = await this.client.post<any>("/timetable/slots", data);
    return res?.data || res;
  }

  async updateSlot(
    id: string,
    data: {
      classGroupId?: string;
      subjectId?: string;
      teacherId?: string;
      periodTemplateId?: string | null;
      dayOfWeek?: number;
      startTime?: string;
      endTime?: string;
      room?: string | null;
      isPublished?: boolean;
    }
  ): Promise<ClassScheduleSlot> {
    const res = await this.client.put<any>(`/timetable/slots/${id}`, data);
    return res?.data || res;
  }

  async importCsv(csvText: string): Promise<{
    imported: number;
    skipped: number;
    errors: Array<{ line: number; reason: string }>;
  }> {
    const res = await this.client.post<any>("/timetable/import-csv", { csvText });
    return res?.data || res;
  }

  async deleteSlot(id: string): Promise<void> {
    await this.client.delete(`/timetable/slots/${id}`);
  }

  async distribute(filter?: { classGroupId?: string; teacherId?: string }): Promise<number> {
    const res = await this.client.post<any>("/timetable/distribute", filter || {});
    return res?.data?.distributedTeachersCount ?? 0;
  }

  async createNote(data: {
    slotId: string;
    lessonDate: string;
    noteType: ScheduleNoteType;
    title?: string | null;
    content: string;
  }): Promise<TeacherScheduleNote> {
    const res = await this.client.post<any>("/timetable/notes", data);
    return res?.data || res;
  }

  async deleteNote(noteId: string): Promise<void> {
    await this.client.delete(`/timetable/notes/${noteId}`);
  }
}

export const timetableService = new TimetableService();
