import { Mail, Briefcase, GraduationCap, Clock, Eye, CheckCircle2, Archive } from "lucide-react";
import type { SubmissionStatus, SubmissionType } from "../types/submission.types";

export function SubmissionTypeBadge({ type }: { type: SubmissionType }) {
  switch (type) {
    case "CONTACT":
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-bold bg-blue-50 text-[#0f1e36] border border-blue-200/60">
          <Mail size={11} className="text-[#44abff]" />
          Fale Conosco
        </span>
      );
    case "CAREERS":
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-bold bg-purple-50 text-purple-800 border border-purple-200/60">
          <Briefcase size={11} className="text-purple-600" />
          Trabalhe Conosco
        </span>
      );
    case "ADMISSIONS":
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200/60">
          <GraduationCap size={11} className="text-emerald-600" />
          Matrícula
        </span>
      );
  }
}

export function SubmissionStatusBadge({ status }: { status: SubmissionStatus }) {
  switch (status) {
    case "PENDING":
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-200">
          <Clock size={10} />
          Pendente
        </span>
      );
    case "REVIEWED":
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-blue-50 text-blue-800 border border-blue-200">
          <Eye size={10} />
          Em Análise
        </span>
      );
    case "CONTACTED":
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
          <CheckCircle2 size={10} />
          Contatado
        </span>
      );
    case "ARCHIVED":
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-gray-100 text-gray-600 border border-gray-200">
          <Archive size={10} />
          Arquivado
        </span>
      );
  }
}
