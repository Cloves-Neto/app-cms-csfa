import WrapPages from "@/layouts/WrapPages";
import {
  useNotifications,
  NotificationHeader,
  NotificationMarkAllButton,
  NotificationToolbar,
  NotificationInboxList,
  NotificationSendForm,
  NotificationHistoryList,
  NotificationDetailModal,
} from "@/features/notifications";

export function NotificationsPage() {
  const n = useNotifications();

  return (
    <>
      <WrapPages
        header={<NotificationHeader />}
        actions={
          n.activeTab === "INBOX" && n.notifications.length > 0 ? (
            <NotificationMarkAllButton onMarkAllRead={n.handleMarkAllRead} />
          ) : undefined
        }
        content={
          <div className="space-y-4 w-full h-full flex flex-col min-h-0">
            <NotificationToolbar
              activeTab={n.activeTab}
              onTabChange={n.setActiveTab}
              canSend={n.canSend}
              unreadCount={n.unreadCount}
              readFilter={n.readFilter}
              onReadFilterChange={n.setReadFilter}
              dateFilter={n.dateFilter}
              onDateFilterChange={n.setDateFilter}
              searchQuery={n.searchQuery}
              onSearchChange={n.setSearchQuery}
            />
            <div className="flex-1 bg-white rounded-3xl border border-gray-100 p-6 shadow-xs overflow-y-auto min-h-0">
              {n.activeTab === "INBOX" && (
                <NotificationInboxList notifications={n.filteredNotifications} isLoading={n.isLoading} onSelect={n.handleOpenNotification} />
              )}
              {n.activeTab === "SEND" && n.canSend && (
                <NotificationSendForm
                  title={n.title}
                  onTitleChange={n.setTitle}
                  message={n.message}
                  onMessageChange={n.setMessage}
                  type={n.type}
                  onTypeChange={n.setType}
                  targetUserId={n.targetUserId}
                  onTargetUserChange={n.handleTargetUserChange}
                  targetRoles={n.targetRoles}
                  onClearTargets={n.handleClearTargets}
                  onToggleRole={n.toggleRole}
                  onClearUserAndSelectRole={n.handleSelectRole}
                  usersList={n.usersList}
                  actionUrl={n.actionUrl}
                  onActionUrlChange={n.setActionUrl}
                  onAttachmentChange={n.setAttachmentFile}
                  isSending={n.isSending}
                  statusMessage={n.statusMessage}
                  onSubmit={n.handleSendNotification}
                />
              )}
              {n.activeTab === "HISTORY" && n.canSend && (
                <NotificationHistoryList history={n.history} isLoading={n.isLoading} onResend={n.handleResend} onDelete={n.handleDeleteSent} />
              )}
            </div>
          </div>
        }
      />
      <NotificationDetailModal notification={n.selectedNotification} onClose={() => n.setSelectedNotification(null)} />
    </>
  );
}

export default NotificationsPage;
