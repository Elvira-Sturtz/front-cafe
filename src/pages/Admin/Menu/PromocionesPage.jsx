import { useMemo, useState } from "react";

import { useCafe } from "../../../context/CafeContext";
import AdminSidebar from "../../../components/Admin/AdminSidebar";
import AdminHeader from "../../../components/Admin/AdminHeader";
import PromocionForm from "./PromocionForm";

const obtenerProducto = (productos, productoId) =>
  productos.find((producto) => producto.id === productoId);

const obtenerEstadoProducto = (producto) => {
  if (!producto) return "Producto no encontrado";
  if (!producto.activo) return "Inactivo";
  if (!producto.disponible) return "No disponible";
  return "Disponible";
};

const productoPuedeOfrecerse = (producto) =>
  Boolean(producto && producto.activo && producto.disponible);

const evaluarDisponibilidad = (promocion, productos) => {
  if (!promocion.activa) {
    return { disponible: false, motivo: "La promoción está inactiva." };
  }

  if (!promocion.disponible) {
    return {
      disponible: false,
      motivo: "La disponibilidad fue deshabilitada manualmente.",
    };
  }

  if (promocion.esConfigurable) {
    const grupos = promocion.grupos || [];
    const grupoSinOpciones = grupos.find(
      (grupo) =>
        !(grupo.opciones || []).some((opcion) =>
          productoPuedeOfrecerse(obtenerProducto(productos, opcion.productoId)),
        ),
    );

    if (grupos.length === 0) {
      return {
        disponible: false,
        motivo: "La promoción no tiene grupos de opciones configurados.",
      };
    }

    if (grupoSinOpciones) {
      return {
        disponible: false,
        motivo: `El grupo «${grupoSinOpciones.nombre}» no tiene opciones disponibles.`,
      };
    }

    return {
      disponible: true,
      motivo: "Todos los grupos tienen al menos una opción disponible.",
    };
  }

  const componentes = promocion.componentes || [];
  const componenteNoDisponible = componentes.find(
    (componente) =>
      !productoPuedeOfrecerse(
        obtenerProducto(productos, componente.productoId),
      ),
  );

  if (componentes.length === 0) {
    return {
      disponible: false,
      motivo: "La promoción no tiene componentes configurados.",
    };
  }

  if (componenteNoDisponible) {
    const producto = obtenerProducto(
      productos,
      componenteNoDisponible.productoId,
    );
    const nombre = producto?.nombre || "Producto no encontrado";
    return {
      disponible: false,
      motivo: `${nombre}: ${obtenerEstadoProducto(producto).toLowerCase()}.`,
    };
  }

  return {
    disponible: true,
    motivo: "Todos los componentes están disponibles.",
  };
};

