import { lazy } from "react";
import { Route, Navigate } from "react-router-dom";
import { DashboardLayout } from "@/layouts/DashboardLayout";
import { AuthGuard } from "./guards/AuthGuard";

const DashboardHome = lazy(() => import("@/pages/DashboardHome"));
const Agenda = lazy(() => import("@/pages/Agenda"));
const Materiais = lazy(() => import("@/pages/Materiais"));
const Banners = lazy(() => import("@/pages/Banners"));
const Tags = lazy(() => import("@/pages/Tags"));
const Users = lazy(() => import("@/pages/Users"));
const PostList = lazy(() => import("@/pages/posts/PostList"));
const ReviewQueuePage = lazy(() => import("@/pages/revisao/ReviewQueue"));
const PostEditorPage = lazy(() => import("@/pages/posts/PostEditor"));
const SubmissionsPage = lazy(() => import("@/pages/Submissions"));
const NotificationsPage = lazy(() => import("@/pages/Notifications"));
const AuditLogsPage = lazy(() => import("@/pages/AuditLogs"));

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
    <Route path="agenda" element={<Agenda />} />
    <Route path="materiais" element={<Materiais />} />
    <Route path="banners" element={<Banners />} />
    <Route path="tags" element={<Tags />} />
    <Route path="usuarios" element={<Users />} />
    <Route path="posts" element={<PostList />} />
    <Route path="revisao" element={<ReviewQueuePage />} />
    <Route path="posts/novo" element={<PostEditorPage />} />
    <Route path="posts/editar/:id" element={<PostEditorPage />} />
    <Route path="atendimento" element={<SubmissionsPage />} />
    <Route path="mensagens" element={<SubmissionsPage />} />
    <Route path="notificacoes" element={<NotificationsPage />} />
    <Route path="logs" element={<AuditLogsPage />} />
    <Route path="ti/redefinir-senha" element={<Navigate to="/dashboard/usuarios" replace />} />
  </Route>
);
