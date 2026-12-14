const EmpleadoDetalle = ({ empleado, onCerrar, onEditar }) => {
  if (!empleado) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="bg-base-100 rounded-xl shadow-xl w-full max-w-md">
        <div className="flex justify-between items-center p-5 border-b border-base-300">
          <h2 className="text-xl font-bold">Detalle del empleado</h2>

          <button
            className="btn btn-ghost btn-sm"
            onClick={onCerrar}
          >
            ✕
          </button>
        </div>

        <div className="p-6">
          <div className="flex flex-col items-center text-center mb-6">
            <div className="w-20 h-20 rounded-full bg-primary text-primary-content flex items-center justify-center text-3xl font-bold">
              {empleado.nombre.charAt(0).toUpperCase()}
            </div>

            <h3 className="text-xl font-bold mt-3">
              {empleado.nombre} {empleado.apellido}
            </h3>

            <p className="text-sm text-base-content/60">@{empleado.usuario}</p>

            <span
              className={`badge mt-3 ${
                empleado.activo ? "badge-success" : "badge-error"
              }`}
            >
              {empleado.activo ? "Cuenta activa" : "Cuenta suspendida"}
            </span>
          </div>

          <div className="space-y-4">
            <div className="flex justify-between border-b border-base-300 pb-3">
              <span className="text-base-content/60">Identificador</span>
              <span className="font-semibold">{empleado.id}</span>
            </div>

            <div className="flex justify-between border-b border-base-300 pb-3">
              <span className="text-base-content/60">Rol</span>
              <span className="font-semibold">{empleado.rol}</span>
            </div>

            <div className="flex justify-between border-b border-base-300 pb-3">
              <span className="text-base-content/60">Pedidos atendidos</span>
              <span className="font-semibold">{empleado.pedidosAtendidos}</span>
            </div>
          </div>

          <div className="mt-6 flex flex-col gap-2">
            <button
              className="btn btn-primary"
              onClick={onEditar}
            >
              Editar empleado
            </button>

            <button
              className="btn btn-ghost"
              onClick={onCerrar}
            >
              Cerrar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EmpleadoDetalle;
