import { Link } from "react-router-dom";

const Navbar = () => {
  return (
    <header className="mb-8">
      <div className="py-8 flex justify-center items-center gap-4">
        <Link
          to="/register"
          className="font-semibold py-2 px-4 border hover:scale-[1.1] transition-transform cursor-pointer"
        >
          Crear Cuenta
        </Link>

        <div className="divider"></div>

        <Link
          to="/login"
          className="font-semibold py-2 px-4 border hover:scale-[1.1] transition-transform cursor-pointer"
        >
          Iniciar Sesión
        </Link>
      </div>

      <nav className="navbar bg-base-100 shadow-sm">
        <div className="flex-1">
          <Link
            to="/"
            className="btn btn-ghost text-xl"
          >
            Cafetería
          </Link>
        </div>

        <div className="flex-none">
          <ul className="menu menu-horizontal px-1">
            <li>
              <Link to="/mesa/03">Comensal - Mesa 03</Link>
            </li>

            <li>
              <Link to="/kds">KDS - Barra</Link>
            </li>

            <li>
              <Link to="/mozo/panel">Panel del mozo</Link>
            </li>
          </ul>
        </div>
      </nav>
    </header>
  );
};

export default Navbar;