const PromocionesPage = () => {
  const { promociones, setPromociones, productos } = useCafe();

  const [busqueda, setBusqueda] = useState("");
  const [filtroEstado, setFiltroEstado] = useState("todas");
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [promocionEditando, setPromocionEditando] = useState(null);

  const promocionesEvaluadas = useMemo(
    () =>
      promociones.map((promocion) => ({
        ...promocion,
        disponibilidadEfectiva: evaluarDisponibilidad(promocion, productos),
      })),
    [promociones, productos],
  );

  const promocionesFiltradas = useMemo(() => {
    const termino = busqueda.trim().toLocaleLowerCase("es-AR");
    return promocionesEvaluadas.filter((promocion) => {
      const coincideBusqueda =
        `${promocion.nombre || ""} ${promocion.descripcion || ""}`
          .toLocaleLowerCase("es-AR")
          .includes(termino);

      let coincideEstado = true;
      if (filtroEstado === "activas") coincideEstado = promocion.activa;
      if (filtroEstado === "inactivas") coincideEstado = !promocion.activa;
      if (filtroEstado === "disponibles")
        coincideEstado = promocion.disponibilidadEfectiva.disponible;
      if (filtroEstado === "no-disponibles")
        coincideEstado = !promocion.disponibilidadEfectiva.disponible;
      return coincideBusqueda && coincideEstado;
    });
  }, [promocionesEvaluadas, busqueda, filtroEstado]);

  const totalPromociones = promociones.length;
  const promocionesActivas = promociones.filter(
    (promocion) => promocion.activa,
  ).length;
  const promocionesDisponibles = promocionesEvaluadas.filter(
    (promocion) => promocion.disponibilidadEfectiva.disponible,
  ).length;

  const cambiarEstado = (id, campo) => {
    setPromociones((actuales) =>
      actuales.map((promocion) =>
        promocion.id === id
          ? { ...promocion, [campo]: !promocion[campo] }
          : promocion,
      ),
    );
  };

  const abrirNuevaPromocion = () => {
    setPromocionEditando(null);
    setMostrarFormulario(true);
  };

  const abrirEdicion = (promocion) => {
    setPromocionEditando(promocion);
    setMostrarFormulario(true);
  };

  const cerrarFormulario = () => {
    setMostrarFormulario(false);
    setPromocionEditando(null);
  };

  const guardarPromocion = (datosPromocion) => {
    if (promocionEditando) {
      setPromociones((actuales) =>
        actuales.map((promocion) =>
          promocion.id === promocionEditando.id
            ? { ...promocion, ...datosPromocion }
            : promocion,
        ),
      );
    } else {
      const nuevaPromocion = {
        id: `promo-${Date.now()}`,
        ...datosPromocion,
      };
      setPromociones((actuales) => [nuevaPromocion, ...actuales]);
    }

    cerrarFormulario();
  };

  const eliminarPromocion = (promocion) => {
    const confirmar = window.confirm(
      `¿Seguro que querés eliminar la promoción "${promocion.nombre}"?`,
    );

    if (!confirmar) return;

    setPromociones((actuales) =>
      actuales.filter((item) => item.id !== promocion.id),
    );
  };

  const limpiarFiltros = () => {
    setBusqueda("");
    setFiltroEstado("todas");
  };

  const renderEstadoProducto = (producto) => {
    const disponible = productoPuedeOfrecerse(producto);
    return (
      <span
        className={`badge badge-sm ${disponible ? "badge-success badge-outline" : "badge-warning badge-outline"}`}
      >
        {obtenerEstadoProducto(producto)}
      </span>
    );
  };

  return (
    <div className="min-h-screen bg-base-200 md:flex">
      <AdminSidebar />

      <div className="min-w-0 flex-1">
        <AdminHeader />

        <main className="p-4 md:p-6">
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
              onClick={abrirNuevaPromocion}
            >
              + Nueva promoción
            </button>
          </div>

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
              <div className="stat-title">Disponibles para ofrecer</div>
              <div className="stat-value text-info">
                {promocionesDisponibles}
              </div>
            </article>
          </section>

          <section className="mb-6 flex flex-col gap-3 sm:flex-row">
            <input
              type="text"
              className="input input-bordered w-full bg-base-100 sm:max-w-md"
              placeholder="Buscar promoción..."
              value={busqueda}
              onChange={(event) => setBusqueda(event.target.value)}
            />
            <select
              className="select select-bordered bg-base-100 sm:w-64"
              value={filtroEstado}
              onChange={(event) => setFiltroEstado(event.target.value)}
            >
              <option value="todas">Todas las promociones</option>
              <option value="activas">Activas</option>
              <option value="inactivas">Inactivas</option>
              <option value="disponibles">Disponibles para ofrecer</option>
              <option value="no-disponibles">
                No disponibles para ofrecer
              </option>
            </select>
            <button
              type="button"
              onClick={limpiarFiltros}
              className="btn btn-ghost"
            >
              Limpiar filtros
            </button>
          </section>

          {promocionesFiltradas.length === 0 ? (
            <div className="rounded-box bg-base-100 p-8 text-center shadow-sm">
              <p className="font-medium">No se encontraron promociones.</p>
              <p className="mt-1 text-sm text-base-content/60">
                Probá con otro nombre o filtro.
              </p>
            </div>
          ) : (
            <div className="grid gap-4 lg:grid-cols-2">
              {promocionesFiltradas.map((promocion) => {
                const evaluacion = promocion.disponibilidadEfectiva;
                return (
                  <article
                    key={promocion.id}
                    className="card border border-base-300 bg-base-100 shadow-sm"
                  >
                    <div className="card-body gap-4">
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
                        ${Number(promocion.precio || 0).toLocaleString("es-AR")}
                      </p>

                      {!promocion.esConfigurable && (
                        <div className="rounded-lg bg-base-200 p-3">
                          <h3 className="mb-2 text-sm font-semibold">
                            Componentes incluidos
                          </h3>
                          <ul className="space-y-2 text-sm">
                            {(promocion.componentes || []).map(
                              (componente, indice) => {
                                const producto = obtenerProducto(
                                  productos,
                                  componente.productoId,
                                );
                                return (
                                  <li
                                    key={`${componente.productoId}-${indice}`}
                                    className="flex flex-wrap items-center justify-between gap-2"
                                  >
                                    <div className="flex flex-wrap items-center gap-2">
                                      <span>
                                        {producto?.nombre ||
                                          "Producto no encontrado"}
                                      </span>
                                      {renderEstadoProducto(producto)}
                                    </div>
                                    <span className="font-semibold">
                                      x {componente.cantidad}
                                    </span>
                                  </li>
                                );
                              },
                            )}
                          </ul>
                        </div>
                      )}

                      {promocion.esConfigurable && (
                        <div className="rounded-lg bg-base-200 p-3">
                          <h3 className="mb-3 text-sm font-semibold">
                            Opciones por grupo
                          </h3>
                          <div className="space-y-3">
                            {(promocion.grupos || []).map((grupo) => {
                              const opcionesValidas = (
                                grupo.opciones || []
                              ).filter((opcion) =>
                                productoPuedeOfrecerse(
                                  obtenerProducto(productos, opcion.productoId),
                                ),
                              ).length;
                              return (
                                <div key={grupo.id}>
                                  <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                                    <p className="text-sm font-medium">
                                      {grupo.nombre}
                                    </p>
                                    <span
                                      className={`badge badge-sm ${opcionesValidas > 0 ? "badge-success badge-outline" : "badge-error badge-outline"}`}
                                    >
                                      {opcionesValidas} opción(es) disponible(s)
                                    </span>
                                  </div>
                                  <div className="space-y-2">
                                    {(grupo.opciones || []).map(
                                      (opcion, indice) => {
                                        const producto = obtenerProducto(
                                          productos,
                                          opcion.productoId,
                                        );
                                        return (
                                          <div
                                            key={`${opcion.productoId}-${indice}`}
                                            className="flex flex-wrap items-center justify-between gap-2 text-sm"
                                          >
                                            <span>
                                              {producto?.nombre ||
                                                "Producto no encontrado"}
                                            </span>
                                            {renderEstadoProducto(producto)}
                                          </div>
                                        );
                                      },
                                    )}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      <div className="divider my-0" />

                      <div className="space-y-3">
                        <div className="flex items-center justify-between gap-3">
                          <div>
                            <p className="font-medium">Estado administrativo</p>
                            <p className="text-xs text-base-content/60">
                              Controla si la promoción está habilitada.
                            </p>
                          </div>
                          <span
                            className={`badge ${promocion.activa ? "badge-success" : "badge-neutral"}`}
                          >
                            {promocion.activa ? "Activa" : "Inactiva"}
                          </span>
                        </div>
                        <button
                          type="button"
                          className={`btn btn-sm ${promocion.activa ? "btn-outline btn-error" : "btn-outline btn-success"}`}
                          onClick={() => cambiarEstado(promocion.id, "activa")}
                        >
                          {promocion.activa
                            ? "Desactivar promoción"
                            : "Activar promoción"}
                        </button>

                        <div className="flex items-center justify-between gap-3">
                          <div>
                            <p className="font-medium">Disponibilidad manual</p>
                            <p className="text-xs text-base-content/60">
                              Configuración definida desde Administración.
                            </p>
                          </div>
                          <span
                            className={`badge ${promocion.disponible ? "badge-info" : "badge-neutral"}`}
                          >
                            {promocion.disponible
                              ? "Habilitada"
                              : "Deshabilitada"}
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

                        <div
                          className={`rounded-lg border p-3 ${evaluacion.disponible ? "border-success/40 bg-success/5" : "border-warning/40 bg-warning/5"}`}
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <p className="font-semibold">
                              Disponibilidad efectiva
                            </p>
                            <span
                              className={`badge ${evaluacion.disponible ? "badge-success" : "badge-warning"}`}
                            >
                              {evaluacion.disponible
                                ? "Puede ofrecerse"
                                : "No puede ofrecerse"}
                            </span>
                          </div>
                          <p className="mt-1 text-xs text-base-content/70">
                            {evaluacion.motivo}
                          </p>
                        </div>

                        <div className="flex flex-wrap justify-end gap-2 pt-2">
                          <button
                            type="button"
                            className="btn btn-sm btn-outline btn-primary"
                            onClick={() => abrirEdicion(promocion)}
                          >
                            Editar
                          </button>
                          <button
                            type="button"
                            className="btn btn-sm btn-outline btn-error"
                            onClick={() => eliminarPromocion(promocion)}
                          >
                            Eliminar
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </main>
      </div>

      {mostrarFormulario && (
        <PromocionForm
          promocion={promocionEditando}
          productos={productos}
          onGuardar={guardarPromocion}
          onCancelar={cerrarFormulario}
        />
      )}
    </div>
  );
};

export default PromocionesPage;
