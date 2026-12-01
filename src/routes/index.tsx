import { Suspense } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { publicRoutes } from "./public.routes";
import { privateRoutes } from "./private.routes";

function RouteLoader() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#f3f5f8] text-xs font-semibold text-[#0f1e36]/60">
      Carregando...
    </div>
  );
}

export function AppRoutes() {
  return (
    <Suspense fallback={<RouteLoader />}>
      <Routes>
        {publicRoutes}
        {privateRoutes}
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </Suspense>
  );
}

export { AuthGuard } from "./guards/AuthGuard";
export { PublicGuard } from "./guards/PublicGuard";
export { RoleGuard } from "./guards/RoleGuard";
