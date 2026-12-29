import type { DashboardArticleItem, DashboardEventGroup } from "../types/dashboard.types";
import { DashboardRecentArticles } from "./DashboardRecentArticles";
import { DashboardRecentLogs } from "./DashboardRecentLogs";
import { DashboardReviewQueue } from "./DashboardReviewQueue";
import { DashboardTeacherPosts } from "./DashboardTeacherPosts";
import { DashboardUpcomingEvents } from "./DashboardUpcomingEvents";

interface DashboardRolePanelsProps {
  role: string;
  eventGroups: DashboardEventGroup[];
  recentArticles: DashboardArticleItem[];
}

export function DashboardRolePanels({
  role,
  eventGroups,
  recentArticles,
}: DashboardRolePanelsProps) {
  if (role === "ADMIN" || role === "TI") {
    return (
      <div className="grid grid-cols-1 min-[900px]:grid-cols-12 gap-3 w-full h-full min-h-0">
        {/* Coluna Principal (7/12): Fluxo Editorial */}
        <div className="min-[900px]:col-span-7 flex flex-col gap-3 min-h-0">
          <div className="flex-1 min-h-0">
            <DashboardReviewQueue />
          </div>
          <div className="flex-1 min-h-0">
            <DashboardRecentArticles articles={recentArticles} />
          </div>
        </div>

        {/* Coluna Secundária (5/12): Operação & Rastreabilidade */}
        <div className="min-[900px]:col-span-5 flex flex-col gap-3 min-h-0">
          <div className="flex-1 min-h-0">
            <DashboardUpcomingEvents eventGroups={eventGroups} />
          </div>
          <div className="flex-1 min-h-0">
            <DashboardRecentLogs />
          </div>
        </div>
      </div>
    );
  }

  if (role === "COORDENACAO") {
    return (
      <div className="grid grid-cols-1 min-[900px]:grid-cols-12 gap-3 w-full h-full min-h-0">
        {/* Coordenação: Revisão + Notícias (7/12) e Agenda (5/12) */}
        <div className="min-[900px]:col-span-7 flex flex-col gap-3 min-h-0">
          <div className="flex-1 min-h-0">
            <DashboardReviewQueue />
          </div>
          <div className="flex-1 min-h-0">
            <DashboardRecentArticles articles={recentArticles} />
          </div>
        </div>

        <div className="min-[900px]:col-span-5 min-h-0">
          <DashboardUpcomingEvents eventGroups={eventGroups} />
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 min-[900px]:grid-cols-12 gap-3 w-full h-full min-h-0">
      {role === "PROFESSOR" && (
        <>
          <div className="min-[900px]:col-span-7 min-h-0">
            <DashboardTeacherPosts />
          </div>
          <div className="min-[900px]:col-span-5 min-h-0">
            <DashboardUpcomingEvents eventGroups={eventGroups} />
          </div>
        </>
      )}

      {role === "SECRETARIA" && (
        <>
          <div className="min-[900px]:col-span-7 min-h-0">
            <DashboardUpcomingEvents eventGroups={eventGroups} />
          </div>
          <div className="min-[900px]:col-span-5 min-h-0">
            <DashboardRecentArticles articles={recentArticles} />
          </div>
        </>
      )}

      {role === "MARKETING" && (
        <>
          <div className="min-[900px]:col-span-7 min-h-0">
            <DashboardRecentArticles articles={recentArticles} />
          </div>
          <div className="min-[900px]:col-span-5 min-h-0">
            <DashboardUpcomingEvents eventGroups={eventGroups} />
          </div>
        </>
      )}
    </div>
  );
}
