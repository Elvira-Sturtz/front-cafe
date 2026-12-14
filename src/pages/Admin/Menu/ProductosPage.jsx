import { useMemo, useState } from "react";

import { productos as productosIniciales } from "../../../data/productos";
import { categorias } from "../../../data/categorias";

import AdminSidebar from "../../../components/Admin/AdminSidebar";
import AdminHeader from "../../../components/Admin/AdminHeader";
import ProductoForm from "./ProductoForm";

// ==========================================
// COMPONENTE PRINCIPAL
// ==========================================

const ProductosPage = () => {
  const [productos, setProductos] = useState(productosIniciales);

  const [busqueda, setBusqueda] = useState("");
  const [filtroCategoria, setFiltroCategoria] = useState("todas");
  const [filtroEstado, setFiltroEstado] = useState("todos");
  const [filtroDisponibilidad, setFiltroDisponibilidad] = useState("todos");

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
    return productos.filter((producto) => {
      const coincideBusqueda = producto.nombre
        .toLowerCase()
        .includes(busqueda.toLowerCase());

      const coincideCategoria =
        filtroCategoria === "todas" || producto.categoria === filtroCategoria;

      const coincideEstado =
        filtroEstado === "todos" ||
        (filtroEstado === "activos" && producto.activo) ||
        (filtroEstado === "inactivos" && !producto.activo);

      const coincideDisponibilidad =
        filtroDisponibilidad === "todos" ||
        (filtroDisponibilidad === "disponibles" && producto.disponible) ||
        (filtroDisponibilidad === "no-disponibles" && !producto.disponible);

      return (
        coincideBusqueda &&
        coincideCategoria &&
        coincideEstado &&
        coincideDisponibilidad
      );
    });
  }, [
    productos,
    busqueda,
    filtroCategoria,
    filtroEstado,
    filtroDisponibilidad,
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
      // Actualizar producto existente.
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
      // Crear producto nuevo.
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
    setFiltroEstado("todos");
    setFiltroDisponibilidad("todos");
  };

  // ==========================================
  // VISTA
  // ==========================================

  return (
    <div className="min-h-screen bg-base-200 md:flex">
      {/* SIDEBAR */}
      <AdminSidebar />

      {/* CONTENIDO */}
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

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {/* BÚSQUEDA */}
              <input
                type="text"
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                placeholder="Buscar producto..."
                className="input input-bordered w-full"
              />

              {/* CATEGORÍA */}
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

              {/* ESTADO */}
              <select
                value={filtroEstado}
                onChange={(e) => setFiltroEstado(e.target.value)}
                className="select select-bordered w-full"
              >
                <option value="todos">Todos los estados</option>
                <option value="activos">Activos</option>
                <option value="inactivos">Inactivos</option>
              </select>

              {/* DISPONIBILIDAD */}
              <select
                value={filtroDisponibilidad}
                onChange={(e) => setFiltroDisponibilidad(e.target.value)}
                className="select select-bordered w-full"
              >
                <option value="todos">Todas las disponibilidades</option>
                <option value="disponibles">Disponibles</option>
                <option value="no-disponibles">No disponibles</option>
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
                <table className="table">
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
                    {productosFiltrados.map((producto) => (
                      <tr key={producto.id}>
                        {/* PRODUCTO */}
                        <td>
                          <div className="font-semibold">{producto.nombre}</div>

                          <div className="max-w-xs truncate text-xs text-base-content/60">
                            {producto.descripcion}
                          </div>
                        </td>

                        {/* CATEGORÍA */}
                        <td>{producto.categoria}</td>

                        {/* PRECIO */}
                        <td className="font-medium">
                          ${producto.precio.toLocaleString("es-AR")}
                        </td>

                        {/* PREPARACIÓN */}
                        <td>
                          <div className="text-sm">{producto.estacion}</div>

                          <div className="text-xs text-base-content/60">
                            Orden: {producto.ordenPreparacion}
                          </div>
                        </td>

                        {/* ESTADO */}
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

                        {/* DISPONIBILIDAD */}
                        <td>
                          {producto.disponible ? (
                            <span className="badge badge-primary badge-outline">
                              Disponible
                            </span>
                          ) : (
                            <span className="badge badge-warning badge-outline">
                              No disponible
                            </span>
                          )}
                        </td>

                        {/* ACCIONES */}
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
                    ))}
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
