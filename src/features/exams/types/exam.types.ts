export type QuestionType = "MULTIPLE_CHOICE" | "TRUE_FALSE" | "ESSAY";
export type ExamType = "PROVA" | "ATIVIDADE" | "TESTE" | "SIMULADO";
export type ExamStatus = "DRAFT" | "PENDING_REVIEW" | "RETURNED" | "APPROVED" | "PUBLISHED";

export interface SubTopic {
  id: string;
  title: string;
  topicId: string;
}

export interface ContentTopic {
  id: string;
  title: string;
  subjectId: string;
  subTopics: SubTopic[];
}

export interface Subject {
  id: string;
  name: string;
  gradeId: string;
  topics: ContentTopic[];
}

export interface AcademicGrade {
  id: string;
  name: string;
  segment?: string | null;
  order: number;
  subjects: Subject[];
}

export interface QuestionLayoutConfig {
  imagePosition: "top" | "left" | "right" | "none";
  optionsPosition: "below" | "left" | "right";
  calculationSpacePx: number;
  bottomSpacingPx: number;
}

export interface Question {
  id: string;
  authorId: string;
  type: QuestionType;
  gradeId: string;
  subjectId: string;
  topicId: string;
  subTopicId?: string | null;
  title: string;
  statement: string;
  imageUrl?: string | null;
  layoutConfig: QuestionLayoutConfig;
  options?: string[] | null;
  answerKey?: unknown;
  grade?: { id: string; name: string };
  subject?: { id: string; name: string };
  topic?: { id: string; title: string };
  subTopic?: { id: string; title: string } | null;
}

export interface SchoolHeaderConfig {
  id?: string;
  logoUrl?: string | null;
  schoolName: string;
  headerInfo?: {
    address?: string;
    phone?: string;
    cnpj?: string;
  };
  subtitlePhrase?: string | null;
  showPhrase: boolean;
}

export interface ExamQuestionItem {
  id?: string;
  questionId: string;
  order: number;
  customSpacing?: number | null;
  question?: Question;
}

export interface Exam {
  id: string;
  title: string;
  type: ExamType;
  status: ExamStatus;
  authorId: string;
  gradeId: string;
  classGroup?: string | null;
  subjectId: string;
  hasHeader: boolean;
  showPageNumbers: boolean;
  reviewNotes?: string | null;
  createdAt: string;
  updatedAt: string;
  author?: { id: string; name: string };
  grade?: { id: string; name: string };
  subject?: { id: string; name: string };
  _count?: { questions: number };
  questions?: ExamQuestionItem[];
}

export interface ExamTemplate {
  id: string;
  name: string;
  gradeId: string;
  classGroup?: string | null;
  subjectId?: string | null;
  showPageNumbers: boolean;
  grade?: { id: string; name: string };
  subject?: { id: string; name: string } | null;
}
