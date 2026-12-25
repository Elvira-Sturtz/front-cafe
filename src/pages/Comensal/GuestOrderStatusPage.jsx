// import { useNavigate, useParams } from "react-router-dom";
// import { useCafe } from "../../context/CafeContext.jsx";

// const obtenerNombreEstado = (estado) => {
//   const nombres = {
//     pendiente: "Pendiente",
//     en_preparacion: "En preparación",
//     listo: "Listo",
//     entregado: "Entregado",
//   };

//   return nombres[estado] || estado;
// };

// const obtenerColorEstado = (estado) => {
//   const colores = {
//     pendiente: "badge-warning",
//     en_preparacion: "badge-info",
//     listo: "badge-success",
//     entregado: "badge-neutral",
//   };

//   return colores[estado] || "badge-ghost";
// };

// const formatearPrecio = (precio) =>
//   new Intl.NumberFormat("es-AR", {
//     style: "currency",
//     currency: "ARS",
//     maximumFractionDigits: 0,
//   }).format(precio || 0);

// const GuestOrderStatusPage = () => {
//   const { numero } = useParams();
//   const navigate = useNavigate();

//   const { buscarPedidoPorMesa } = useCafe();

//   const pedido = buscarPedidoPorMesa(numero);

//   if (!pedido) {
//     return (
//       <main className="min-h-screen bg-base-200 p-6">
//         <div className="mx-auto max-w-2xl rounded-xl bg-base-100 p-6 shadow">
//           <h1 className="text-2xl font-bold">No hay pedidos registrados</h1>

//           <p className="mt-3 text-base-content/70">
//             Todavía no realizaste un pedido en esta mesa.
//           </p>

//           <button
//             className="btn btn-primary mt-5"
//             onClick={() => navigate(`/mesa/${numero}`)}
//           >
//             Volver a la mesa
//           </button>
//         </div>
//       </main>
//     );
//   }

//   return (
//     <main className="min-h-screen bg-base-200 p-4 sm:p-6">
//       <div className="mx-auto max-w-2xl">
//         <header className="mb-6">
//           <button
//             className="btn btn-ghost btn-sm mb-4"
//             onClick={() => navigate(`/mesa/${numero}`)}
//           >
//             ← Volver a la mesa
//           </button>

//           <h1 className="text-3xl font-bold">Estado de tu pedido</h1>

//           <p className="mt-2 text-base-content/70">
//             Mesa {numero} · Pedido #{pedido.numero}
//           </p>
//         </header>

//         <section className="rounded-xl bg-base-100 p-5 shadow-md">
//           <h2 className="mb-4 text-xl font-semibold">Productos solicitados</h2>

//           <div className="flex flex-col gap-3">
//             {pedido.items.map((item, index) => (
//               <article
//                 key={item.lineaId || index}
//                 className="rounded-lg border border-base-300 p-4"
//               >
//                 <div className="flex flex-wrap items-center justify-between gap-2">
//                   <div>
//                     <p className="font-semibold">
//                       {item.cantidad} x {item.nombre}
//                     </p>

//                     {item.variaciones?.length > 0 && (
//                       <p className="mt-1 text-sm text-base-content/70">
//                         {item.variaciones.join(", ")}
//                       </p>
//                     )}
//                   </div>

//                   <span className={`badge ${obtenerColorEstado(item.estado)}`}>
//                     {obtenerNombreEstado(item.estado)}
//                   </span>
//                 </div>
//               </article>
//             ))}
//           </div>

//           <div className="mt-5 border-t border-base-300 pt-4 text-right">
//             <p className="text-sm text-base-content/70">Total del pedido</p>

//             <p className="text-2xl font-bold">
//               ${pedido.total.toLocaleString("es-AR")}
//             </p>
//           </div>
//         </section>

//         <button
//           className="btn btn-outline mt-5 w-full"
//           onClick={() => navigate(`/mesa/${numero}/pedido/agregar`)}
//         >
//           Agregar productos
//         </button>
//       </div>
//     </main>
//   );
// };

// export default GuestOrderStatusPage;

