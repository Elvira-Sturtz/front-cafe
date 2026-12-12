import { useEffect, useState } from "react";
import { comandasKDS as comandasIniciales } from "../../data/comandasKDS";

const obtenerNombreEstado = (estado) => {
  const nombres = {
    pendiente: "Pendiente",
    en_preparacion: "En preparación",
    listo: "Listo",
  };

  return nombres[estado] || estado;
};

const obtenerColorEstado = (estado) => {
  const colores = {
    pendiente: "badge-warning",
    en_preparacion: "badge-info",
    listo: "badge-success",
  };

  return colores[estado] || "badge-ghost";
};

// Formatear la fecha y hora para Argentina.
const formatearFechaHora = (fecha) => {
  if (!fecha) return "No registrada";

  return new Intl.DateTimeFormat("es-AR", {
    dateStyle: "short",
    timeStyle: "short",
  }).format(new Date(fecha));
};

// Obtener la fecha local en formato YYYY-MM-DD.
const obtenerFechaLocal = (fecha) => {
  const fechaObjeto = new Date(fecha);

  if (Number.isNaN(fechaObjeto.getTime())) return "";

  const anio = fechaObjeto.getFullYear();
  const mes = String(fechaObjeto.getMonth() + 1).padStart(2, "0");
  const dia = String(fechaObjeto.getDate()).padStart(2, "0");

  return `${anio}-${mes}-${dia}`;
};

const copiarComandas = (comandas) =>
  comandas.map((comanda) => ({
    ...comanda,
    items: comanda.items.map((item) => ({ ...item })),
  }));

