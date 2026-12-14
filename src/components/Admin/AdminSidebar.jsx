import { NavLink } from "react-router-dom";

// ==========================================
// ESTILOS DE LOS ENLACES
// ==========================================

const linkClass = ({ isActive }) =>
  `flex items-center gap-3 rounded-lg px-4 py-3 transition-colors ${
    isActive
      ? "bg-primary text-primary-content font-semibold"
      : "text-base-content hover:bg-base-200"
  }`;

// ==========================================
// COMPONENTE
// ==========================================

const AdminSidebar = () => {
  return (
    <aside className="w-full border-r border-base-300 bg-base-100 p-4 md:w-64">
      {/* ENCABEZADO */}
      <div className="mb-6 border-b border-base-300 pb-4">
        <h2 className="text-xl font-bold">Administración</h2>

        <p className="mt-1 text-sm text-base-content/60">
          Gestión de cafetería
        </p>
      </div>

      {/* NAVEGACIÓN */}
      <nav className="flex flex-col gap-2">
        {/* INICIO */}
        <NavLink
          to="/admin"
          end
          className={linkClass}
        >
          <span>🏠</span>
          <span>Inicio</span>
        </NavLink>

        {/* EMPLEADOS */}
        <NavLink
          to="/admin/empleados"
          className={linkClass}
        >
          <span>👥</span>
          <span>Empleados y accesos</span>
        </NavLink>

        {/* MENÚ Y PROMOCIONES */}
        <div className="mt-4">
          <p className="mb-2 px-4 text-xs font-semibold uppercase tracking-wider text-base-content/50">
            Menú y promociones
          </p>

          {/* PRODUCTOS */}
          <NavLink
            to="/admin/menu/productos"
            className={linkClass}
          >
            <span>☕</span>
            <span>Productos</span>
          </NavLink>

          {/* PROMOCIONES */}
          <NavLink
            to="/admin/menu/promociones"
            className={linkClass}
          >
            <span>🎁</span>
            <span>Promociones</span>
          </NavLink>
        </div>
      </nav>
    </aside>
  );
};

export default AdminSidebar;