import { useNavigate, useParams } from "react-router-dom";
import { useCafe } from "../../context/CafeContext.jsx";

const obtenerNombreEstado = (estado) => {
  const nombres = {
    pendiente: "Pendiente",
    en_preparacion: "En preparación",
    listo: "Listo",
    entregado: "Entregado",
  };

  return nombres[estado] || estado;
};

const obtenerColorEstado = (estado) => {
  const colores = {
    pendiente: "badge-warning",
    en_preparacion: "badge-info",
    listo: "badge-success",
    entregado: "badge-neutral",
  };

  return colores[estado] || "badge-ghost";
};

const formatearPrecio = (precio) =>
  new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 0,
  }).format(precio || 0);

const GuestOrderStatusPage = () => {
  const { numero } = useParams();
  const navigate = useNavigate();

  const { buscarPedidoPorMesa } = useCafe();

  const pedido = buscarPedidoPorMesa(numero);

  if (!pedido) {
    return (
      <main className="min-h-screen bg-base-200 p-6">
        <div className="mx-auto max-w-2xl rounded-xl bg-base-100 p-6 shadow">
          <h1 className="text-2xl font-bold">No hay pedidos registrados</h1>

          <p className="mt-3 text-base-content/70">
            Todavía no realizaste un pedido en esta mesa.
          </p>

          <button
            className="btn btn-primary mt-5"
            onClick={() => navigate(`/mesa/${numero}`)}
          >
            Volver a la mesa
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-base-200 p-4 sm:p-6">
      <div className="mx-auto max-w-2xl">
        <header className="mb-6">
          <button
            className="btn btn-ghost btn-sm mb-4"
            onClick={() => navigate(`/mesa/${numero}`)}
          >
            ← Volver a la mesa
          </button>

          <h1 className="text-3xl font-bold">Estado de tu pedido</h1>

          <p className="mt-2 text-base-content/70">
            Mesa {numero} · Pedido #{pedido.numero}
          </p>
        </header>

        <section className="rounded-xl bg-base-100 p-5 shadow-md">
          <h2 className="mb-4 text-xl font-semibold">Productos solicitados</h2>

          <div className="flex flex-col gap-3">
            {pedido.items.map((item, index) => {
              const cantidad = Number(item.cantidad) || 1;
              const precioUnitario = Number(item.precio) || 0;
              const subtotal = precioUnitario * cantidad;

              return (
                <article
                  key={item.lineaId || index}
                  className="rounded-lg border border-base-300 p-4"
                >
                  <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
                    <div className="min-w-0">
                      <p className="break-words font-semibold">
                        {cantidad} x {item.nombre}
                      </p>

                      {item.variaciones?.length > 0 && (
                        <p className="mt-1 text-sm text-base-content/70">
                          {item.variaciones.join(", ")}
                        </p>
                      )}

                      <div className="mt-2 flex flex-wrap items-baseline gap-2">
                        <span className="font-semibold tabular-nums">
                          {formatearPrecio(subtotal)}
                        </span>

                        {cantidad > 1 && precioUnitario > 0 && (
                          <span className="text-xs text-base-content/60 tabular-nums">
                            ({formatearPrecio(precioUnitario)} c/u)
                          </span>
                        )}
                      </div>
                    </div>

                    <span
                      className={`badge shrink-0 whitespace-nowrap ${obtenerColorEstado(
                        item.estado,
                      )}`}
                    >
                      {obtenerNombreEstado(item.estado)}
                    </span>
                  </div>
                </article>
              );
            })}
          </div>

          <div className="mt-5 border-t border-base-300 pt-4 text-right">
            <p className="text-sm text-base-content/70">Total del pedido</p>

            <p className="text-2xl font-bold tabular-nums">
              {formatearPrecio(pedido.total)}
            </p>
          </div>
        </section>

        <button
          className="btn btn-outline mt-5 w-full"
          onClick={() => navigate(`/mesa/${numero}/pedido/agregar`)}
        >
          Agregar productos
        </button>
      </div>
    </main>
  );
};

export default GuestOrderStatusPage;