const KDSPage = () => {
  const [comandas, setComandas] = useState(() =>
    copiarComandas(comandasIniciales),
  );

  const [filtro, setFiltro] = useState("todas");
  const [vista, setVista] = useState("activas");
  const [ultimaAccion, setUltimaAccion] = useState(null);

  // Estados para las búsquedas del historial.
  const [busquedaPedido, setBusquedaPedido] = useState("");
  const [busquedaMesa, setBusquedaMesa] = useState("");
  const [fechaHistorial, setFechaHistorial] = useState("");

  // Ocultar el aviso de deshacer después de 6 segundos.
  useEffect(() => {
    if (!ultimaAccion) return;

    const temporizador = setTimeout(() => {
      setUltimaAccion(null);
    }, 6000);

    return () => clearTimeout(temporizador);
  }, [ultimaAccion]);

  // Guardar el estado anterior y aplicar una acción.
  const aplicarAccion = (nuevasComandas, descripcion) => {
    setUltimaAccion({
      estadoAnterior: copiarComandas(comandas),
      descripcion,
    });

    setComandas(nuevasComandas);
  };

  // Cambiar el estado de un producto individual.
  const cambiarEstadoProducto = (comandaId, itemId, nuevoEstado) => {
    const nuevasComandas = copiarComandas(comandas);

    const comanda = nuevasComandas.find((comanda) => comanda.id === comandaId);

    if (!comanda) return;

    const item = comanda.items.find((item) => item.id === itemId);

    if (!item || item.estado === nuevoEstado) return;

    item.estado = nuevoEstado;

    // Comprobar si la comanda terminó.
    const comandaOriginal = comandas.find(
      (comanda) => comanda.id === comandaId,
    );

    const estabaCompleta = comandaOriginal.items.every(
      (item) => item.estado === "listo",
    );

    const ahoraEstaCompleta = comanda.items.every(
      (item) => item.estado === "listo",
    );

    // Registrar fecha y hora al terminar todos los productos.
    if (!estabaCompleta && ahoraEstaCompleta) {
      comanda.fechaFinalizacion = new Date().toISOString();
    }

    aplicarAccion(
      nuevasComandas,
      `${item.nombre}: ${obtenerNombreEstado(nuevoEstado)}`,
    );
  };

  // Cambiar el estado de todos los productos de una comanda
  // o solamente de los productos de la estación seleccionada.
  const cambiarEstadoTodos = (comandaId, nuevoEstado) => {
    const nuevasComandas = copiarComandas(comandas);

    const comanda = nuevasComandas.find((comanda) => comanda.id === comandaId);

    if (!comanda) return;

    const comandaOriginal = comandas.find(
      (comanda) => comanda.id === comandaId,
    );

    const estabaCompleta = comandaOriginal.items.every(
      (item) => item.estado === "listo",
    );

    const itemsAfectados = comanda.items.filter((item) => {
      const perteneceAlFiltro = filtro === "todas" || item.estacion === filtro;

      if (!perteneceAlFiltro) return false;

      if (nuevoEstado === "en_preparacion") {
        return item.estado === "pendiente";
      }

      if (nuevoEstado === "listo") {
        return item.estado !== "listo";
      }

      return false;
    });

    if (itemsAfectados.length === 0) return;

    itemsAfectados.forEach((item) => {
      item.estado = nuevoEstado;
    });

    // Registrar la finalización de todas las estaciones.
    const ahoraEstaCompleta = comanda.items.every(
      (item) => item.estado === "listo",
    );

    if (!estabaCompleta && ahoraEstaCompleta) {
      comanda.fechaFinalizacion = new Date().toISOString();
    }

    aplicarAccion(
      nuevasComandas,
      nuevoEstado === "en_preparacion"
        ? `Se inició la preparación de ${itemsAfectados.length} producto(s)`
        : `Se marcaron ${itemsAfectados.length} producto(s) como listos`,
    );
  };

  // Deshacer la última acción realizada.
  const deshacerAccion = () => {
    if (!ultimaAccion) return;

    setComandas(copiarComandas(ultimaAccion.estadoAnterior));
    setUltimaAccion(null);
  };

  // Separar las comandas activas de las terminadas.
  const comandasSegunVista = comandas.filter((comanda) => {
    if (vista === "activas") {
      return comanda.items.some((item) => item.estado !== "listo");
    }

    return comanda.items.every((item) => item.estado === "listo");
  });

  // Aplicar las búsquedas y filtros del historial.
  const comandasBuscadas = comandasSegunVista.filter((comanda) => {
    if (vista !== "historial") return true;

    const coincidePedido = String(comanda.id)
      .toLowerCase()
      .includes(busquedaPedido.trim().toLowerCase());

    const coincideMesa = String(comanda.mesa)
      .toLowerCase()
      .includes(busquedaMesa.trim().toLowerCase());

    const coincideFecha =
      !fechaHistorial ||
      obtenerFechaLocal(comanda.fechaFinalizacion) === fechaHistorial;

    return coincidePedido && coincideMesa && coincideFecha;
  });

  // Ordenar el historial desde la comanda más reciente.
  const comandasOrdenadas = [...comandasBuscadas].sort((a, b) => {
    if (vista === "historial") {
      const fechaA = a.fechaFinalizacion
        ? new Date(a.fechaFinalizacion).getTime()
        : 0;

      const fechaB = b.fechaFinalizacion
        ? new Date(b.fechaFinalizacion).getTime()
        : 0;

      return fechaB - fechaA;
    }

    return 0;
  });

  // Aplicar el filtro de estación.
  const comandasFiltradas = comandasOrdenadas
    .map((comanda) => {
      const itemsFiltrados =
        filtro === "todas"
          ? comanda.items
          : comanda.items.filter((item) => item.estacion === filtro);

      return {
        ...comanda,
        items: itemsFiltrados,
        comandaCompleta: comanda.items.every((item) => item.estado === "listo"),
      };
    })
    .filter((comanda) => comanda.items.length > 0);

  // Limpiar las búsquedas del historial.
  const limpiarFiltrosHistorial = () => {
    setBusquedaPedido("");
    setBusquedaMesa("");
    setFechaHistorial("");
  };

  const hayFiltrosHistorial =
    busquedaPedido !== "" || busquedaMesa !== "" || fechaHistorial !== "";

  return (
    <main className="min-h-screen bg-base-200 p-4 sm:p-6">
      {/* Encabezado */}
      <header className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold sm:text-3xl">
            KDS - Monitor de comandas
          </h1>

          <p className="text-sm text-base-content/70">Preparación de pedidos</p>
        </div>

        <div className="flex items-center gap-2 rounded-lg bg-base-100 px-3 py-2 shadow-sm">
          <span className="h-3 w-3 rounded-full bg-success"></span>

          <span className="text-sm font-medium">Modo de prueba</span>
        </div>
      </header>

      {/* Resumen, vistas y filtros */}
      <section className="mb-5 flex flex-wrap items-center justify-between gap-3">
        {/* Selector de vistas */}
        <div className="flex flex-wrap gap-2">
          <button
            className={`btn btn-sm ${
              vista === "activas" ? "btn-primary" : "btn-outline"
            }`}
            onClick={() => setVista("activas")}
          >
            Activas
          </button>

          <button
            className={`btn btn-sm ${
              vista === "historial" ? "btn-primary" : "btn-outline"
            }`}
            onClick={() => setVista("historial")}
          >
            Historial
          </button>
        </div>

        {/* Cantidad de comandas visibles */}
        <div className="rounded-lg bg-base-100 px-4 py-3 shadow-sm">
          <p className="text-sm text-base-content/70">
            {vista === "activas" ? "Comandas activas" : "Comandas terminadas"}
          </p>

          <p className="text-2xl font-bold">{comandasFiltradas.length}</p>
        </div>

        {/* Filtros por estación */}
        <div className="flex flex-wrap gap-2">
          <button
            className={`btn btn-sm ${
              filtro === "todas" ? "btn-primary" : "btn-outline"
            }`}
            onClick={() => setFiltro("todas")}
          >
            Todas
          </button>

          <button
            className={`btn btn-sm ${
              filtro === "cafeteria" ? "btn-primary" : "btn-outline"
            }`}
            onClick={() => setFiltro("cafeteria")}
          >
            Cafetería
          </button>

          <button
            className={`btn btn-sm ${
              filtro === "pasteleria" ? "btn-primary" : "btn-outline"
            }`}
            onClick={() => setFiltro("pasteleria")}
          >
            Pastelería
          </button>
        </div>
      </section>

      {/* Herramientas de búsqueda del historial */}
      {vista === "historial" && (
        <section className="mb-5 rounded-xl border border-base-300 bg-base-100 p-4 shadow-sm">
          <div className="mb-4">
            <h2 className="text-lg font-bold">Buscar comandas terminadas</h2>

            <p className="text-sm text-base-content/70">
              Podés buscar por pedido, mesa o fecha de finalización.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {/* Buscar por número de pedido */}
            <label className="form-control">
              <span className="label-text mb-1 font-medium">
                Número de pedido
              </span>

              <input
                type="text"
                placeholder="Ej.: 001"
                className="input input-bordered w-full"
                value={busquedaPedido}
                onChange={(e) => setBusquedaPedido(e.target.value)}
              />
            </label>

            {/* Buscar por número de mesa */}
            <label className="form-control">
              <span className="label-text mb-1 font-medium">
                Número de mesa
              </span>

              <input
                type="text"
                placeholder="Ej.: 3"
                className="input input-bordered w-full"
                value={busquedaMesa}
                onChange={(e) => setBusquedaMesa(e.target.value)}
              />
            </label>

            {/* Filtrar por fecha */}
            <label className="form-control">
              <span className="label-text mb-1 font-medium">
                Fecha de finalización
              </span>

              <input
                type="date"
                className="input input-bordered w-full"
                value={fechaHistorial}
                onChange={(e) => setFechaHistorial(e.target.value)}
              />
            </label>
          </div>

          {/* Limpiar búsquedas */}
          {hayFiltrosHistorial && (
            <div className="mt-4 flex justify-end">
              <button
                className="btn btn-sm btn-outline"
                onClick={limpiarFiltrosHistorial}
              >
                Limpiar filtros
              </button>
            </div>
          )}
        </section>
      )}

      {/* Tarjetas de comandas */}
      <section className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {comandasFiltradas.map((comanda) => {
          const itemsOrdenados = [...comanda.items].sort(
            (a, b) => a.ordenPreparacion - b.ordenPreparacion,
          );

          const todosListos = comanda.items.every(
            (item) => item.estado === "listo",
          );

          const hayPendientes = comanda.items.some(
            (item) => item.estado === "pendiente",
          );

          const hayProductosSinTerminar = comanda.items.some(
            (item) => item.estado !== "listo",
          );

          const comandaCompleta = comanda.comandaCompleta;

          const estadoComanda = todosListos
            ? "listo"
            : comanda.items.some((item) => item.estado === "en_preparacion")
              ? "en_preparacion"
              : "pendiente";

          return (
            <article
              key={comanda.id}
              className="card border border-base-300 bg-base-100 shadow-md"
            >
              {/* Cabecera de la comanda */}
              <div className="border-b border-base-300 p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h2 className="text-xl font-bold">Mesa {comanda.mesa}</h2>

                    <p className="text-sm text-base-content/70">
                      Pedido #{comanda.id}
                    </p>
                  </div>

                  <span
                    className={`badge ${obtenerColorEstado(estadoComanda)}`}
                  >
                    {comandaCompleta
                      ? "Pedido listo"
                      : filtro !== "todas" && todosListos
                        ? "Sector listo"
                        : obtenerNombreEstado(estadoComanda)}
                  </span>
                </div>

                <div className="mt-3 flex justify-between text-sm text-base-content/70">
                  <span>Mozo: {comanda.mozo}</span>
                  <span>{comanda.hora}</span>
                </div>

                {/* Fecha y hora de finalización */}
                {comandaCompleta && comanda.fechaFinalizacion && (
                  <div className="mt-3 rounded-md bg-success/10 px-3 py-2">
                    <p className="text-sm font-medium text-success">
                      ✓ Finalizada
                    </p>

                    <p className="text-sm text-base-content/80">
                      {formatearFechaHora(comanda.fechaFinalizacion)}
                    </p>
                  </div>
                )}
              </div>

              {/* Productos de la comanda */}
              <div className="card-body gap-3 p-4">
                <h3 className="font-semibold">Productos a preparar</h3>

                {itemsOrdenados.map((item) => (
                  <div
                    key={item.id}
                    className={`rounded-lg border p-3 transition-colors ${
                      item.estado === "listo"
                        ? "border-success/40 bg-success/10"
                        : "border-base-300 bg-base-100"
                    }`}
                  >
                    {/* Cantidad, nombre y estado */}
                    <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-2">
                      <span className="shrink-0 text-xl font-bold tabular-nums">
                        {item.cantidad}
                      </span>

                      <div className="min-w-0">
                        <p className="break-words text-base font-semibold">
                          {item.nombre}
                        </p>

                        {item.tipo && (
                          <span className="badge badge-outline mt-1">
                            {item.tipo}
                          </span>
                        )}
                      </div>

                      <span
                        className={`badge shrink-0 whitespace-nowrap ${obtenerColorEstado(item.estado)}`}
                      >
                        {obtenerNombreEstado(item.estado)}
                      </span>
                    </div>

                    {/* Variaciones del producto */}
                    {item.variaciones?.length > 0 && (
                      <div className="mt-2 rounded-md bg-base-200 p-2">
                        {item.variaciones.map((variacion, index) => (
                          <p
                            key={index}
                            className="text-sm text-base-content/80"
                          >
                            └ {variacion}
                          </p>
                        ))}
                      </div>
                    )}

                    {/* Referencia a la promoción */}
                    {item.promoOrigen && (
                      <p className="mt-2 text-xs text-primary">
                        Incluido en: {item.promoOrigen}
                      </p>
                    )}

                    {/* Estación correspondiente */}
                    <div className="mt-2">
                      <span className="badge badge-ghost">
                        {item.estacion === "cafeteria"
                          ? "Cafetería"
                          : "Pastelería"}
                      </span>
                    </div>

                    {/* Botones individuales */}
                    <div className="mt-3 flex flex-wrap gap-2">
                      {item.estado === "pendiente" && (
                        <button
                          className="btn btn-sm btn-info"
                          onClick={() =>
                            cambiarEstadoProducto(
                              comanda.id,
                              item.id,
                              "en_preparacion",
                            )
                          }
                        >
                          ▶ Iniciar preparación
                        </button>
                      )}

                      {item.estado === "en_preparacion" && (
                        <button
                          className="btn btn-sm btn-success"
                          onClick={() =>
                            cambiarEstadoProducto(comanda.id, item.id, "listo")
                          }
                        >
                          ✓ Marcar listo
                        </button>
                      )}

                      {item.estado === "listo" && (
                        <span className="text-sm font-medium text-success">
                          ✓ Producto terminado
                        </span>
                      )}
                    </div>
                  </div>
                ))}

                {/* Acciones generales */}
                <div className="mt-2 flex flex-col gap-2 border-t border-base-300 pt-3">
                  {hayPendientes && (
                    <button
                      className="btn btn-outline btn-info w-full"
                      onClick={() =>
                        cambiarEstadoTodos(comanda.id, "en_preparacion")
                      }
                    >
                      ▶ Iniciar todo
                    </button>
                  )}

                  {hayProductosSinTerminar && (
                    <button
                      className="btn btn-success w-full"
                      onClick={() => cambiarEstadoTodos(comanda.id, "listo")}
                    >
                      ✓ Todo listo
                    </button>
                  )}

                  {todosListos && (
                    <div className="rounded-lg bg-success/15 p-3 text-center font-semibold text-success">
                      {comandaCompleta
                        ? "✓ Comanda completa - Lista para entregar"
                        : "✓ Sector completado"}
                    </div>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </section>

      {/* Mensaje cuando no hay comandas */}
      {comandasFiltradas.length === 0 && (
        <div className="alert alert-info">
          <span>
            {vista === "activas"
              ? "No hay comandas activas para preparar."
              : "No se encontraron comandas con esos criterios de búsqueda."}
          </span>
        </div>
      )}

      {/* Aviso temporal para deshacer */}
      {ultimaAccion && (
        <div className="toast toast-end toast-bottom z-50">
          <div className="alert shadow-lg">
            <div className="flex flex-col gap-1">
              <span className="font-semibold">Acción realizada</span>

              <span className="text-sm">{ultimaAccion.descripcion}</span>
            </div>

            <button
              className="btn btn-sm btn-outline"
              onClick={deshacerAccion}
            >
              Deshacer
            </button>
          </div>
        </div>
      )}
    </main>
  );
};

export default KDSPage;
