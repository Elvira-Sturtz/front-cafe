import { useState } from "react";
import { useForm } from "react-hook-form";
import { useAuth } from "../../context/AuthContext";

const Register = () => {
  const { registerStaff } = useAuth();
  const [estadoEnvio, setEstadoEnvio] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm({ mode: "onChange", defaultValues: { rol: "mozo" } });

  const onSubmit = async (data) => {
    //Enviar los datos a la api
    setEstadoEnvio("");
    try {
      const creada = await registerStaff(data);
      setEstadoEnvio(`Cuenta registrada (${creada.usuario} - ${creada.rol}).`);
      reset();
    } catch {
      setEstadoEnvio("No se pudo registrar el empleado.");
    }

    console.log(data);
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="mt-8 flex flex-col gap-4 lg:gap-6 max-w-[500px] mx-auto"
    >
      <div>
        <input
          {...register("username", {
            required: "El nombre de usuario es requerido",

            minLength: {
              value: 3,
              message: "Mínimo 3 caracteres",
            },
            maxLength: {
              value: 16,
              message: "Máximo de 16 carateres",
            },
          })}
          type="text"
          placeholder="Nombre de Usuario"
          name="username"
          autoComplete="username"
          className={`p-2 outline-2 rounded w-full ${
            errors.username
              ? "border-red-400 outline-red-400 focus:outline-red-400"
              : ""
          }`}
        />
        {errors.username && (
          <p className="text-red-500 text-sm mt-2 ml-2">
            {errors.username.message}
          </p>
        )}
      </div>

      <div>
        <input
          {...register("email", {
            required: "El correo electrónico es requerido",
            pattern: {
              value:
                /^(?!\.)(?!.*\.\.)([a-z0-9_'+\-\.]*)[a-z0-9_+-]@([a-z0-9][a-z0-9\-]*\.)+[a-z]{2,}$/,
              message: "Correo electrónico inválido",
            },
            minLength: {
              value: 3,
              message: "Mínimo 3 caracteres",
            },
            maxLength: {
              value: 40,
              message: "Máximo de 40 carateres",
            },
          })}
          type="email"
          placeholder="Correo electronico"
          name="email"
          autoComplete="email"
          className={`p-2 outline-2 rounded w-full ${
            errors.email
              ? "border-red-400 outline-red-400 focus:outline-red-400"
              : ""
          }`}
        />
        {errors.email && (
          <p className="text-red-500 text-sm mt-2 ml-2">
            {errors.email.message}
          </p>
        )}
      </div>

      <div>
        <input
          {...register("password", {
            required: "La contraseña es obligatoria (entre 6 y 20 caracteres)",

            minLength: {
              value: 6,
              message: "Mínimo 6 caracteres",
            },
            maxLength: {
              value: 20,
              message: "Máximo de 20 carateres",
            },
          })}
          type="password"
          placeholder="Contraseña"
          name="password"
          autoComplete="new-password"
          className={`p-2 outline-2 rounded w-full ${
            errors.password
              ? "border-red-400 outline-red-400 focus:outline-red-400"
              : ""
          }`}
        />
        {errors.password && (
          <p className="text-red-500 text-sm mt-2 ml-2">
            {errors.password.message}
          </p>
        )}
      </div>

      <div>
        <select
          {...register("rol", { required: true })}
          className="select select-bordered w-full"
        >
          <option value="mozo">Mozo</option>
          <option value="kds">Barra / KDS</option>
          <option value="admin">Administrador</option>
        </select>
      </div>

      {estadoEnvio && (
        <div className="alert alert-info text-sm">
          <span>{estadoEnvio}</span>
        </div>
      )}

      <button
        className="rounded-md bg-accent-content p-2 w-full font-bold"
        type="submit"
        disabled={isSubmitting}
      >
        {isSubmitting ? "Registrando..." : "Registrar"}
      </button>
    </form>
  );
};

export default Register;
