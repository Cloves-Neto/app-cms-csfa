import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/features/auth";
import { examService, ExamService } from "../services/exam.service";
import type {
  AcademicGrade,
  Exam,
  ExamType,
  Question,
  SchoolHeaderConfig,
} from "../types/exam.types";

export type ExamTab = "mine" | "shared" | "review" | "header";

export interface CreateExamFormPayload {
  title: string;
  type: ExamType;
  gradeId: string;
  classGroup: string;
  subjectId: string;
  hasHeader: boolean;
  showPageNumbers: boolean;
  questionIds: string[];
}

export function useExams(service: ExamService = examService) {
  const { user } = useAuth();
  const role = String(user?.role || "").toUpperCase();
  const isAdmin = role === "ADMIN" || role === "TI";
  const isReviewer = isAdmin || role === "COORDENACAO";

  const [tab, setTab] = useState<ExamTab>(role === "COORDENACAO" ? "review" : "mine");
  const [exams, setExams] = useState<Exam[]>([]);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [tree, setTree] = useState<AcademicGrade[]>([]);
  const [headerConfig, setHeaderConfig] = useState<SchoolHeaderConfig>({
    schoolName: "Colégio São Francisco de Assis",
    logoUrl: "",
    subtitlePhrase: "",
    showPhrase: false,
  });

  const [isLoading, setIsLoading] = useState(true);
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);
  const [selectedExam, setSelectedExam] = useState<Exam | null>(null);
  const [returnTarget, setReturnTarget] = useState<Exam | null>(null);

  const loadAll = useCallback(async () => {
    setIsLoading(true);
    try {
      const scope = tab === "shared" ? "shared" : tab === "review" ? "review" : "mine";
      const [examList, qList, curriculum, header] = await Promise.all([
        tab === "header" ? Promise.resolve([]) : service.listExams(scope),
        tab === "mine" ? service.listQuestions() : Promise.resolve([]),
        tab === "mine" ? service.getCurriculumTree() : Promise.resolve([]),
        service.getSchoolHeader().catch(() => null),
      ]);
      if (tab !== "header") setExams(examList);
      if (tab === "mine") {
        setQuestions(qList);
        setTree(curriculum);
      }
      if (header) setHeaderConfig(header);
    } finally {
      setIsLoading(false);
    }
  }, [service, tab]);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const handleCreateExam = useCallback(
    async (payload: CreateExamFormPayload) => {
      await service.createExam({
        title: payload.title,
        type: payload.type,
        gradeId: payload.gradeId,
        classGroup: payload.classGroup || null,
        subjectId: payload.subjectId,
        hasHeader: payload.hasHeader,
        showPageNumbers: payload.showPageNumbers,
        questionItems: payload.questionIds.map((qId, idx) => ({
          questionId: qId,
          order: idx + 1,
        })),
      });
      await loadAll();
    },
    [service, loadAll]
  );

  const handleOpenPreview = useCallback(
    async (id: string) => {
      const full = await service.getExamById(id);
      setSelectedExam(full);
    },
    [service]
  );

  const handleSubmitReview = useCallback(
    async (id: string) => {
      setActionLoadingId(id);
      try {
        await service.submitExamReview(id);
        await loadAll();
      } finally {
        setActionLoadingId(null);
      }
    },
    [service, loadAll]
  );

  const handleApproveExam = useCallback(
    async (id: string) => {
      setActionLoadingId(id);
      try {
        await service.approveExam(id);
        await loadAll();
      } finally {
        setActionLoadingId(null);
      }
    },
    [service, loadAll]
  );

  const handleConfirmReturn = useCallback(
    async (reviewNotes: string) => {
      if (!returnTarget) return;
      setActionLoadingId(returnTarget.id);
      try {
        await service.returnExam(returnTarget.id, reviewNotes);
        setReturnTarget(null);
        await loadAll();
      } finally {
        setActionLoadingId(null);
      }
    },
    [service, returnTarget, loadAll]
  );

  const handlePublishExam = useCallback(
    async (id: string) => {
      setActionLoadingId(id);
      try {
        await service.publishExam(id);
        await loadAll();
      } finally {
        setActionLoadingId(null);
      }
    },
    [service, loadAll]
  );

  const handleSaveHeader = useCallback(
    async (config: SchoolHeaderConfig) => {
      const updated = await service.updateSchoolHeader(config);
      setHeaderConfig(updated);
    },
    [service]
  );

  return {
    user,
    isAdmin,
    isReviewer,
    tab,
    setTab,
    exams,
    questions,
    tree,
    headerConfig,
    setHeaderConfig,
    isLoading,
    actionLoadingId,
    selectedExam,
    setSelectedExam,
    returnTarget,
    setReturnTarget,
    handleCreateExam,
    handleOpenPreview,
    handleSubmitReview,
    handleApproveExam,
    handleConfirmReturn,
    handlePublishExam,
    handleSaveHeader,
  };
}
