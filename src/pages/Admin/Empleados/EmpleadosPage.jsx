import { useState } from "react";

import { empleadosIniciales } from "../../../data/empleados";

import AdminSidebar from "../../../components/Admin/AdminSidebar";
import AdminHeader from "../../../components/Admin/AdminHeader";

import EmpleadoForm from "./EmpleadoForm";
import EmpleadoDetalle from "./EmpleadoDetalle";

const EmpleadosPage = () => {
  const [empleados, setEmpleados] = useState(empleadosIniciales);

  const [busqueda, setBusqueda] = useState("");
  const [filtroRol, setFiltroRol] = useState("Todos");
  const [filtroEstado, setFiltroEstado] = useState("Todos");

  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [empleadoEditar, setEmpleadoEditar] = useState(null);
  const [empleadoSeleccionado, setEmpleadoSeleccionado] = useState(null);

  // ==========================================
  // FILTRAR EMPLEADOS
  // ==========================================

  const empleadosFiltrados = empleados.filter((empleado) => {
    const texto = busqueda.toLowerCase().trim();

    const nombreCompleto =
      `${empleado.nombre} ${empleado.apellido}`.toLowerCase();

    const coincideBusqueda =
      nombreCompleto.includes(texto) ||
      empleado.usuario.toLowerCase().includes(texto);

    const coincideRol = filtroRol === "Todos" || empleado.rol === filtroRol;

    const coincideEstado =
      filtroEstado === "Todos" ||
      (filtroEstado === "Activos" && empleado.activo) ||
      (filtroEstado === "Suspendidos" && !empleado.activo);

    return coincideBusqueda && coincideRol && coincideEstado;
  });

  // ==========================================
  // ABRIR Y CERRAR FORMULARIO
  // ==========================================

  const abrirNuevoEmpleado = () => {
    setEmpleadoEditar(null);
    setMostrarFormulario(true);
  };

  const abrirEdicion = (empleado) => {
    setEmpleadoSeleccionado(null);
    setEmpleadoEditar(empleado);
    setMostrarFormulario(true);
  };

  const cerrarFormulario = () => {
    setMostrarFormulario(false);
    setEmpleadoEditar(null);
  };

  // ==========================================
  // GUARDAR EMPLEADO
  // ==========================================

  const guardarEmpleado = (datos) => {
    if (empleadoEditar) {
      setEmpleados((previos) =>
        previos.map((empleado) =>
          empleado.id === empleadoEditar.id
            ? {
                ...empleado,
                ...datos,
                pin: datos.pin ?? empleado.pin,
              }
            : empleado,
        ),
      );
    } else {
      const nuevoEmpleado = {
        ...datos,
        id: Math.max(0, ...empleados.map((e) => e.id)) + 1,
        pedidosAtendidos: 0,
      };

      setEmpleados((previos) => [...previos, nuevoEmpleado]);
    }

    cerrarFormulario();
  };

  // ==========================================
  // ACTIVAR / SUSPENDER CUENTA
  // ==========================================

  const cambiarEstado = (empleado) => {
    const nuevoEstado = !empleado.activo;

    const confirmar = window.confirm(
      nuevoEstado
        ? `¿Querés activar la cuenta de ${empleado.nombre}?`
        : `¿Querés suspender la cuenta de ${empleado.nombre}?`,
    );

    if (!confirmar) return;

    setEmpleados((previos) =>
      previos.map((item) =>
        item.id === empleado.id ? { ...item, activo: nuevoEstado } : item,
      ),
    );

    if (empleadoSeleccionado?.id === empleado.id) {
      setEmpleadoSeleccionado((previo) => ({
        ...previo,
        activo: nuevoEstado,
      }));
    }
  };

  // ==========================================
  // RESUMEN DE EMPLEADOS
  // ==========================================

  const totalEmpleados = empleados.length;

  const totalActivos = empleados.filter((empleado) => empleado.activo).length;

  const totalSuspendidos = totalEmpleados - totalActivos;

  // ==========================================
  // VISTA
  // ==========================================

  return (
    <div className="min-h-screen bg-base-200">
      {/* ENCABEZADO */}

      <AdminHeader />

      <div className="flex flex-col md:flex-row min-h-[calc(100vh-73px)]">
        {/* MENÚ LATERAL */}

        <AdminSidebar />

        {/* CONTENIDO PRINCIPAL */}

        <main className="flex-1 min-w-0 p-5 md:p-8">
          {/* TÍTULO Y BOTÓN */}

          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
            <div>
              <h2 className="text-2xl font-bold">Empleados y accesos</h2>

              <p className="text-base-content/60 mt-1">
                Administrá las cuentas y los permisos del personal.
              </p>
            </div>

            <button
              className="btn btn-primary"
              onClick={abrirNuevoEmpleado}
            >
              <span>＋</span>
              Nuevo empleado
            </button>
          </div>

          {/* TARJETAS DE RESUMEN */}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
            <div className="card bg-base-100 border border-base-300 shadow-sm">
              <div className="card-body p-5">
                <p className="text-sm text-base-content/60">
                  Total de empleados
                </p>

                <p className="text-3xl font-bold">{totalEmpleados}</p>
              </div>
            </div>

            <div className="card bg-base-100 border border-base-300 shadow-sm">
              <div className="card-body p-5">
                <p className="text-sm text-base-content/60">Cuentas activas</p>

                <p className="text-3xl font-bold text-success">
                  {totalActivos}
                </p>
              </div>
            </div>

            <div className="card bg-base-100 border border-base-300 shadow-sm">
              <div className="card-body p-5">
                <p className="text-sm text-base-content/60">
                  Cuentas suspendidas
                </p>

                <p className="text-3xl font-bold text-error">
                  {totalSuspendidos}
                </p>
              </div>
            </div>
          </div>

          {/* LISTADO DE EMPLEADOS */}

          <section className="card bg-base-100 border border-base-300 shadow-sm">
            <div className="card-body gap-4">
              <div>
                <h3 className="font-bold text-lg">Personal registrado</h3>

                <p className="text-sm text-base-content/60">
                  Consultá y administrá las cuentas del personal.
                </p>
              </div>

              {/* BUSCADOR Y FILTROS */}

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <input
                  type="text"
                  placeholder="Buscar por nombre o usuario..."
                  className="input input-bordered w-full"
                  value={busqueda}
                  onChange={(e) => setBusqueda(e.target.value)}
                />

                <select
                  className="select select-bordered w-full"
                  value={filtroRol}
                  onChange={(e) => setFiltroRol(e.target.value)}
                >
                  <option value="Todos">Todos los roles</option>
                  <option value="Mozo">Mozo</option>
                  <option value="Barra / KDS">Barra / KDS</option>
                  <option value="Administrador">Administrador</option>
                </select>

                <select
                  className="select select-bordered w-full"
                  value={filtroEstado}
                  onChange={(e) => setFiltroEstado(e.target.value)}
                >
                  <option value="Todos">Todos los estados</option>
                  <option value="Activos">Activos</option>
                  <option value="Suspendidos">Suspendidos</option>
                </select>
              </div>

              {/* TABLA */}

              <div className="overflow-x-auto">
                <table className="table table-zebra">
                  <thead>
                    <tr>
                      <th>Empleado</th>
                      <th>Usuario</th>
                      <th>Rol</th>
                      <th>Estado</th>
                      <th className="text-center">Acciones</th>
                    </tr>
                  </thead>

                  <tbody>
                    {empleadosFiltrados.map((empleado) => (
                      <tr key={empleado.id}>
                        {/* EMPLEADO */}

                        <td>
                          <div className="flex items-center gap-3">
                            <div className="avatar placeholder">
                              <div className="bg-neutral text-neutral-content rounded-full w-10">
                                <span>
                                  {empleado.nombre.charAt(0).toUpperCase()}
                                </span>
                              </div>
                            </div>

                            <div>
                              <p className="font-semibold">
                                {empleado.nombre} {empleado.apellido}
                              </p>

                              <p className="text-xs text-base-content/50">
                                ID: {empleado.id}
                              </p>
                            </div>
                          </div>
                        </td>

                        {/* USUARIO */}

                        <td>{empleado.usuario}</td>

                        {/* ROL */}

                        <td>
                          <span className="badge badge-outline">
                            {empleado.rol}
                          </span>
                        </td>

                        {/* ESTADO */}

                        <td>
                          <span
                            className={`badge ${
                              empleado.activo ? "badge-success" : "badge-error"
                            }`}
                          >
                            {empleado.activo ? "Activo" : "Suspendido"}
                          </span>
                        </td>

                        {/* ACCIONES */}

                        <td>
                          <div className="flex justify-center gap-1">
                            <button
                              className="btn btn-ghost btn-sm"
                              title="Ver detalles"
                              onClick={() => setEmpleadoSeleccionado(empleado)}
                            >
                              👁
                            </button>

                            <button
                              className="btn btn-ghost btn-sm"
                              title="Editar empleado"
                              onClick={() => abrirEdicion(empleado)}
                            >
                              ✏️
                            </button>

                            <button
                              className={`btn btn-ghost btn-sm ${
                                empleado.activo ? "text-error" : "text-success"
                              }`}
                              title={
                                empleado.activo
                                  ? "Suspender cuenta"
                                  : "Activar cuenta"
                              }
                              onClick={() => cambiarEstado(empleado)}
                            >
                              {empleado.activo ? "⛔" : "✓"}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}

                    {/* SIN RESULTADOS */}

                    {empleadosFiltrados.length === 0 && (
                      <tr>
                        <td
                          colSpan="5"
                          className="text-center py-10"
                        >
                          <p className="font-semibold">
                            No se encontraron empleados.
                          </p>

                          <p className="text-sm text-base-content/60">
                            Probá modificando los filtros de búsqueda.
                          </p>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* CANTIDAD DE RESULTADOS */}

              <div className="text-sm text-base-content/50">
                Mostrando {empleadosFiltrados.length} de {totalEmpleados}{" "}
                empleados.
              </div>
            </div>
          </section>
        </main>
      </div>

      {/* FORMULARIO DE CREACIÓN Y EDICIÓN */}

      {mostrarFormulario && (
        <EmpleadoForm
          empleado={empleadoEditar}
          empleados={empleados}
          onGuardar={guardarEmpleado}
          onCancelar={cerrarFormulario}
        />
      )}

      {/* DETALLE DEL EMPLEADO */}

      {empleadoSeleccionado && (
        <EmpleadoDetalle
          empleado={empleadoSeleccionado}
          onCerrar={() => setEmpleadoSeleccionado(null)}
          onEditar={() => abrirEdicion(empleadoSeleccionado)}
        />
      )}
    </div>
  );
};

export default EmpleadosPage;
