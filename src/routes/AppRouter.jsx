import { Routes, Route } from "react-router-dom";

import ProtectedRoute from "./ProtectedRoute";

import LoginPage from "../pages/LoginPage";
import RegisterPage from "../pages/RegisterPage";

import TableHubPage from "../pages/Comensal/TableHubPage";
import GuestOrderPage from "../pages/Comensal/GuestOrderPage";
import GuestOrderStatusPage from "../pages/Comensal/GuestOrderStatusPage";

import WaiterOrderPage from "../pages/Mozo/WaiterOrderPage";
import WaiterDashboardPage from "../pages/Mozo/WaiterDashboardPage";

import KdsPage from "../pages/Barra/KdsPage";

import AdminDashboardPage from "../pages/Admin/AdminDashboardPage";
import EmpleadosPage from "../pages/Admin/Empleados/EmpleadosPage";
import PromocionesPage from "../pages/Admin/Menu/PromocionesPage";
import ProductosPage from "../pages/Admin/Menu/ProductosPage";

const AppRouter = () => {
  return (
    <Routes>
      {/* Acceso público de personal */}
      <Route
        path="/login"
        element={<LoginPage />}
      />

      {/* Registro restringido a administración */}
      <Route
        path="/register"
        element={
          <ProtectedRoute allowedRoles={["admin"]}>
            <RegisterPage />
          </ProtectedRoute>
        }
      />

      {/* Rutas del comensal  (QR sin login) */}
      <Route
        path="/mesa/:numero"
        element={<TableHubPage />}
      />

      <Route
        path="/mesa/:numero/pedido/:modo?"
        element={<GuestOrderPage />}
      />

      <Route
        path="/mesa/:numero/pedido/estado"
        element={<GuestOrderStatusPage />}
      />

      {/* Rutas del mozo */}
      <Route
        path="/mozo/pedido"
        element={
          <ProtectedRoute allowedRoles={["mozo", "admin"]}>
            <WaiterOrderPage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/mozo/panel"
        element={
          <ProtectedRoute allowedRoles={["mozo", "admin"]}>
            <WaiterDashboardPage />
          </ProtectedRoute>
        }
      />

      {/* Rutas de la barra / KDS */}
      <Route
        path="/kds"
        element={
          <ProtectedRoute allowedRoles={["kds", "admin"]}>
            <KdsPage />
          </ProtectedRoute>
        }
      />

      {/* Rutas del administrador */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute allowedRoles={["admin"]}>
            <AdminDashboardPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/empleados"
        element={
          <ProtectedRoute allowedRoles={["admin"]}>
            <EmpleadosPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/menu/promociones"
        element={
          <ProtectedRoute allowedRoles={["admin"]}>
            <PromocionesPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/menu/productos"
        element={
          <ProtectedRoute allowedRoles={["admin"]}>
            <ProductosPage />
          </ProtectedRoute>
        }
      />
    </Routes>
  );
};

export default AppRouter;
