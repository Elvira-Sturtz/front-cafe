import { useMemo, useState } from "react";

import { useCafe } from "../../../context/CafeContext";
import { categorias } from "../../../data/categorias";

import AdminSidebar from "../../../components/Admin/AdminSidebar";
import AdminHeader from "../../../components/Admin/AdminHeader";
import ProductoForm from "./ProductoForm";

// ==========================================
// COMPONENTE PRINCIPAL
// ==========================================

const ProductosPage = () => {
  const { productos, setProductos } = useCafe();

  const [busqueda, setBusqueda] = useState("");
  const [filtroCategoria, setFiltroCategoria] = useState("todas");

  const [filtroEstacion, setFiltroEstacion] = useState("todas");

  const [filtroEstado, setFiltroEstado] = useState("todos");
  const [filtroDisponibilidad, setFiltroDisponibilidad] = useState("todos");

  const [ordenamiento, setOrdenamiento] = useState("nombre-asc");

  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [productoSeleccionado, setProductoSeleccionado] = useState(null);

  // ==========================================
  // CONTADORES
  // ==========================================

  const totalProductos = productos.length;

  const productosActivos = productos.filter(
    (producto) => producto.activo,
  ).length;

  const productosDisponibles = productos.filter(
    (producto) => producto.activo && producto.disponible,
  ).length;

  // ==========================================
  // FILTRADO
  // ==========================================

  const productosFiltrados = useMemo(() => {
    const termino = busqueda.trim().toLocaleLowerCase("es-AR");

    const resultado = productos.filter((producto) => {
      const textoProducto =
        `${producto.nombre || ""} ${producto.descripcion || ""}`.toLocaleLowerCase(
          "es-AR",
        );

      const coincideBusqueda = !termino || textoProducto.includes(termino);
      //  const coincideBusqueda = producto.nombre
      //     .toLowerCase()
      //     .includes(busqueda.toLowerCase());

      const coincideCategoria =
        filtroCategoria === "todas" || producto.categoria === filtroCategoria;

      const coincideEstacion =
        filtroEstacion === "todas" || producto.estacion === filtroEstacion;

      const coincideEstado =
        filtroEstado === "todos" ||
        (filtroEstado === "activos" && producto.activo) ||
        (filtroEstado === "inactivos" && !producto.activo);

      const estaDisponible = producto.activo && producto.disponible;

      const coincideDisponibilidad =
        filtroDisponibilidad === "todos" ||
        (filtroDisponibilidad === "disponibles" && estaDisponible) ||
        (filtroDisponibilidad === "no-disponibles" && !estaDisponible);

      return (
        coincideBusqueda &&
        coincideCategoria &&
        coincideEstacion &&
        coincideEstado &&
        coincideDisponibilidad
      );
    });

    const comparadores = {
      "nombre-asc": (a, b) =>
        (a.nombre || "").localeCompare(b.nombre || "", "es", {
          sensitivity: "base",
        }),
      "nombre-desc": (a, b) =>
        (b.nombre || "").localeCompare(a.nombre || "", "es", {
          sensitivity: "base",
        }),
      "precio-asc": (a, b) => Number(a.precio || 0) - Number(b.precio || 0),
      "precio-desc": (a, b) => Number(b.precio || 0) - Number(a.precio || 0),
      "orden-preparacion": (a, b) =>
        Number(a.ordenPreparacion || 0) - Number(b.ordenPreparacion || 0),
    };
    return [...resultado].sort(
      comparadores[ordenamiento] || comparadores["nombre-asc"],
    );
  }, [
    productos,
    busqueda,
    filtroCategoria,
    filtroEstacion,
    filtroEstado,
    filtroDisponibilidad,
    ordenamiento,
  ]);

  // ==========================================
  // ABRIR FORMULARIO
  // ==========================================

  const abrirNuevoProducto = () => {
    setProductoSeleccionado(null);
    setMostrarFormulario(true);
  };

  const abrirEditarProducto = (producto) => {
    setProductoSeleccionado(producto);
    setMostrarFormulario(true);
  };

  const cerrarFormulario = () => {
    setMostrarFormulario(false);
    setProductoSeleccionado(null);
  };

  // ==========================================
  // GUARDAR PRODUCTO
  // ==========================================

  const guardarProducto = (datosProducto) => {
    if (productoSeleccionado) {
      setProductos((prev) =>
        prev.map((producto) =>
          producto.id === productoSeleccionado.id
            ? {
                ...producto,
                ...datosProducto,
                id: producto.id,
              }
            : producto,
        ),
      );
    } else {
      const nuevoId =
        productos.length > 0
          ? Math.max(...productos.map((producto) => producto.id)) + 1
          : 1;

      setProductos((prev) => [
        ...prev,
        {
          ...datosProducto,
          id: nuevoId,
        },
      ]);
    }

    cerrarFormulario();
  };

  // ==========================================
  // CAMBIAR ESTADOS
  // ==========================================

  const cambiarEstado = (id, campo) => {
    setProductos((prev) =>
      prev.map((producto) =>
        producto.id === id
          ? {
              ...producto,
              [campo]: !producto[campo],
            }
          : producto,
      ),
    );
  };

  // ==========================================
  // RESTABLECER FILTROS
  // ==========================================

  const limpiarFiltros = () => {
    setBusqueda("");
    setFiltroCategoria("todas");
    setFiltroEstacion("todas");
    setFiltroEstado("todos");
    setFiltroDisponibilidad("todos");
    setOrdenamiento("nombre-asc");
  };

  const estaciones = [
    ...new Set(productos.map((producto) => producto.estacion).filter(Boolean)),
  ];

  // ==========================================
  // VISTA
  // ==========================================

  return (
    <div className="min-h-screen bg-base-200 md:flex">
      <AdminSidebar />

      <div className="min-w-0 flex-1">
        <AdminHeader />

        <main className="space-y-6 p-4 md:p-6">
          {/* ENCABEZADO */}
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h1 className="text-2xl font-bold">Productos</h1>

              <p className="mt-1 text-sm text-base-content/60">
                Administrá los productos del menú de la cafetería.
              </p>
            </div>

            <button
              onClick={abrirNuevoProducto}
              className="btn btn-primary"
            >
              + Nuevo producto
            </button>
          </div>

          {/* ESTADÍSTICAS */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-base-300 bg-base-100 p-4">
              <p className="text-sm text-base-content/60">Total de productos</p>
              <p className="mt-1 text-2xl font-bold">{totalProductos}</p>
            </div>

            <div className="rounded-xl border border-base-300 bg-base-100 p-4">
              <p className="text-sm text-base-content/60">Productos activos</p>
              <p className="mt-1 text-2xl font-bold text-success">
                {productosActivos}
              </p>
            </div>

            <div className="rounded-xl border border-base-300 bg-base-100 p-4">
              <p className="text-sm text-base-content/60">
                Disponibles en el menú
              </p>
              <p className="mt-1 text-2xl font-bold text-primary">
                {productosDisponibles}
              </p>
            </div>
          </div>

          {/* FILTROS */}
          <section className="rounded-xl border border-base-300 bg-base-100 p-4">
            <h2 className="mb-4 font-semibold">Buscar y filtrar</h2>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
              <input
                type="text"
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                placeholder="Buscar producto por nombre o descripción..."
                className="input input-bordered w-full"
              />

              <select
                value={filtroCategoria}
                onChange={(e) => setFiltroCategoria(e.target.value)}
                className="select select-bordered w-full"
              >
                <option value="todas">Todas las categorías</option>

                {categorias.map((categoria) => (
                  <option
                    key={categoria.id}
                    value={categoria.nombre}
                  >
                    {categoria.nombre}
                  </option>
                ))}
              </select>

              <select
                value={filtroEstacion}
                onChange={(e) => setFiltroEstacion(e.target.value)}
                className="select select-bordered w-full"
              >
                <option value="todas">Todas las estaciones</option>
                {estaciones.map((estacion) => (
                  <option
                    key={estacion}
                    value={estacion}
                  >
                    {estacion}
                  </option>
                ))}
              </select>

              <select
                value={filtroEstado}
                onChange={(e) => setFiltroEstado(e.target.value)}
                className="select select-bordered w-full"
              >
                <option value="todos">Todos los estados</option>
                <option value="activos">Activos</option>
                <option value="inactivos">Inactivos</option>
              </select>

              <select
                value={filtroDisponibilidad}
                onChange={(e) => setFiltroDisponibilidad(e.target.value)}
                className="select select-bordered w-full"
              >
                <option value="todos">Todas las disponibilidades</option>
                <option value="disponibles">Disponibles</option>
                <option value="no-disponibles">No disponibles</option>
              </select>

              <select
                value={ordenamiento}
                onChange={(e) => setOrdenamiento(e.target.value)}
                className="select select-bordered w-full"
              >
                <option value="nombre-asc">Nombre: A-Z</option>
                <option value="nombre-desc">Nombre: Z-A</option>
                <option value="precio-asc">Precio: menor a mayor</option>
                <option value="precio-desc">Precio: mayor a menor</option>
                <option value="orden-preparacion">Orden de preparación</option>
              </select>
            </div>

            <div className="mt-3 flex justify-end">
              <button
                onClick={limpiarFiltros}
                className="btn btn-sm btn-ghost"
              >
                Limpiar filtros
              </button>
            </div>
          </section>

          {/* LISTADO */}
          <section className="overflow-hidden rounded-xl border border-base-300 bg-base-100">
            <div className="flex items-center justify-between border-b border-base-300 p-4">
              <h2 className="font-semibold">Catálogo de productos</h2>

              <span className="badge badge-ghost">
                {productosFiltrados.length} resultados
              </span>
            </div>

            {productosFiltrados.length === 0 ? (
              <div className="p-10 text-center">
                <p className="font-medium">No se encontraron productos.</p>
                <p className="mt-1 text-sm text-base-content/60">
                  Probá modificar los filtros de búsqueda.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="table ">
                  <thead>
                    <tr>
                      <th>Producto</th>
                      <th>Categoría</th>
                      <th>Precio</th>
                      <th>Preparación</th>
                      <th>Estado</th>
                      <th>Disponibilidad</th>
                      <th>Acciones</th>
                    </tr>
                  </thead>

                  <tbody>
                    {productosFiltrados.map((producto) => {
                      const disponibleEfectivo =
                        producto.activo && producto.disponible;
                      return (
                        <tr key={producto.id}>
                          <td>
                            <div className="font-semibold">
                              {producto.nombre}
                            </div>
                            <div className="max-w-xs truncate text-xs text-base-content/60">
                              {producto.descripcion}
                            </div>
                          </td>

                          <td>{producto.categoria}</td>

                          <td className="font-medium">
                            $
                            {Number(producto.precio || 0).toLocaleString(
                              "es-AR",
                            )}
                          </td>

                          <td>
                            <div className="text-sm">{producto.estacion}</div>
                            <div className="text-xs text-base-content/60">
                              Orden: {producto.ordenPreparacion}
                            </div>
                          </td>

                          <td>
                            {producto.activo ? (
                              <span className="badge badge-success badge-outline">
                                Activo
                              </span>
                            ) : (
                              <span className="badge badge-error badge-outline">
                                Inactivo
                              </span>
                            )}
                          </td>

                          <td>
                            {disponibleEfectivo ? (
                              <span className="badge badge-primary badge-outline">
                                Disponible
                              </span>
                            ) : (
                              <span className="badge badge-warning badge-outline inline-flex whitespace-nowrap">
                                No disponible
                              </span>
                            )}
                          </td>

                          <td>
                            <div className="flex flex-wrap gap-2">
                              <button
                                onClick={() => abrirEditarProducto(producto)}
                                className="btn btn-xs btn-outline"
                              >
                                Editar
                              </button>

                              <button
                                onClick={() =>
                                  cambiarEstado(producto.id, "activo")
                                }
                                className={`btn btn-xs ${
                                  producto.activo
                                    ? "btn-ghost"
                                    : "btn-success btn-outline"
                                }`}
                              >
                                {producto.activo ? "Desactivar" : "Activar"}
                              </button>

                              <button
                                onClick={() =>
                                  cambiarEstado(producto.id, "disponible")
                                }
                                className="btn btn-xs btn-ghost"
                              >
                                {producto.disponible ? "Retirar" : "Habilitar"}
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </main>
      </div>

      {/* FORMULARIO */}
      {mostrarFormulario && (
        <ProductoForm
          producto={productoSeleccionado}
          onGuardar={guardarProducto}
          onCerrar={cerrarFormulario}
        />
      )}
    </div>
  );
};

export default ProductosPage;
