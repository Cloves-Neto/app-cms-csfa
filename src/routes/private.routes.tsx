import { lazy, type ReactNode } from "react";
import { Route, Navigate } from "react-router-dom";
import type { PermissionLevel, UserRole } from "@/features/auth";
import { DashboardLayout } from "@/layouts/DashboardLayout";
import { AuthGuard } from "./guards/AuthGuard";
import { RoleGuard } from "./guards/RoleGuard";

const DashboardHome = lazy(() => import("@/pages/DashboardHome"));
const Agenda = lazy(() => import("@/pages/Agenda"));
const Materiais = lazy(() => import("@/pages/Materiais"));
const Banners = lazy(() => import("@/pages/Banners"));
const GaleriaPage = lazy(() => import("@/pages/Galeria"));
const Tags = lazy(() => import("@/pages/Tags"));
const Users = lazy(() => import("@/pages/Users"));
const PostList = lazy(() => import("@/pages/posts/PostList"));
const ReviewQueuePage = lazy(() => import("@/pages/revisao/ReviewQueue"));
const PostEditorPage = lazy(() => import("@/pages/posts/PostEditor"));
const SubmissionsPage = lazy(() => import("@/pages/Submissions"));
const NotificationsPage = lazy(() => import("@/pages/Notifications"));
const AuditLogsPage = lazy(() => import("@/pages/AuditLogs"));
const QuestionsPage = lazy(() => import("@/pages/Questions"));
const ExamsPage = lazy(() => import("@/pages/Exams"));
const ProfilePage = lazy(() => import("@/pages/Profile"));
const DirectoryProfilesPage = lazy(() => import("@/pages/DirectoryProfiles"));
const TimetablePage = lazy(() => import("@/pages/Timetable"));
const ChatPage = lazy(() => import("@/pages/Chat"));

const withScope = (
  allowedRoles: UserRole[],
  element: ReactNode,
  moduleKey?: string,
  minLevel: Exclude<PermissionLevel, "none"> = "view"
) => (
  <RoleGuard allowedRoles={allowedRoles} moduleKey={moduleKey} minLevel={minLevel}>
    {element}
  </RoleGuard>
);

export const privateRoutes = (
  <Route
    path="/dashboard"
    element={
      <AuthGuard>
        <DashboardLayout />
      </AuthGuard>
    }
  >
    <Route index element={<DashboardHome />} />
    <Route path="agenda" element={withScope(["ADMIN", "COORDENACAO", "SECRETARIA", "MARKETING", "TI"], <Agenda />, "agenda")} />
    <Route path="materiais" element={withScope(["ADMIN", "COORDENACAO", "SECRETARIA", "TI"], <Materiais />, "materials")} />
    <Route path="banners" element={withScope(["ADMIN", "COORDENACAO", "MARKETING", "TI"], <Banners />, "banners")} />
    <Route path="galeria" element={withScope(["ADMIN", "COORDENACAO", "MARKETING", "PROFESSOR", "TI"], <GaleriaPage />, "posts", "editor")} />
    <Route path="tags" element={withScope(["ADMIN", "COORDENACAO", "MARKETING", "TI"], <Tags />, "tags")} />
    <Route path="usuarios" element={withScope(["ADMIN", "TI", "COORDENACAO"], <Users />, "users", "view")} />
    <Route path="posts" element={withScope(["ADMIN", "COORDENACAO", "MARKETING", "PROFESSOR", "TI"], <PostList />, "posts", "editor")} />
    <Route path="revisao" element={withScope(["ADMIN", "COORDENACAO", "TI"], <ReviewQueuePage />, "posts", "full")} />
    <Route path="posts/novo" element={withScope(["ADMIN", "COORDENACAO", "MARKETING", "PROFESSOR", "TI"], <PostEditorPage />, "posts", "editor")} />
    <Route path="posts/editar/:id" element={withScope(["ADMIN", "MARKETING", "PROFESSOR", "TI"], <PostEditorPage />, "posts", "editor")} />
    <Route path="atendimento" element={withScope(["ADMIN", "COORDENACAO", "SECRETARIA", "TI"], <SubmissionsPage />, "submissions")} />
    <Route path="mensagens" element={withScope(["ADMIN", "COORDENACAO", "SECRETARIA", "TI"], <SubmissionsPage />, "submissions")} />
    <Route path="notificacoes" element={<NotificationsPage />} />
    <Route path="perfil" element={<ProfilePage />} />
    <Route path="perfis" element={<DirectoryProfilesPage />} />
    <Route path="chat" element={withScope(["ADMIN", "COORDENACAO", "SECRETARIA", "MARKETING", "PROFESSOR", "TI"], <ChatPage />, "chat", "view")} />
    <Route path="grade" element={withScope(["ADMIN", "COORDENACAO", "SECRETARIA", "PROFESSOR", "TI"], <TimetablePage />, "timetable", "view")} />
    <Route path="questoes" element={withScope(["ADMIN", "COORDENACAO", "PROFESSOR", "TI"], <QuestionsPage />, "questions", "view")} />
    <Route path="provas" element={withScope(["ADMIN", "COORDENACAO", "PROFESSOR", "TI"], <ExamsPage />, "exams", "view")} />
    <Route path="logs" element={withScope(["ADMIN", "TI"], <AuditLogsPage />, "logs")} />
    <Route path="ti/redefinir-senha" element={<Navigate to="/dashboard/usuarios" replace />} />
  </Route>
);
