import { useMemo, useState } from "react";

import { promociones as promocionesIniciales } from "../../../data/promociones";
import { productos } from "../../../data/productos";

import AdminSidebar from "../../../components/Admin/AdminSidebar";
import AdminHeader from "../../../components/Admin/AdminHeader";

// ==========================================
// FUNCIONES AUXILIARES
// ==========================================

const obtenerProducto = (productoId) => {
  return productos.find((producto) => producto.id === productoId);
};

const obtenerNombreProducto = (productoId) => {
  return obtenerProducto(productoId)?.nombre || "Producto no encontrado";
};

// ==========================================
// COMPONENTE PRINCIPAL
// ==========================================

const PromocionesPage = () => {
  const [promociones, setPromociones] = useState(
    promocionesIniciales.map((promocion) => ({
      ...promocion,
      componentes: promocion.componentes?.map((componente) => ({
        ...componente,
      })),
      grupos: promocion.grupos?.map((grupo) => ({
        ...grupo,
        opciones: grupo.opciones.map((opcion) => ({ ...opcion })),
      })),
    })),
  );

  const [busqueda, setBusqueda] = useState("");
  const [filtroEstado, setFiltroEstado] = useState("todas");

  // ==========================================
  // FILTRADO
  // ==========================================

  const promocionesFiltradas = useMemo(() => {
    return promociones.filter((promocion) => {
      const coincideBusqueda =
        promocion.nombre.toLowerCase().includes(busqueda.toLowerCase()) ||
        promocion.descripcion.toLowerCase().includes(busqueda.toLowerCase());

      let coincideEstado = true;

      if (filtroEstado === "activas") {
        coincideEstado = promocion.activa;
      }

      if (filtroEstado === "inactivas") {
        coincideEstado = !promocion.activa;
      }

      if (filtroEstado === "disponibles") {
        coincideEstado = promocion.disponible;
      }

      if (filtroEstado === "no-disponibles") {
        coincideEstado = !promocion.disponible;
      }

      return coincideBusqueda && coincideEstado;
    });
  }, [promociones, busqueda, filtroEstado]);

  // ==========================================
  // CONTADORES
  // ==========================================

  const totalPromociones = promociones.length;

  const promocionesActivas = promociones.filter(
    (promocion) => promocion.activa,
  ).length;

  const promocionesDisponibles = promociones.filter(
    (promocion) => promocion.disponible,
  ).length;

  // ==========================================
  // CAMBIAR ESTADOS
  // ==========================================

  const cambiarEstado = (id, campo) => {
    setPromociones((actuales) =>
      actuales.map((promocion) =>
        promocion.id === id
          ? {
              ...promocion,
              [campo]: !promocion[campo],
            }
          : promocion,
      ),
    );
  };

  // ==========================================
  // VISTA
  // ==========================================

  return (
    <div className="min-h-screen bg-base-200 md:flex">
      <AdminSidebar />

      <div className="min-w-0 flex-1">
        <AdminHeader />

        <main className="p-4 md:p-6">
          {/* ENCABEZADO */}
          <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-2xl font-bold">Promociones</h1>

              <p className="mt-1 text-sm text-base-content/60">
                Administrá las promociones del menú.
              </p>
            </div>

            <button
              type="button"
              className="btn btn-primary"
              disabled
              title="Próximamente"
            >
              + Nueva promoción
            </button>
          </div>

          {/* CONTADORES */}
          <section className="mb-6 grid gap-3 sm:grid-cols-3">
            <article className="stat rounded-box bg-base-100 shadow-sm">
              <div className="stat-title">Total de promociones</div>
              <div className="stat-value text-primary">{totalPromociones}</div>
            </article>

            <article className="stat rounded-box bg-base-100 shadow-sm">
              <div className="stat-title">Activas</div>
              <div className="stat-value text-success">
                {promocionesActivas}
              </div>
            </article>

            <article className="stat rounded-box bg-base-100 shadow-sm">
              <div className="stat-title">Disponibles</div>
              <div className="stat-value text-info">
                {promocionesDisponibles}
              </div>
            </article>
          </section>

          {/* BÚSQUEDA Y FILTROS */}
          <section className="mb-6 flex flex-col gap-3 sm:flex-row">
            <input
              type="text"
              className="input input-bordered w-full bg-base-100 sm:max-w-md"
              placeholder="Buscar promoción..."
              value={busqueda}
              onChange={(event) => setBusqueda(event.target.value)}
            />

            <select
              className="select select-bordered bg-base-100 sm:w-56"
              value={filtroEstado}
              onChange={(event) => setFiltroEstado(event.target.value)}
            >
              <option value="todas">Todas las promociones</option>
              <option value="activas">Activas</option>
              <option value="inactivas">Inactivas</option>
              <option value="disponibles">Disponibles</option>
              <option value="no-disponibles">No disponibles</option>
            </select>
          </section>

          {/* LISTADO */}
          <section>
            {promocionesFiltradas.length === 0 ? (
              <div className="rounded-box bg-base-100 p-8 text-center shadow-sm">
                <p className="font-medium">No se encontraron promociones.</p>

                <p className="mt-1 text-sm text-base-content/60">
                  Probá con otro nombre o filtro.
                </p>
              </div>
            ) : (
              <div className="grid gap-4 lg:grid-cols-2">
                {promocionesFiltradas.map((promocion) => (
                  <article
                    key={promocion.id}
                    className="card border border-base-300 bg-base-100 shadow-sm"
                  >
                    <div className="card-body gap-4">
                      {/* NOMBRE Y PRECIO */}
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="min-w-0">
                          <h2 className="card-title text-lg">
                            {promocion.nombre}
                          </h2>

                          <p className="mt-1 text-sm text-base-content/60">
                            {promocion.descripcion}
                          </p>
                        </div>

                        <span className="badge badge-primary badge-lg">
                          {promocion.esConfigurable
                            ? "Configurable"
                            : "Cerrada"}
                        </span>
                      </div>

                      <p className="text-2xl font-bold text-primary">
                        ${promocion.precio.toLocaleString("es-AR")}
                      </p>

                      {/* COMPONENTES DE PROMOCIÓN CERRADA */}
                      {!promocion.esConfigurable && (
                        <div className="rounded-lg bg-base-200 p-3">
                          <h3 className="mb-2 text-sm font-semibold">
                            Componentes incluidos
                          </h3>

                          <ul className="space-y-2 text-sm">
                            {promocion.componentes.map((componente) => (
                              <li
                                key={componente.productoId}
                                className="flex items-center justify-between gap-2"
                              >
                                <span>
                                  {obtenerNombreProducto(componente.productoId)}
                                </span>

                                <span className="font-semibold">
                                  x {componente.cantidad}
                                </span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {/* OPCIONES DE PROMOCIÓN CONFIGURABLE */}
                      {promocion.esConfigurable && (
                        <div className="rounded-lg bg-base-200 p-3">
                          <h3 className="mb-3 text-sm font-semibold">
                            Opciones disponibles
                          </h3>

                          <div className="space-y-3">
                            {promocion.grupos.map((grupo) => (
                              <div key={grupo.id}>
                                <p className="mb-1 text-sm font-medium">
                                  {grupo.nombre}
                                </p>

                                <div className="flex flex-wrap gap-2">
                                  {grupo.opciones.map((opcion) => (
                                    <span
                                      key={opcion.productoId}
                                      className="badge badge-outline"
                                    >
                                      {obtenerNombreProducto(opcion.productoId)}
                                    </span>
                                  ))}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* ESTADOS */}
                      <div className="divider my-0" />

                      <div className="flex flex-col gap-3">
                        <div className="flex items-center justify-between gap-3">
                          <div>
                            <p className="font-medium">Estado</p>
                            <p className="text-xs text-base-content/60">
                              Controla si la promoción está habilitada.
                            </p>
                          </div>

                          <span
                            className={`badge ${
                              promocion.activa
                                ? "badge-success"
                                : "badge-neutral"
                            }`}
                          >
                            {promocion.activa ? "Activa" : "Inactiva"}
                          </span>
                        </div>

                        <button
                          type="button"
                          className={`btn btn-sm ${
                            promocion.activa
                              ? "btn-outline btn-error"
                              : "btn-outline btn-success"
                          }`}
                          onClick={() => cambiarEstado(promocion.id, "activa")}
                        >
                          {promocion.activa
                            ? "Desactivar promoción"
                            : "Activar promoción"}
                        </button>

                        <div className="flex items-center justify-between gap-3">
                          <div>
                            <p className="font-medium">Disponibilidad</p>
                            <p className="text-xs text-base-content/60">
                              Controla si aparece en el menú.
                            </p>
                          </div>

                          <span
                            className={`badge ${
                              promocion.disponible
                                ? "badge-info"
                                : "badge-neutral"
                            }`}
                          >
                            {promocion.disponible
                              ? "Disponible"
                              : "No disponible"}
                          </span>
                        </div>

                        <button
                          type="button"
                          className="btn btn-sm btn-outline"
                          onClick={() =>
                            cambiarEstado(promocion.id, "disponible")
                          }
                        >
                          {promocion.disponible
                            ? "Marcar no disponible"
                            : "Marcar disponible"}
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        </main>
      </div>
    </div>
  );
};

export default PromocionesPage;
