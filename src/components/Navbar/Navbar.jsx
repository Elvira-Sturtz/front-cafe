import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

const Navbar = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  const esAdmin = user?.rol === "admin";
  const esMozo = user?.rol === "mozo" || esAdmin;
  const esKds = user?.rol === "kds" || esAdmin;

  return (
    <header className="mb-8">
      <div className="py-6 flex flex-wrap justify-center items-center gap-4">
        {!isAuthenticated ? (
          <Link
            to="/login"
            className="font-semibold py-2 px-4 border rounded hover:scale-[1.05] transition-transform"
          >
            Iniciar Sesión
          </Link>
        ) : (
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-sm text-base-content/80">
              Sesión: <strong>{user.nombre}</strong> ({user.rol})
            </span>

            {esAdmin && (
              <Link
                to="/register"
                className="btn btn-sm btn-outline"
              >
                Crear Cuenta
              </Link>
            )}

            <button
              type="button"
              onClick={handleLogout}
              className="btn btn-sm btn-error btn-outline"
            >
              Cerrar sesión
            </button>
          </div>
        )}
      </div>

      <nav className="navbar bg-base-100 shadow-sm rounded-box">
        <div className="flex-1">
          <Link
            to="/"
            className="btn btn-ghost text-xl"
          >
            Cafetería
          </Link>
        </div>

        <div className="flex-none">
          <ul className="menu menu-horizontal px-1 gap-1">
            <li>
              <Link to="/mesa/03">Comensal - Mesa 03</Link>
            </li>

            {esKds && (
              <li>
                <Link to="/kds">KDS - Barra</Link>
              </li>
            )}

            {esMozo && (
              <li>
                <Link to="/mozo/panel">Panel del mozo</Link>
              </li>
            )}

            {esAdmin && (
              <li>
                <Link to="/admin">Admin</Link>
              </li>
            )}
          </ul>
        </div>
      </nav>
    </header>
  );
};

export default Navbar;
