import { lazy } from "react";
import { Route } from "react-router-dom";
import { AuthLayout } from "@/layouts/AuthLayout";
import { PublicGuard } from "./guards/PublicGuard";

const Login = lazy(() => import("@/pages/Login"));

export const publicRoutes = (
  <Route
    element={
      <PublicGuard>
        <AuthLayout />
      </PublicGuard>
    }
  >
    <Route path="/login" element={<Login />} />
  </Route>
);
