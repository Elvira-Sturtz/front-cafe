import { useEffect, useState } from "react";

const empleadoVacio = {
  nombre: "",
  apellido: "",
  usuario: "",
  pin: "",
  rol: "Mozo",
  activo: true,
};

const EmpleadoForm = ({ empleado, empleados, onGuardar, onCancelar }) => {
  const [formulario, setFormulario] = useState(empleadoVacio);
  const [error, setError] = useState("");

  const esEdicion = Boolean(empleado);

  useEffect(() => {
    if (empleado) {
      setFormulario({
        nombre: empleado.nombre,
        apellido: empleado.apellido,
        usuario: empleado.usuario,
        pin: "",
        rol: empleado.rol,
        activo: empleado.activo,
      });
    } else {
      setFormulario(empleadoVacio);
    }

    setError("");
  }, [empleado]);

  const manejarCambio = (e) => {
    const { name, value } = e.target;

    setFormulario((previo) => ({
      ...previo,
      [name]: value,
    }));
  };

  const manejarEnvio = (e) => {
    e.preventDefault();
    setError("");

    const nombre = formulario.nombre.trim();
    const apellido = formulario.apellido.trim();
    const usuario = formulario.usuario.trim().toLowerCase();
    const pin = formulario.pin.trim();

    if (!nombre || !apellido || !usuario) {
      setError("Completá todos los campos obligatorios.");
      return;
    }

    if (!esEdicion && !pin) {
      setError("El PIN es obligatorio para crear una cuenta.");
      return;
    }

    if (pin && !/^\d{4,6}$/.test(pin)) {
      setError("El PIN debe tener entre 4 y 6 números.");
      return;
    }

    const usuarioExiste = empleados.some(
      (item) =>
        item.usuario.toLowerCase() === usuario && item.id !== empleado?.id,
    );

    if (usuarioExiste) {
      setError("Ese nombre de usuario ya está registrado.");
      return;
    }

    onGuardar({
      ...formulario,
      nombre,
      apellido,
      usuario,
      pin: pin || undefined,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="bg-base-100 rounded-xl shadow-xl w-full max-w-xl max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center p-5 border-b border-base-300">
          <div>
            <h2 className="text-xl font-bold">
              {esEdicion ? "Editar empleado" : "Nuevo empleado"}
            </h2>

            <p className="text-sm text-base-content/60">
              Completá los datos de la cuenta.
            </p>
          </div>

          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={onCancelar}
          >
            ✕
          </button>
        </div>

        <form
          onSubmit={manejarEnvio}
          className="p-5 space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="form-control">
              <label className="label">
                <span className="label-text font-semibold">Nombre *</span>
              </label>

              <input
                type="text"
                name="nombre"
                value={formulario.nombre}
                onChange={manejarCambio}
                className="input input-bordered w-full"
                placeholder="Nombre"
              />
            </div>

            <div className="form-control">
              <label className="label">
                <span className="label-text font-semibold">Apellido *</span>
              </label>

              <input
                type="text"
                name="apellido"
                value={formulario.apellido}
                onChange={manejarCambio}
                className="input input-bordered w-full"
                placeholder="Apellido"
              />
            </div>
          </div>

          <div className="form-control">
            <label className="label">
              <span className="label-text font-semibold">
                Nombre de usuario *
              </span>
            </label>

            <input
              type="text"
              name="usuario"
              value={formulario.usuario}
              onChange={manejarCambio}
              className="input input-bordered w-full"
              placeholder="Ejemplo: carlos01"
            />

            <label className="label">
              <span className="label-text-alt text-base-content/60">
                Se utilizará para iniciar sesión.
              </span>
            </label>
          </div>

          <div className="form-control">
            <label className="label">
              <span className="label-text font-semibold">
                {esEdicion ? "Nuevo PIN" : "PIN de acceso *"}
              </span>
            </label>

            <input
              type="password"
              name="pin"
              value={formulario.pin}
              onChange={manejarCambio}
              className="input input-bordered w-full"
              placeholder={
                esEdicion
                  ? "Dejar vacío para conservar el actual"
                  : "Entre 4 y 6 números"
              }
              inputMode="numeric"
              maxLength={6}
              autoComplete="new-password"
            />

            {esEdicion && (
              <label className="label">
                <span className="label-text-alt text-base-content/60">
                  Si no ingresás un nuevo PIN, se conserva el actual.
                </span>
              </label>
            )}
          </div>

          <div className="form-control">
            <label className="label">
              <span className="label-text font-semibold">Rol *</span>
            </label>

            <select
              name="rol"
              value={formulario.rol}
              onChange={manejarCambio}
              className="select select-bordered w-full"
            >
              <option value="Mozo">Mozo</option>
              <option value="Barra / KDS">Barra / KDS</option>
              <option value="Administrador">Administrador</option>
            </select>
          </div>

          {esEdicion && (
            <div className="form-control">
              <label className="label cursor-pointer justify-start gap-3">
                <input
                  type="checkbox"
                  className="toggle toggle-success"
                  checked={formulario.activo}
                  onChange={(e) =>
                    setFormulario((previo) => ({
                      ...previo,
                      activo: e.target.checked,
                    }))
                  }
                />

                <span className="label-text font-medium">Cuenta activa</span>
              </label>
            </div>
          )}

          {error && (
            <div className="alert alert-error text-sm">
              <span>{error}</span>
            </div>
          )}

          <div className="flex flex-col-reverse sm:flex-row justify-end gap-2 pt-4 border-t border-base-300">
            <button
              type="button"
              className="btn btn-ghost"
              onClick={onCancelar}
            >
              Cancelar
            </button>

            <button
              type="submit"
              className="btn btn-primary"
            >
              {esEdicion ? "Guardar cambios" : "Crear empleado"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EmpleadoForm;
