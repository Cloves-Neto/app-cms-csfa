import { useState, useEffect, useMemo, useCallback } from "react";
import { useAuth } from "@/features/auth";
import { userService, UserService } from "../services/user.service";
import { roleService, RoleService } from "../services/role.service";
import type {
  CreateCustomRoleInput,
  CreateUserInput,
  CustomRoleItem,
  UserItem,
  UserStats,
  UserStatus,
} from "../types/user.types";

interface UseUsersOptions {
  service?: UserService;
  rolesSvc?: RoleService;
  itemsPerPage?: number;
}

export function useUsers(options: UseUsersOptions = {}) {
  const { user: currentUser } = useAuth();
  const isCoordinatorView = String(currentUser?.role || "").toUpperCase() === "COORDENACAO";
  const canManageRoles = String(currentUser?.role || "").toUpperCase() === "ADMIN";
  const service = options.service ?? userService;
  const rolesSvc = options.rolesSvc ?? roleService;
  const [itemsPerPage, setItemsPerPageState] = useState<number>(options.itemsPerPage ?? 5);

  const [users, setUsers] = useState<UserItem[]>([]);
  const [customRoles, setCustomRoles] = useState<CustomRoleItem[]>([]);
  const [isRoleModalOpen, setIsRoleModalOpen] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Filtros
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [statusFilter, setStatusFilter] = useState<"all" | UserStatus>("all");
  const [roleFilter, setRoleFilter] = useState<string>("all");
  const [currentPage, setCurrentPage] = useState<number>(1);

  // Estados de Modais
  const [isFormModalOpen, setIsFormModalOpen] = useState<boolean>(false);
  const [editingUser, setEditingUser] = useState<UserItem | null>(null);
  const [isResetPasswordModalOpen, setIsResetPasswordModalOpen] = useState<boolean>(false);
  const [resetPasswordTargetUser, setResetPasswordTargetUser] = useState<UserItem | null>(null);

  const loadUsers = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [data, rolesList] = await Promise.all([
        isCoordinatorView ? service.getMySubordinates() : service.getAll(),
        !isCoordinatorView ? rolesSvc.listRoles().catch(() => []) : Promise.resolve([]),
      ]);
      setUsers(data);
      setCustomRoles(rolesList);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Erro ao carregar usuários");
    } finally {
      setIsLoading(false);
    }
  }, [service, rolesSvc, isCoordinatorView]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  // Estatísticas calculadas
  const stats: UserStats = useMemo(() => {
    const active = users.filter((u) => u.status === "active").length;
    const businessHours = users.filter((u) => u.accessSchedule === "business_hours").length;
    const blocked = users.filter((u) => u.status === "blocked").length;
    return {
      total: users.length,
      active,
      businessHours,
      blocked,
    };
  }, [users]);

  // Filtragem
  const filteredUsers = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return users.filter((user) => {
      const matchesSearch =
        !query ||
        user.name.toLowerCase().includes(query) ||
        user.email.toLowerCase().includes(query) ||
        user.role.toLowerCase().includes(query);

      const matchesStatus = statusFilter === "all" || user.status === statusFilter;
      const matchesRole =
        roleFilter === "all" ||
        user.role.toLowerCase().includes(roleFilter.toLowerCase()) ||
        user.systemRole?.toLowerCase() === roleFilter.toLowerCase();

      return matchesSearch && matchesStatus && matchesRole;
    });
  }, [users, searchQuery, statusFilter, roleFilter]);

  // Paginação
  const totalPages = Math.ceil(filteredUsers.length / itemsPerPage) || 1;
  const paginatedUsers = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filteredUsers.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredUsers, currentPage, itemsPerPage]);

  // Abertura / Fechamento de Modais
  const openCreateModal = useCallback(() => {
    setEditingUser(null);
    setIsFormModalOpen(true);
  }, []);

  const openEditModal = useCallback((user: UserItem) => {
    setEditingUser(user);
    setIsFormModalOpen(true);
  }, []);

  const closeFormModal = useCallback(() => {
    setIsFormModalOpen(false);
    setEditingUser(null);
  }, []);

  const openResetPasswordModal = useCallback((user: UserItem) => {
    setResetPasswordTargetUser(user);
    setIsResetPasswordModalOpen(true);
  }, []);

  const closeResetPasswordModal = useCallback(() => {
    setIsResetPasswordModalOpen(false);
    setResetPasswordTargetUser(null);
  }, []);

  // Handlers de Ações
  const handleSaveUser = useCallback(
    async (data: CreateUserInput) => {
      if (editingUser) {
        const updated = await service.update(editingUser.id, data);
        setUsers((prev) => prev.map((u) => (u.id === editingUser.id ? updated : u)));
      } else {
        const created = await service.create(data);
        setUsers((prev) => [created, ...prev]);
      }
      closeFormModal();
    },
    [editingUser, service, closeFormModal]
  );

  const handleDeleteUser = useCallback(
    async (id: string | number) => {
      await service.delete(id);
      setUsers((prev) => prev.filter((u) => u.id !== id));
    },
    [service]
  );

  const handleToggleStatus = useCallback(
    async (id: string | number, newStatus: UserStatus) => {
      const updated = await service.toggleStatus(id, newStatus);
      setUsers((prev) => prev.map((u) => (u.id === id ? updated : u)));
    },
    [service]
  );

  const handleResetPassword = useCallback(
    async (userId: string | number, newPass: string) => {
      await service.resetPassword(userId, newPass);
      closeResetPasswordModal();
    },
    [service, closeResetPasswordModal]
  );

  const handleAssignCoordinator = useCallback(
    async (userId: string | number, coordinatorId: string | null) => {
      const updated = await service.assignCoordinator(userId, coordinatorId);
      setUsers((prev) => prev.map((u) => (u.id === userId ? updated : u)));
    },
    [service]
  );

  const coordinators = useMemo(
    () => users.filter((u) => u.systemRole === "COORDENACAO" && u.status === "active"),
    [users]
  );

  const handleCreateRole = useCallback(
    async (input: CreateCustomRoleInput) => {
      const created = await rolesSvc.createRole(input);
      setCustomRoles((prev) => [...prev, created]);
    },
    [rolesSvc]
  );

  const handleUpdateRole = useCallback(
    async (id: string, input: Partial<CreateCustomRoleInput>) => {
      const updated = await rolesSvc.updateRole(id, input);
      setCustomRoles((prev) => prev.map((r) => (r.id === id ? updated : r)));
    },
    [rolesSvc]
  );

  const handleDeleteRole = useCallback(
    async (id: string) => {
      await rolesSvc.deleteRole(id);
      setCustomRoles((prev) => prev.filter((r) => r.id !== id));
    },
    [rolesSvc]
  );

  return {
    users,
    customRoles,
    canManageRoles,
    isRoleModalOpen,
    setIsRoleModalOpen,
    isCoordinatorView,
    coordinators,
    filteredUsers,
    paginatedUsers,
    stats,
    isLoading,
    error,
    searchQuery,
    statusFilter,
    roleFilter,
    currentPage,
    totalPages,
    itemsPerPage,
    isFormModalOpen,
    editingUser,
    isResetPasswordModalOpen,
    resetPasswordTargetUser,
    setSearchQuery: (q: string) => {
      setSearchQuery(q);
      setCurrentPage(1);
    },
    setStatusFilter: (s: "all" | UserStatus) => {
      setStatusFilter(s);
      setCurrentPage(1);
    },
    setRoleFilter: (r: string) => {
      setRoleFilter(r);
      setCurrentPage(1);
    },
    setCurrentPage,
    setItemsPerPage: (count: number) => {
      setItemsPerPageState(count);
      setCurrentPage(1);
    },
    refetch: loadUsers,
    openCreateModal,
    openEditModal,
    closeFormModal,
    openResetPasswordModal,
    closeResetPasswordModal,
    handleSaveUser,
    handleDeleteUser,
    handleToggleStatus,
    handleResetPassword,
    handleAssignCoordinator,
    handleCreateRole,
    handleUpdateRole,
    handleDeleteRole,
  };
}
