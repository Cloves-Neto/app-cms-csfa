import { ClipboardCheck } from "lucide-react";

export function ReviewQueueHeader() {
  return (
    <nav className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 w-full h-full">
      <div className="w-full sm:w-auto">
        <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#0f1e36] flex items-center gap-2">
          <ClipboardCheck size={22} className="text-[#44abff]" />
          <span>Fila de Revisão Pedagógica</span>
        </h1>
        <p className="text-xs text-gray-500 font-normal mt-0.5">
          Revisão, aprovação e devolução de matérias submetidas por professores
        </p>
      </div>
    </nav>
  );
}
