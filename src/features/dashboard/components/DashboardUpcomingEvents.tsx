import { Link } from "react-router-dom";
import { Calendar, Clock, MapPin, ChevronRight, CalendarDays } from "lucide-react";
import { useAuth } from "@/features/auth";
import type { DashboardEventGroup } from "../types/dashboard.types";
import { EmptyState } from "@/components/common/EmptyState";

interface DashboardUpcomingEventsProps {
  eventGroups: DashboardEventGroup[];
}

export function DashboardUpcomingEvents({ eventGroups }: DashboardUpcomingEventsProps) {
  const { hasModuleAccess } = useAuth();
  const canAccessAgenda = hasModuleAccess("agenda", "view");

  const flatEvents: Array<{
    id: string;
    title: string;
    category: string;
    time: string;
    location: string;
    dayNumber: string;
    monthShort: string;
  }> = [];

  for (const group of eventGroups) {
    for (const ev of group.events) {
      if (flatEvents.length >= 2) break;
      flatEvents.push({
        id: String(ev.id),
        title: ev.title,
        category: ev.category,
        time: ev.time,
        location: ev.location,
        dayNumber: group.dayNumber,
        monthShort: group.monthShort,
      });
    }
    if (flatEvents.length >= 2) break;
  }

  return (
    <div className="bg-white rounded-xl border border-[#e2e8f0] shadow-[0_1px_2px_rgba(15,30,54,0.03)] flex flex-col h-full overflow-hidden">
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-slate-100 shrink-0">
        <div className="flex items-center gap-2">
          <Calendar size={15} className="text-[#2993ed]" />
          <h2 className="font-bold text-sm text-[#0f1e36]">Agenda</h2>
        </div>
        {canAccessAgenda && (
          <Link
            to="/dashboard/agenda"
            className="text-xs font-semibold text-[#64748b] hover:text-[#0f1e36] flex items-center gap-0.5 transition-colors"
          >
            <span>Ver todos</span>
            <ChevronRight size={14} />
          </Link>
        )}
      </div>

      {flatEvents.length === 0 ? (
        <EmptyState
          icon={<CalendarDays size={26} className="text-slate-300 mb-2" />}
          title="Sem eventos próximos"
          description="Nenhum evento agendado."
        />
      ) : (
        <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
          {flatEvents.map((ev) => (
            <div
              key={ev.id}
              className="px-4 py-2.5 hover:bg-slate-50/80 transition-colors flex items-center gap-3"
            >
              {/* Bloco de Data estilo Calendário */}
              <div className="w-11 h-11 rounded-lg bg-[#0f1e36] text-white flex flex-col items-center justify-center shrink-0 tabular-nums">
                <span className="text-sm font-bold leading-none">{ev.dayNumber}</span>
                <span className="text-[10px] font-semibold uppercase text-[#44abff] mt-0.5">
                  {ev.monthShort}
                </span>
              </div>

              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-semibold text-xs sm:text-sm text-[#0f1e36] truncate">
                    {ev.title}
                  </h3>
                  <span className="text-[11px] font-medium text-[#00629e] bg-[#44abff]/10 px-2 py-0.5 rounded-md shrink-0">
                    {ev.category}
                  </span>
                </div>
                <div className="flex items-center gap-3 text-xs text-[#64748b]">
                  <span className="flex items-center gap-1 tabular-nums">
                    <Clock size={12} />
                    {ev.time}
                  </span>
                  <span className="flex items-center gap-1 truncate">
                    <MapPin size={12} />
                    {ev.location}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
