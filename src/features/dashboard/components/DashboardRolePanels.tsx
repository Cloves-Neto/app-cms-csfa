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
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 lg:grid-rows-2 gap-4 sm:gap-6 w-full h-full min-h-0">
      {(role === "ADMIN" || role === "TI") && (
        <>
          <DashboardUpcomingEvents eventGroups={eventGroups} />
          <DashboardRecentLogs />
          <DashboardReviewQueue />
          <DashboardRecentArticles articles={recentArticles} />
        </>
      )}

      {role === "COORDENACAO" && (
        <>
          <DashboardReviewQueue />
          <DashboardUpcomingEvents eventGroups={eventGroups} />
        </>
      )}

      {role === "PROFESSOR" && (
        <>
          <DashboardTeacherPosts />
          <DashboardUpcomingEvents eventGroups={eventGroups} />
        </>
      )}

      {role === "SECRETARIA" && (
        <>
          <DashboardUpcomingEvents eventGroups={eventGroups} />
          <DashboardRecentArticles articles={recentArticles} />
        </>
      )}
    </div>
  );
}
