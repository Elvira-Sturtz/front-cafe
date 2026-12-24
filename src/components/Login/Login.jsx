import { useState } from "react";
import { useForm } from "react-hook-form";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

const Login = () => {
  const { login, rutaPorRol } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [errorServidor, setErrorServidor] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm({
    mode: "onSubmit",
    reValidateMode: "onChange",
    defaultValues: {
      identificador: "",
      secreto: "",
    },
  });

  const onSubmit = async (data) => {
    setErrorServidor("");
    console.log("Enviando login: ", data);
    try {
      const sesion = await login({
        identificador: data.identificador,
        secreto: data.secreto,
      });

      reset({ identificador: "", secreto: "" });
      // const destino = location.state?.from?.pathname || rutaPorRol(sesion.rol);
      const destino = rutaPorRol(sesion.rol);
      navigate(destino, { replace: true });
    } catch (err) {
      console.error("Error en login:", err);
      setErrorServidor(
        err?.message || "Credenciales inválidas. No se pudo iniciar sesión.",
      );
    }
  };

  const onInvalid = (formErrors) => {
    console.warn("Errores de validación RHF:", formErrors);
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit, onInvalid)}
      noValidate
      className="mt-8 flex flex-col gap-4 lg:gap-6 max-w-[500px] mx-auto"
    >
      <div>
        <input
          {...register("identificador", {
            required: "El usuario o correo electrónico es obligatorio",

            minLength: {
              value: 3,
              message: "Mínimo 3 caracteres",
            },
            maxLength: {
              value: 60,
              message: "Máximo de 60 carateres",
            },
            onChange: () => {
              if (errorServidor) setErrorServidor("");
            },
          })}
          type="text"
          placeholder="Usuario o Correo electronico (ej. carlos01)"
          autoComplete="username"
          className={`p-2 outline-2 rounded w-full ${
            errors.identificador
              ? "border-red-400 outline-red-400 focus:outline-red-400"
              : ""
          }`}
        />
        {errors.identificador && (
          <p className="text-red-500 text-sm mt-2 ml-2">
            {errors.identificador.message}
          </p>
        )}
      </div>

      <div>
        <input
          type="password"
          placeholder="Contraseña o PIN (4-6 dígitos)"
          autoComplete="current-password"
          {...register("secreto", {
            required: "La contraseña o PIN es obligatoria",

            minLength: {
              value: 4,
              message: "Mínimo 4 caracteres",
            },
            maxLength: {
              value: 20,
              message: "Máximo de 20 carateres",
            },
            onChange: () => {
              if (errorServidor) setErrorServidor("");
            },
          })}
          className={`p-2 outline-2 rounded w-full ${
            errors.secreto
              ? "border-red-400 outline-red-400 focus:outline-red-400"
              : ""
          }`}
        />
        {errors.secreto && (
          <p className="text-red-500 text-sm mt-2 ml-2">
            {errors.secreto.message}
          </p>
        )}
      </div>

      {errorServidor && (
        <div className="alert alert-error text-sm">
          <span>{errorServidor}</span>
        </div>
      )}

      <button
        className="rounded-md bg-accent-content p-2 font-bold"
        type="submit"
        disabled={isSubmitting}
      >
        {isSubmitting ? "Ingresando..." : "Iniciar sesión"}
      </button>
    </form>
  );
};

export default Login;
