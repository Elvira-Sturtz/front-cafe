import { Link } from "react-router-dom";

const Navbar = () => {
  return (
    <header className="mb-8">
      <div className="py-8 flex justify-center items-center gap-4">
        <Link
          to={"/register"}
          className="font-semibold py-2 px-4 border hover:scale-[1.1] transition-transform cursor-pointer"
        >
          Crear Cuenta
        </Link>
        <div className="divider"> </div>
        <Link
          to={"/login"}
          className="font-semibold py-2 px-4 border hover:scale-[1.1] transition-transform cursor-pointer"
        >
          Iniciar Sesión
        </Link>
      </div>

      <nav className="navbar bg-base-100 shadow-sm">
        <div className="flex-1">
          <a className="btn btn-ghost text-xl">daisyUI</a>
        </div>
        <div className="flex-none">
          <ul className="menu menu-horizontal px-1">
            <li>
              <a>Link</a>
            </li>
            <li>
              <details>
                <summary>Parent</summary>
                <ul className="bg-base-100 rounded-t-none p-2">
                  <li>
                    <a>Link 1</a>
                  </li>
                  <li>
                    <a>Link 2</a>
                  </li>
                </ul>
              </details>
            </li>
          </ul>
        </div>
      </nav>
    </header>
  );
};

export default Navbar;
