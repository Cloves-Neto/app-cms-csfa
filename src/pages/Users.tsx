import WrapPages from "@/layouts/WrapPages";
import {
  useUsers,
  UserHeader,
  UserFilters,
  UserTable,
  UserFormModal,
  ResetPasswordModal,
  RoleManagerModal,
} from "@/features/users";

export function Users() {
  const u = useUsers();

  return (
    <>
      <WrapPages
        header={
          <UserHeader
            onNewUserClick={u.openCreateModal}
            onManageRolesClick={() => u.setIsRoleModalOpen(true)}
            canManageRoles={u.canManageRoles}
            isCoordinatorView={u.isCoordinatorView}
          />
        }
        content={
          <div className="space-y-4 w-full h-full flex flex-col min-h-0">
            <UserFilters
              searchQuery={u.searchQuery}
              onSearchChange={u.setSearchQuery}
              statusFilter={u.statusFilter}
              onStatusFilterChange={u.setStatusFilter}
              roleFilter={u.roleFilter}
              onRoleFilterChange={u.setRoleFilter}
              stats={u.stats}
            />
            <div className="flex-1 bg-white rounded-xl border border-[#e2e8f0] shadow-xs flex flex-col justify-between overflow-hidden p-2 sm:p-4 min-h-0">
              <UserTable
                users={u.paginatedUsers}
                totalFilteredCount={u.filteredUsers.length}
                isLoading={u.isLoading}
                readOnly={u.isCoordinatorView}
                currentPage={u.currentPage}
                itemsPerPage={u.itemsPerPage}
                onPageChange={u.setCurrentPage}
                onItemsPerPageChange={u.setItemsPerPage}
                onEdit={u.openEditModal}
                onResetPassword={u.openResetPasswordModal}
                onToggleStatus={u.handleToggleStatus}
                onDelete={u.handleDeleteUser}
              />
            </div>
          </div>
        }
      />
      {!u.isCoordinatorView && (
        <>
          <UserFormModal
            isOpen={u.isFormModalOpen}
            onClose={u.closeFormModal}
            onSave={u.handleSaveUser}
            editingUser={u.editingUser}
            coordinators={u.coordinators}
            customRoles={u.customRoles}
          />
          <ResetPasswordModal
            isOpen={u.isResetPasswordModalOpen}
            onClose={u.closeResetPasswordModal}
            user={u.resetPasswordTargetUser}
            onConfirmReset={u.handleResetPassword}
          />
          <RoleManagerModal
            isOpen={u.isRoleModalOpen}
            onClose={() => u.setIsRoleModalOpen(false)}
            roles={u.customRoles}
            onCreateRole={u.handleCreateRole}
            onUpdateRole={u.handleUpdateRole}
            onDeleteRole={u.handleDeleteRole}
          />
        </>
      )}
    </>
  );
}

export default Users;
