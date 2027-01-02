export interface TeacherAssignmentItem {
  id?: string;
  gradeId: string;
  subjectId: string;
  grade?: { id: string; name: string; segment?: string | null };
  subject?: { id: string; name: string; gradeId: string };
}

export interface AcademicGradeOption {
  id: string;
  name: string;
  segment?: string | null;
  order: number;
  subjects: Array<{
    id: string;
    name: string;
    gradeId: string;
  }>;
}

export interface MyProfileData {
  id: string;
  name: string;
  firstName: string | null;
  lastName: string | null;
  email: string;
  role: string;
  jobTitle: string | null;
  phone: string | null;
  bio: string | null;
  imageUrl: string | null;
  teachingSegments: string[];
  autoInClassStatus: boolean;
  accessSchedule: string;
  customRole?: {
    id: string;
    key: string;
    name: string;
    color: string;
    baseRole: string;
  } | null;
  coordinator?: {
    id: string;
    name: string;
    email: string;
    imageUrl: string | null;
  } | null;
  teacherAssignments: TeacherAssignmentItem[];
}

export interface UpdateMyProfileInput {
  firstName?: string;
  lastName?: string | null;
  email?: string;
  jobTitle?: string | null;
  phone?: string | null;
  bio?: string | null;
  imageUrl?: string | null;
  teachingSegments?: string[];
  autoInClassStatus?: boolean;
  teacherAssignments?: Array<{ gradeId: string; subjectId: string }>;
}

export const TEACHING_SEGMENT_OPTIONS = [
  { key: "EDUCACAO_INFANTIL", label: "Educação Infantil" },
  { key: "ANOS_INICIAIS", label: "Fundamental I (Anos Iniciais)" },
  { key: "ANOS_FINAIS", label: "Fundamental II (Anos Finais)" },
  { key: "ENSINO_MEDIO", label: "Ensino Médio" },
] as const;

export interface DirectoryProfileItem {
  id: string;
  name: string;
  email: string;
  role: string;
  customRoleName: string | null;
  jobTitle: string | null;
  phone: string | null;
  bio: string | null;
  imageUrl: string | null;
  teachingSegments: string[];
  postsCount: number;
  examsCount: number;
}

export interface UserProfileSummary extends DirectoryProfileItem {
  subjects: Array<{ gradeName: string; subjectName: string }>;
  classGroups: Array<{ id: string; gradeName: string; name: string; shift: string }>;
  recentPosts: Array<{ id: string; title: string; status: string; createdAt: string }>;
  recentExams: Array<{
    id: string;
    title: string;
    gradeName: string | null;
    subjectName: string | null;
    createdAt: string;
  }>;
}
