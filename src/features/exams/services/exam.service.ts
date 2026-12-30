import { httpClient, type HttpClient } from "@/core/http";
import type {
  AcademicGrade,
  Exam,
  ExamTemplate,
  Question,
  SchoolHeaderConfig,
} from "../types/exam.types";

function unwrap<T>(res: unknown): T {
  if (res && typeof res === "object" && "data" in res && !Array.isArray(res)) {
    return (res as { data: T }).data;
  }
  return res as T;
}

export class ExamService {
  private readonly client: HttpClient;

  constructor(client: HttpClient = httpClient) {
    this.client = client;
  }

  async getCurriculumTree(): Promise<AcademicGrade[]> {
    const res = await this.client.get<AcademicGrade[] | { data: AcademicGrade[] }>("/curriculum/tree");
    const data = unwrap<AcademicGrade[]>(res);
    return Array.isArray(data) ? data : [];
  }

  createGrade(data: { name: string; segment?: string; order?: number }) {
    return this.client.post("/curriculum/grades", data);
  }

  createSubject(data: { name: string; gradeId: string }) {
    return this.client.post("/curriculum/subjects", data);
  }

  createTopic(data: { title: string; subjectId: string }) {
    return this.client.post("/curriculum/topics", data);
  }

  createSubTopic(data: { title: string; topicId: string }) {
    return this.client.post("/curriculum/subtopics", data);
  }

  async getSchoolHeader(): Promise<SchoolHeaderConfig> {
    const res = await this.client.get<SchoolHeaderConfig | { data: SchoolHeaderConfig }>("/school-header");
    return unwrap<SchoolHeaderConfig>(res);
  }

  async updateSchoolHeader(data: SchoolHeaderConfig): Promise<SchoolHeaderConfig> {
    const res = await this.client.put<SchoolHeaderConfig | { data: SchoolHeaderConfig }>("/school-header", data);
    return unwrap<SchoolHeaderConfig>(res);
  }

  async listQuestions(params?: Record<string, string>): Promise<Question[]> {
    const query = params ? `?${new URLSearchParams(params).toString()}` : "";
    const res = await this.client.get<Question[] | { data: Question[] }>(`/questions${query}`);
    const data = unwrap<Question[]>(res);
    return Array.isArray(data) ? data : [];
  }

  createQuestion(data: Partial<Question>) {
    return this.client.post<Question>("/questions", data);
  }

  updateQuestion(id: string, data: Partial<Question>) {
    return this.client.put<Question>(`/questions/${id}`, data);
  }

  deleteQuestion(id: string) {
    return this.client.delete(`/questions/${id}`);
  }

  async listExams(scope?: "mine" | "shared" | "review" | "all"): Promise<Exam[]> {
    const res = await this.client.get<Exam[] | { data: Exam[] }>(`/exams${scope ? `?scope=${scope}` : ""}`);
    const data = unwrap<Exam[]>(res);
    return Array.isArray(data) ? data : [];
  }

  async getExamById(id: string): Promise<Exam> {
    const res = await this.client.get<Exam | { data: Exam }>(`/exams/${id}`);
    return unwrap<Exam>(res);
  }

  createExam(data: Record<string, unknown>) {
    return this.client.post<Exam>("/exams", data);
  }

  updateExam(id: string, data: Record<string, unknown>) {
    return this.client.put<Exam>(`/exams/${id}`, data);
  }

  deleteExam(id: string) {
    return this.client.delete(`/exams/${id}`);
  }

  submitExamReview(id: string) {
    return this.client.post<Exam>(`/exams/${id}/submit-review`, {});
  }

  approveExam(id: string, reviewNotes?: string) {
    return this.client.post<Exam>(`/exams/${id}/approve`, { reviewNotes });
  }

  returnExam(id: string, reviewNotes: string) {
    return this.client.post<Exam>(`/exams/${id}/return`, { reviewNotes });
  }

  publishExam(id: string) {
    return this.client.post<Exam>(`/exams/${id}/publish`, {});
  }

  async listTemplates(): Promise<ExamTemplate[]> {
    const res = await this.client.get<ExamTemplate[] | { data: ExamTemplate[] }>("/exams/templates");
    const data = unwrap<ExamTemplate[]>(res);
    return Array.isArray(data) ? data : [];
  }

  createTemplate(data: Record<string, unknown>) {
    return this.client.post<ExamTemplate>("/exams/templates", data);
  }
}

export const examService = new ExamService();
