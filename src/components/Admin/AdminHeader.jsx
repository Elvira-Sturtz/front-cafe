const AdminHeader = () => {
  return (
    <header className="flex items-center justify-between gap-3 border-b border-base-300 bg-base-100 px-5 py-4">
      <div>
        <h1 className="text-lg font-bold">Panel de administración</h1>
        <p className="text-sm text-base-content/60">
          Gestión general de la cafetería
        </p>
      </div>

      <div className="flex items-center gap-2">
        <div className="avatar placeholder">
          <div className="bg-primary text-primary-content rounded-full w-10">
            <span>A</span>
          </div>
        </div>

        <div className="hidden sm:block">
          <p className="font-semibold text-sm">Administrador</p>
          <p className="text-xs text-base-content/60">Sesión administrativa</p>
        </div>
      </div>
    </header>
  );
};

export default AdminHeader;
