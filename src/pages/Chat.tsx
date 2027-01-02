import {
  useChat,
  ChatSidebar,
  ChatThreadPanel,
  PresenceStatusModal,
  GroupCreateModal,
} from "@/features/chat";

export default function ChatPage() {
  const c = useChat();

  return (
    <div className="flex-1 flex flex-col min-h-0 pb-4">
      <div className="flex-1 bg-white rounded-3xl border border-gray-200/80 shadow-xs overflow-hidden flex flex-col md:flex-row min-h-[500px]">
        <ChatSidebar
          currentUserId={c.currentUserId}
          canCreateGroups={c.canCreateGroups}
          myPresence={c.myPresence}
          directory={c.directory}
          presenceMap={c.presenceMap}
          conversations={c.conversations}
          activeConversationId={c.activeConversationId}
          tab={c.sidebarTab}
          searchQuery={c.searchQuery}
          onTabChange={c.setSidebarTab}
          onSearchChange={c.setSearchQuery}
          onSelectConversation={c.selectConversation}
          onStartDirect={c.handleStartDirectChat}
          onOpenPresenceModal={() => c.setIsPresenceModalOpen(true)}
          onOpenGroupModal={() => c.setIsGroupModalOpen(true)}
        />

        <ChatThreadPanel
          currentUserId={c.currentUserId}
          conversation={c.activeConversation}
          messages={c.messages}
          presenceMap={c.presenceMap}
          typingUser={c.typingUser}
          isSending={c.isSending}
          onSendMessage={c.handleSendMessage}
          onTyping={c.notifyTyping}
        />
      </div>

      <PresenceStatusModal
        isOpen={c.isPresenceModalOpen}
        onClose={() => c.setIsPresenceModalOpen(false)}
        myPresence={c.myPresence}
        onSave={c.handleUpdatePresence}
      />

      <GroupCreateModal
        isOpen={c.isGroupModalOpen}
        onClose={() => c.setIsGroupModalOpen(false)}
        users={c.directory}
        onCreate={c.handleCreateGroup}
      />
    </div>
  );
}
