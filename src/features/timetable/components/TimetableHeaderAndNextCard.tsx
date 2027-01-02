import { CalendarClock, Clock, FileSpreadsheet, MapPin, Plus, Send, Users } from "lucide-react";
import { Button } from "@/components/common";
import type { ClassScheduleSlot } from "../types/timetable.types";

interface TimetableHeaderAndNextCardProps {
  canManage: boolean;
  currentClass: ClassScheduleSlot | null;
  nextClass: ClassScheduleSlot | null;
  onOpenNewSlot: () => void;
  onOpenNewClassGroup: () => void;
  onOpenPeriods: () => void;
  onOpenCsvImport: () => void;
  onDistribute: () => void;
}

export function TimetableHeaderAndNextCard({
  canManage,
  currentClass,
  nextClass,
  onOpenNewSlot,
  onOpenNewClassGroup,
  onOpenPeriods,
  onOpenCsvImport,
  onDistribute,
}: TimetableHeaderAndNextCardProps) {
  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-black tracking-tight text-[#0f1e36] flex items-center gap-2">
            <CalendarClock size={23} className="text-[#44abff]" />
            <span>{canManage ? "Gestão de Grades & Quadro Docente" : "Meu Quadro de Aulas"}</span>
          </h1>
          <p className="text-xs text-gray-500 mt-0.5">
            {canManage
              ? "Cadastre turmas, distribua aulas sem choques de horário e acompanhe o quadro semanal."
              : "Visualize suas salas, próximo horário e registre lembretes de atividades até 3 meses à frente."}
          </p>
        </div>

        {canManage && (
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="outline" size="sm" icon={<Clock size={14} />} onClick={onOpenPeriods}>
              Horários & Intervalos
            </Button>
            <Button variant="outline" size="sm" icon={<FileSpreadsheet size={14} />} onClick={onOpenCsvImport}>
              Importar CSV
            </Button>
            <Button variant="outline" size="sm" icon={<Users size={14} />} onClick={onOpenNewClassGroup}>
              Nova Turma
            </Button>
            <Button variant="outline" size="sm" icon={<Send size={14} />} onClick={onDistribute}>
              Distribuir Grade
            </Button>
            <Button size="sm" icon={<Plus size={15} className="text-[#44abff]" />} onClick={onOpenNewSlot}>
              Alocar Aula
            </Button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div className="p-4 rounded-2xl bg-[#0f1e36] text-white border border-[#44abff]/25 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#44abff]">
              Em Andamento Agora
            </span>
            {currentClass ? (
              <>
                <p className="text-sm sm:text-base font-black truncate mt-0.5">
                  {currentClass.subject.name} • {currentClass.classGroup.grade.name} ({currentClass.classGroup.name})
                </p>
                <p className="text-xs text-slate-300 flex items-center gap-3 mt-1">
                  <span className="flex items-center gap-1">
                    <Clock size={12} className="text-[#44abff]" /> {currentClass.startTime} – {currentClass.endTime}
                  </span>
                  <span className="flex items-center gap-1">
                    <MapPin size={12} className="text-[#44abff]" />{" "}
                    {currentClass.room || currentClass.classGroup.defaultRoom || "Sala padrão"}
                  </span>
                </p>
              </>
            ) : (
              <p className="text-xs text-slate-300 mt-1">Nenhuma aula em andamento neste exato minuto.</p>
            )}
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-gray-200/80 shadow-xs flex items-center justify-between gap-3">
          <div className="min-w-0">
            <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-600">
              Próximo Horário Programado
            </span>
            {nextClass ? (
              <>
                <p className="text-sm sm:text-base font-black text-[#0f1e36] truncate mt-0.5">
                  {nextClass.subject.name} • {nextClass.classGroup.grade.name} ({nextClass.classGroup.name})
                </p>
                <p className="text-xs text-gray-500 flex items-center gap-3 mt-1">
                  <span className="flex items-center gap-1 font-semibold text-[#0f1e36]">
                    <Clock size={12} className="text-[#44abff]" /> {nextClass.startTime} – {nextClass.endTime}
                  </span>
                  <span className="flex items-center gap-1">
                    <MapPin size={12} className="text-[#44abff]" />{" "}
                    {nextClass.room || nextClass.classGroup.defaultRoom || "Sala padrão"}
                  </span>
                </p>
              </>
            ) : (
              <p className="text-xs text-gray-400 mt-1">Sem próximos horários publicados na grade.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
