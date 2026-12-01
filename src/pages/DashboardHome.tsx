import WrapPages from "@/layouts/WrapPages";
import { useAuth } from "@/features/auth";
import {
  useDashboard,
  DashboardHeader,
  DashboardSummaryCards,
  DashboardRolePanels,
  DashboardSkeleton,
  NotifyModal,
} from "@/features/dashboard";

export function DashboardHome() {
  const { user } = useAuth();
  const d = useDashboard();
  const role = (user?.role || "ADMIN").toUpperCase();

  if (d.isLoading) {
    return <WrapPages header={<></>} content={<DashboardSkeleton />} />;
  }

  return (
    <>
      <WrapPages
        header={<DashboardHeader onOpenNotifyModal={() => d.setIsNotifyModalOpen(true)} />}
        actions={<DashboardSummaryCards metrics={d.metrics} />}
        content={
          <DashboardRolePanels
            role={role}
            eventGroups={d.eventGroups}
            recentArticles={d.recentArticles}
          />
        }
      />
      <NotifyModal
        isOpen={d.isNotifyModalOpen}
        onClose={() => d.setIsNotifyModalOpen(false)}
        onSend={d.handleSendNotification}
        isSending={d.isSendingNotification}
      />
    </>
  );
}

export default DashboardHome;
