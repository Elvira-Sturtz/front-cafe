import { useNavigate } from "react-router-dom";
import { useCafe } from "../../context/CafeContext.jsx";

const formatearPrecio = (precio) =>
  new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 0,
  }).format(precio || 0);

const formatearFechaHora = (fecha) => {
  if (!fecha) return "No registrada";

  return new Intl.DateTimeFormat("es-AR", {
    dateStyle: "short",
    timeStyle: "short",
  }).format(new Date(fecha));
};

const WaiterDashboardPage = () => {
  const navigate = useNavigate();

  const {
    pedidos,
    comandas,
    cuentas,
    marcarComandaEntregada,
    marcarCuentaEntregada,
  } = useCafe();

  // Reúne todas las comandas que pertenecen a cada pedido.
  const pedidosConComandas = pedidos.map((pedido) => {
    const idsComandas = pedido.comandaIds || [pedido.comandaId];

    const comandasPedido = comandas.filter((comanda) =>
      idsComandas.includes(comanda.id),
    );

    return {
      pedido,
      comandasPedido,
    };
  });

  // Un pedido está listo cuando todas sus comandas existen,
  // tienen productos y todos esos productos están listos.
  const pedidosListos = pedidosConComandas.filter(
    ({ comandasPedido, pedido }) => {
      const idsComandas = pedido.comandaIds || [pedido.comandaId];

      return (
        comandasPedido.length === idsComandas.length &&
        comandasPedido.length > 0 &&
        comandasPedido.every(
          (comanda) =>
            comanda.items.length > 0 &&
            comanda.items.every((item) => item.estado === "listo") &&
            comanda.estadoEntrega !== "entregado",
        )
      );
    },
  );

  // Un pedido figura como entregado cuando todas sus comandas
  // fueron entregadas.
  const pedidosEntregados = pedidosConComandas.filter(
    ({ comandasPedido, pedido }) => {
      const idsComandas = pedido.comandaIds || [pedido.comandaId];

      return (
        comandasPedido.length === idsComandas.length &&
        comandasPedido.length > 0 &&
        comandasPedido.every((comanda) => comanda.estadoEntrega === "entregado")
      );
    },
  );

  const cuentasSolicitadas = cuentas.filter(
    (cuenta) => cuenta.estado === "solicitada",
  );

  const cuentasEntregadas = cuentas.filter(
    (cuenta) => cuenta.estado === "entregada",
  );

  // Registra la entrega de todas las comandas de un pedido.
  const entregarPedido = (pedido) => {
    const idsComandas = pedido.comandaIds || [pedido.comandaId];

    marcarComandaEntregada(idsComandas);
  };

  return (
    <main className="min-h-screen bg-base-200 p-4 sm:p-6">
      {/* Encabezado */}
      <header className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold sm:text-3xl">Panel del mozo</h1>

          <p className="text-sm text-base-content/70">
            Gestión de pedidos listos y solicitudes de cuenta.
          </p>
        </div>

        <button
          className="btn btn-primary"
          onClick={() => navigate("/mozo/pedido")}
        >
          Getionar Pedidos
        </button>
      </header>

      {/* Resumen */}
      <section className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl bg-base-100 p-4 shadow-sm">
          <p className="text-sm text-base-content/70">Pedidos listos</p>
          <p className="text-3xl font-bold">{pedidosListos.length}</p>
        </div>

        <div className="rounded-xl bg-base-100 p-4 shadow-sm">
          <p className="text-sm text-base-content/70">Cuentas solicitadas</p>
          <p className="text-3xl font-bold">{cuentasSolicitadas.length}</p>
        </div>

        <div className="rounded-xl bg-base-100 p-4 shadow-sm">
          <p className="text-sm text-base-content/70">Pedidos entregados</p>
          <p className="text-3xl font-bold">{pedidosEntregados.length}</p>
        </div>

        <div className="rounded-xl bg-base-100 p-4 shadow-sm">
          <p className="text-sm text-base-content/70">Cuentas entregadas</p>
          <p className="text-3xl font-bold">{cuentasEntregadas.length}</p>
        </div>
      </section>

      {/* Pedidos listos para entregar */}
      <section className="mb-8">
        <div className="mb-4">
          <h2 className="text-xl font-bold">Pedidos listos para entregar</h2>

          <p className="text-sm text-base-content/70">
            Se muestran cuando todos los productos terminaron su preparación en
            todas las estaciones.
          </p>
        </div>

        {pedidosListos.length === 0 ? (
          <div className="alert alert-info">
            <span>No hay pedidos listos para entregar.</span>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {pedidosListos.map(({ pedido, comandasPedido }) => {
              const productos = comandasPedido.flatMap((comanda) =>
                comanda.items.map((item) => ({
                  ...item,
                  clave: `${comanda.id}-${item.id}`,
                })),
              );

              return (
                <article
                  key={pedido.id}
                  className="card border border-success/40 bg-base-100 shadow-md"
                >
                  <div className="border-b border-base-300 p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="text-xl font-bold">
                          Mesa {pedido.mesa}
                        </h3>

                        <p className="text-sm text-base-content/70">
                          Pedido #{pedido.numero}
                        </p>
                      </div>

                      <span className="badge badge-success">Listo</span>
                    </div>
                  </div>

                  <div className="card-body gap-3 p-4">
                    <h4 className="font-semibold">Productos del pedido</h4>

                    <ul className="space-y-2">
                      {productos.map((item) => (
                        <li
                          key={item.clave}
                          className="rounded-lg bg-base-200 p-3"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <p className="font-medium">
                                {item.cantidad} x {item.nombre}
                              </p>

                              {item.tipo && (
                                <p className="text-sm text-base-content/70">
                                  {item.tipo}
                                </p>
                              )}
                            </div>

                            <span className="badge badge-success badge-sm">
                              Listo
                            </span>
                          </div>

                          {item.variaciones?.length > 0 && (
                            <div className="mt-2 text-sm text-base-content/70">
                              {item.variaciones.map((variacion, index) => (
                                <p key={index}>└ {variacion}</p>
                              ))}
                            </div>
                          )}

                          {item.promoOrigen && (
                            <p className="mt-1 text-xs text-primary">
                              Incluido en: {item.promoOrigen}
                            </p>
                          )}
                        </li>
                      ))}
                    </ul>

                    <button
                      className="btn btn-success mt-2 w-full"
                      onClick={() => entregarPedido(pedido)}
                    >
                      ✓ Registrar entrega del pedido completo
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Cuentas solicitadas */}
      <section className="mb-8">
        <div className="mb-4">
          <h2 className="text-xl font-bold">Cuentas solicitadas</h2>

          <p className="text-sm text-base-content/70">
            Cuentas que los comensales solicitaron desde sus mesas.
          </p>
        </div>

        {cuentasSolicitadas.length === 0 ? (
          <div className="alert alert-info">
            <span>No hay cuentas pendientes de entregar.</span>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {cuentasSolicitadas.map((cuenta) => (
              <article
                key={cuenta.id}
                className="card border border-warning/40 bg-base-100 shadow-md"
              >
                <div className="card-body gap-3 p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-xl font-bold">Mesa {cuenta.mesa}</h3>

                      <p className="text-sm text-base-content/70">
                        Cuenta #{cuenta.numero}
                      </p>

                      <p className="text-sm text-base-content/70">
                        Pedido #{cuenta.numeroPedido}
                      </p>
                    </div>

                    <span className="badge badge-warning">Solicitada</span>
                  </div>

                  <div className="rounded-lg bg-base-200 p-4">
                    <p className="text-sm text-base-content/70">
                      Importe total
                    </p>

                    <p className="text-2xl font-bold tabular-nums">
                      {formatearPrecio(cuenta.total)}
                    </p>
                  </div>

                  <p className="text-xs text-base-content/60">
                    Solicitada: {formatearFechaHora(cuenta.fechaSolicitud)}
                  </p>

                  <button
                    className="btn btn-warning w-full"
                    onClick={() => marcarCuentaEntregada(cuenta.id)}
                  >
                    ✓ Registrar entrega de la cuenta
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Historial de pedidos entregados */}
      <section className="mb-8">
        <h2 className="mb-4 text-xl font-bold">Pedidos entregados</h2>

        {pedidosEntregados.length === 0 ? (
          <p className="text-sm text-base-content/70">
            Todavía no se registraron entregas de pedidos.
          </p>
        ) : (
          <div className="overflow-x-auto rounded-xl bg-base-100 shadow-sm">
            <table className="table">
              <thead>
                <tr>
                  <th>Pedido</th>
                  <th>Mesa</th>
                  <th>Productos</th>
                  <th>Estado</th>
                </tr>
              </thead>

              <tbody>
                {pedidosEntregados.map(({ pedido, comandasPedido }) => (
                  <tr key={pedido.id}>
                    <td>#{pedido.numero}</td>
                    <td>{pedido.mesa}</td>
                    <td>
                      {comandasPedido.reduce(
                        (total, comanda) => total + comanda.items.length,
                        0,
                      )}
                    </td>
                    <td>
                      <span className="badge badge-success">Entregado</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Historial de cuentas entregadas */}
      <section>
        <h2 className="mb-4 text-xl font-bold">Cuentas entregadas</h2>

        {cuentasEntregadas.length === 0 ? (
          <p className="text-sm text-base-content/70">
            Todavía no se registraron cuentas entregadas.
          </p>
        ) : (
          <div className="overflow-x-auto rounded-xl bg-base-100 shadow-sm">
            <table className="table">
              <thead>
                <tr>
                  <th>Cuenta</th>
                  <th>Mesa</th>
                  <th>Pedido</th>
                  <th>Importe</th>
                  <th>Estado</th>
                </tr>
              </thead>

              <tbody>
                {cuentasEntregadas.map((cuenta) => (
                  <tr key={cuenta.id}>
                    <td>#{cuenta.numero}</td>
                    <td>{cuenta.mesa}</td>
                    <td>#{cuenta.numeroPedido}</td>
                    <td>{formatearPrecio(cuenta.total)}</td>
                    <td>
                      <span className="badge badge-success">Entregada</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
};

export default WaiterDashboardPage;
