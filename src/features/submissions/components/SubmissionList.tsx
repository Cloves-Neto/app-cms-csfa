import type { MouseEvent } from "react";
import { Inbox } from "lucide-react";
import { TableSkeleton } from "@/components/common/Skeleton";
import { EmptyState } from "@/components/common/EmptyState";
import type { ContactSubmission } from "../types/submission.types";
import { SubmissionRow } from "./SubmissionRow";

interface SubmissionListProps {
  submissions: ContactSubmission[];
  isLoading: boolean;
  onOpenDetail: (item: ContactSubmission) => void;
  onDelete: (id: string, e: MouseEvent) => void;
}

export function SubmissionList({ submissions, isLoading, onOpenDetail, onDelete }: SubmissionListProps) {
  return (
    <div className="flex-1 bg-white rounded-3xl border border-gray-100 shadow-xs overflow-hidden flex flex-col min-h-0">
      {isLoading ? (
        <div className="pt-2">
          <TableSkeleton rows={7} />
        </div>
      ) : submissions.length === 0 ? (
        <EmptyState
          icon={
            <div className="w-12 h-12 rounded-full flex items-center justify-center text-gray-300 mb-3 border-[3px] border-gray-200">
              <Inbox size={24} className="text-gray-300 stroke-[2]" />
            </div>
          }
          title="Nenhuma submissão encontrada"
          description="Os formulários preenchidos no portal institucional aparecerão listados aqui em tempo real."
        />
      ) : (
        <div className="flex-1 overflow-y-auto divide-y divide-gray-100">
          {submissions.map((item) => (
            <SubmissionRow key={item.id} item={item} onOpen={onOpenDetail} onDelete={onDelete} />
          ))}
        </div>
      )}
    </div>
  );
}
