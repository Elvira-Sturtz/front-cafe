import AdminSidebar from "../../components/Admin/AdminSidebar";
import AdminHeader from "../../components/Admin/AdminHeader";

const AdminDashboardPage = () => {
  return (
    <div className="min-h-screen bg-base-200">
      <AdminHeader />

      <div className="flex flex-col md:flex-row min-h-[calc(100vh-73px)]">
        <AdminSidebar />

        <main className="flex-1 p-5 md:p-8">
          <div className="mb-8">
            <h2 className="text-2xl font-bold">Bienvenido al panel</h2>

            <p className="text-base-content/60 mt-1">
              Desde aquí podrás administrar los empleados y el menú de la
              cafetería.
            </p>
          </div>

          {/* Módulos principales */}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <section className="card bg-base-100 shadow-sm border border-base-300">
              <div className="card-body">
                <div className="flex items-center justify-between">
                  <div className="text-4xl">👥</div>
                  <span className="badge badge-info">Personal</span>
                </div>

                <h3 className="card-title mt-3">Empleados y accesos</h3>

                <p className="text-base-content/60">
                  Crear usuarios, asignar roles, modificar información y
                  controlar el acceso del personal.
                </p>

                <div className="card-actions justify-end mt-4">
                  <span className="text-sm text-base-content/50">
                    Próximamente
                  </span>
                </div>
              </div>
            </section>

            <section className="card bg-base-100 shadow-sm border border-base-300">
              <div className="card-body">
                <div className="flex items-center justify-between">
                  <div className="text-4xl">☕</div>
                  <span className="badge badge-success">Catálogo</span>
                </div>

                <h3 className="card-title mt-3">Menú y promociones</h3>

                <p className="text-base-content/60">
                  Administrar productos, precios, categorías, promociones y
                  disponibilidad del menú QR.
                </p>

                <div className="card-actions justify-end mt-4">
                  <span className="text-sm text-base-content/50">
                    Próximamente
                  </span>
                </div>
              </div>
            </section>
          </div>

          {/* Información general */}

          <section className="mt-8">
            <h3 className="text-lg font-bold mb-4">
              Herramientas administrativas
            </h3>

            <div className="card bg-base-100 border border-base-300 shadow-sm">
              <div className="card-body">
                <div className="flex items-center gap-3">
                  <span className="text-2xl">📋</span>

                  <div>
                    <h4 className="font-semibold">
                      Administración centralizada
                    </h4>

                    <p className="text-sm text-base-content/60">
                      Los cambios del catálogo se compartirán con el menú QR y
                      las estaciones del KDS.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
};

export default AdminDashboardPage;
