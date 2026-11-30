import { useState } from "react";
import { useForm } from "react-hook-form";
import { FiEye, FiEyeOff, FiX, FiUser, FiMail, FiLock } from "react-icons/fi";
import Swal from "sweetalert2";
import logoFullSport from "../assets/logo-fullsport-animado.svg";
import {
  registerUser,
  verifyEmail,
  resendVerificationCode,
} from "../service/AuthService.ts";
interface RegisterFormInputs {
  nombre: string;
  apellido: string;
  email: string;
  password: string;
  confirmPassword: string;
  terms: boolean;
}

interface RegisterModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenLogin: () => void;
}

const RegisterModal = ({
  isOpen,
  onClose,
  onOpenLogin,
}: RegisterModalProps) => {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
    reset,
  } = useForm<RegisterFormInputs>();

  const passwordValue = watch("password");

  // VERIFICAR CORREO ELECTRÓNICO
  const solicitarCodigo = async (email: string) => {
    const resultado = await Swal.fire({
      title: "Verificá tu correo",
      text: `Enviamos un código de 6 dígitos a ${email}.`,
      input: "text",
      inputLabel: "Código de verificación",
      inputPlaceholder: "Ingresá los 6 dígitos",
      inputAttributes: {
        maxlength: "6",
        inputmode: "numeric",
        autocapitalize: "off",
      },
      showCancelButton: true,
      confirmButtonText: "Verificar correo",
      cancelButtonText: "Verificar más tarde",
      confirmButtonColor: "#D4FF3A",
      background: "#171717",
      color: "#ffffff",
      allowOutsideClick: false,
      inputValidator: (value) => {
        if (!value) {
          return "Ingresá el código que recibiste";
        }

        if (!/^\d{6}$/.test(value.trim())) {
          return "El código debe tener 6 dígitos";
        }

        return null;
      },
    });

    if (resultado.isConfirmed && resultado.value) {
      try {
        await verifyEmail({
          email,
          codigo: resultado.value.trim(),
        });

        await Swal.fire({
          title: "¡Correo verificado!",
          text: "Tu cuenta FULL SPORT ya está activa. Ahora podés iniciar sesión.",
          icon: "success",
          background: "#171717",
          color: "#ffffff",
          confirmButtonColor: "#D4FF3A",
          confirmButtonText: "Entendido",
        });

        reset();
        setShowPassword(false);
        setShowConfirmPassword(false);

        // Cuenta verificada se vuelve al login para que ingrese
        // con sus credenciales recién confirmadas.
        onOpenLogin();
      } catch (error) {
        const mensaje =
          error instanceof Error
            ? error.message
            : "No se pudo verificar el correo";

        await Swal.fire({
          title: "No se pudo verificar",
          text: mensaje,
          icon: "error",
          background: "#171717",
          color: "#ffffff",
          confirmButtonColor: "#D4FF3A",
          confirmButtonText: "Intentar nuevamente",
        });

        await solicitarCodigo(email);
      }
    } else {
      const opcion = await Swal.fire({
        title: "Cuenta pendiente de verificación",
        text: "Necesitás verificar tu correo antes de iniciar sesión.",
        icon: "info",
        background: "#171717",
        color: "#ffffff",
        showCancelButton: true,
        confirmButtonText: "Reenviar código",
        cancelButtonText: "Más tarde",
        confirmButtonColor: "#D4FF3A",
      });

      if (opcion.isConfirmed) {
        try {
          await resendVerificationCode({ email });

          await Swal.fire({
            title: "Código reenviado",
            text: "Revisá tu correo electrónico.",
            icon: "success",
            background: "#171717",
            color: "#ffffff",
            confirmButtonColor: "#D4FF3A",
          });

          await solicitarCodigo(email);
        } catch (error) {
          const mensaje =
            error instanceof Error
              ? error.message
              : "No se pudo reenviar el código";

          await Swal.fire({
            title: "Error",
            text: mensaje,
            icon: "error",
            background: "#171717",
            color: "#ffffff",
            confirmButtonColor: "#D4FF3A",
          });
        }
      }
    }
  };
  // REGISTRAR USUARIO
  const onSubmit = async (data: RegisterFormInputs) => {
    setIsSubmitting(true);

    try {
      const { confirmPassword, terms, ...datosUsuario } = data;

      await registerUser(datosUsuario);

      await Swal.fire({
        title: "¡Registro exitoso!",
        text: "Tu cuenta fue creada. Ahora necesitamos verificar tu correo electrónico.",
        icon: "success",
        background: "#171717",
        color: "#ffffff",
        confirmButtonColor: "#D4FF3A",
        confirmButtonText: "Continuar",
      });

      await solicitarCodigo(data.email);
    } catch (error) {
      const mensaje =
        error instanceof Error
          ? error.message
          : "No se pudo completar el registro";

      await Swal.fire({
        title: "Error al registrarse",
        text: mensaje,
        icon: "error",
        background: "#171717",
        color: "#ffffff",
        confirmButtonColor: "#D4FF3A",
        confirmButtonText: "Entendido",
      });
    } finally {
      setIsSubmitting(false);
    }
  };
  // CERRAR MODAL
  const handleClose = () => {
    reset();
    setShowPassword(false);
    setShowConfirmPassword(false);
    onClose();
  };
  // ABRIR LOGIN
  const handleLoginClick = () => {
    reset();
    setShowPassword(false);
    setShowConfirmPassword(false);
    onOpenLogin();
  };
  if (!isOpen) return null;
  return (
    <div
      className="fixed inset-0 z-[110] flex items-center justify-center overflow-y-auto bg-negro/90 p-3 backdrop-blur-sm sm:p-5"
      onClick={handleClose}
    >
      <div
        className="relative my-auto max-h-[92dvh] w-full max-w-[660px] overflow-y-auto overscroll-contain rounded-2xl border border-[#303030] bg-negro shadow-2xl sm:max-h-[min(660px,88dvh)]"
        onClick={(event) => event.stopPropagation()}
        style={{ fontFamily: "'Inter', sans-serif" }}
      >
        {/* BOTÓN CERRAR */}
        <button
          type="button"
          onClick={handleClose}
          className="absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full border border-[#303030] text-gris transition duration-300 hover:rotate-90 hover:border-lima hover:text-lima sm:right-4 sm:top-4"
          aria-label="Cerrar ventana"
        >
          <FiX size={19} />
        </button>
        {/* ENCABEZADO */}
        <div className="px-5 pt-4 text-center sm:px-7 sm:pt-4">
          {/* LOGO ANIMADO */}
          <div className="mb-1 flex justify-center">
            <img
              src={logoFullSport}
              alt="FULL SPORT"
              className="h-auto w-48 max-w-[75%] object-contain sm:w-52"
            />
          </div>
          {/* ESLOGAN */}
          <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-gris sm:text-xs">
            TU RENDIMIENTO COMIENZA AQUÍ
          </p>
          {/* SEPARADOR */}
          <div className="mx-auto mt-2 h-1 w-12 rounded-full bg-lima" />
          {/* TÍTULO */}
          <h2 className="mt-2 text-2xl font-bold uppercase tracking-wide text-blanco sm:text-3xl">
            CREÁ TU CUENTA
          </h2>
          <p className="mt-1 text-sm leading-relaxed text-gris sm:text-base">
            Unite a FULL SPORT y llevá tu entrenamiento al siguiente nivel.
          </p>
        </div>
        {/* FORMULARIO */}
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-2 px-5 pb-4 pt-3 sm:px-7"
        >
          {/* NOMBRE Y APELLIDO */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {/* NOMBRE */}
            <div>
              <label
                htmlFor="nombre"
                className="mb-1 block text-xs font-semibold uppercase tracking-wider text-hueso"
              >
                Nombre
              </label>
              <div
                className={`flex min-w-0 items-center rounded-lg border bg-[#171717] transition duration-200 ${
                  errors.nombre
                    ? "border-coral"
                    : "border-[#303030] focus-within:border-lima focus-within:shadow-[0_0_12px_rgba(212,255,58,0.08)]"
                }`}
              >
                <FiUser className="ml-3 shrink-0 text-gris" size={18} />
                <input
                  id="nombre"
                  type="text"
                  autoComplete="given-name"
                  placeholder="Tu nombre"
                  className="min-w-0 w-full bg-transparent px-3 py-2 text-sm text-blanco outline-none placeholder:text-[#77777D]"
                  {...register("nombre", {
                    required: "El nombre es obligatorio",
                    minLength: {
                      value: 2,
                      message: "Ingresá al menos 2 caracteres",
                    },
                    pattern: {
                      value: /^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s]+$/,
                      message: "Ingresá un nombre válido",
                    },
                  })}
                />
              </div>

              {errors.nombre && (
                <p className="mt-1 text-xs text-coral">
                  {errors.nombre.message}
                </p>
              )}
            </div>
            {/* APELLIDO */}
            <div>
              <label
                htmlFor="apellido"
                className="mb-1 block text-xs font-semibold uppercase tracking-wider text-hueso"
              >
                Apellido
              </label>
              <div
                className={`flex min-w-0 items-center rounded-lg border bg-[#171717] transition duration-200 ${
                  errors.apellido
                    ? "border-coral"
                    : "border-[#303030] focus-within:border-lima focus-within:shadow-[0_0_12px_rgba(212,255,58,0.08)]"
                }`}
              >
                <FiUser className="ml-3 shrink-0 text-gris" size={18} />

                <input
                  id="apellido"
                  type="text"
                  autoComplete="family-name"
                  placeholder="Tu apellido"
                  className="min-w-0 w-full bg-transparent px-3 py-2 text-sm text-blanco outline-none placeholder:text-[#77777D]"
                  {...register("apellido", {
                    required: "El apellido es obligatorio",
                    minLength: {
                      value: 2,
                      message: "Ingresá al menos 2 caracteres",
                    },
                    pattern: {
                      value: /^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s]+$/,
                      message: "Ingresá un apellido válido",
                    },
                  })}
                />
              </div>
              {errors.apellido && (
                <p className="mt-1 text-xs text-coral">
                  {errors.apellido.message}
                </p>
              )}
            </div>
          </div>
          {/* CORREO ELECTRÓNICO */}
          <div>
            <label
              htmlFor="register-email"
              className="mb-1 block text-xs font-semibold uppercase tracking-wider text-hueso"
            >
              Correo electrónico
            </label>

            <div
              className={`flex min-w-0 items-center rounded-lg border bg-[#171717] transition duration-200 ${
                errors.email
                  ? "border-coral"
                  : "border-[#303030] focus-within:border-lima focus-within:shadow-[0_0_12px_rgba(212,255,58,0.08)]"
              }`}
            >
              <FiMail className="ml-3 shrink-0 text-gris" size={18} />

              <input
                id="register-email"
                type="email"
                autoComplete="email"
                placeholder="correo@ejemplo.com"
                className="min-w-0 w-full bg-transparent px-3 py-2 text-sm text-blanco outline-none placeholder:text-[#77777D]"
                {...register("email", {
                  required: "El correo electrónico es obligatorio",
                  pattern: {
                    value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                    message: "Ingresá un correo electrónico válido",
                  },
                })}
              />
            </div>
            {errors.email && (
              <p className="mt-1 text-xs text-coral">
                {errors.email.message}
              </p>
            )}
          </div>
          {/* CONTRASEÑAS EN DOS COLUMNAS */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {/* CONTRASEÑA */}
            <div>
              <label
                htmlFor="register-password"
                className="mb-1 block text-xs font-semibold uppercase tracking-wider text-hueso"
              >
                Contraseña
              </label>

              <div
                className={`flex min-w-0 items-center rounded-lg border bg-[#171717] transition duration-200 ${
                  errors.password
                    ? "border-coral"
                    : "border-[#303030] focus-within:border-lima focus-within:shadow-[0_0_12px_rgba(212,255,58,0.08)]"
                }`}
              >
                <FiLock className="ml-3 shrink-0 text-gris" size={18} />

                <input
                  id="register-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  placeholder="Creá una contraseña"
                  className="min-w-0 w-full bg-transparent px-3 py-2 text-sm text-blanco outline-none placeholder:text-[#77777D]"
                  {...register("password", {
                    required: "La contraseña es obligatoria",
                    minLength: {
                      value: 8,
                      message: "Debe tener al menos 8 caracteres",
                    },
                    validate: {
                      hasUppercase: (value) =>
                        /[A-Z]/.test(value) ||
                        "Debe contener al menos una mayúscula",
                      hasLowercase: (value) =>
                        /[a-z]/.test(value) ||
                        "Debe contener al menos una minúscula",
                      hasNumber: (value) =>
                        /[0-9]/.test(value) ||
                        "Debe contener al menos un número",
                      hasSpecial: (value) =>
                        /[^A-Za-z0-9\s]/.test(value) ||
                        "Debe contener al menos un carácter especial",
                    },
                  })}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="mr-3 shrink-0 text-gris transition hover:text-lima"
                  aria-label={
                    showPassword ? "Ocultar contraseña" : "Mostrar contraseña"
                  }
                >
                  {showPassword ? <FiEyeOff size={18} /> : <FiEye size={18} />}
                </button>
              </div>
              {errors.password && (
                <p className="mt-1 text-xs text-coral">
                  {errors.password.message}
                </p>
              )}
              <p className="mt-1 text-[10px] leading-relaxed text-[#77777D]">
                Mínimo 8 caracteres, una mayúscula, una minúscula, un número y
                un carácter especial.
              </p>
            </div>
            {/* CONFIRMAR CONTRASEÑA */}
            <div>
              <label
                htmlFor="confirmPassword"
                className="mb-1 block text-xs font-semibold uppercase tracking-wider text-hueso"
              >
                Confirmar contraseña
              </label>
              <div
                className={`flex min-w-0 items-center rounded-lg border bg-[#171717] transition duration-200 ${
                  errors.confirmPassword
                    ? "border-coral"
                    : "border-[#303030] focus-within:border-lima focus-within:shadow-[0_0_12px_rgba(212,255,58,0.08)]"
                }`}
              >
                <FiLock className="ml-3 shrink-0 text-gris" size={18} />

                <input
                  id="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  autoComplete="new-password"
                  placeholder="Repetí tu contraseña"
                  className="min-w-0 w-full bg-transparent px-3 py-2 text-sm text-blanco outline-none placeholder:text-[#77777D]"
                  {...register("confirmPassword", {
                    required: "Tenés que confirmar tu contraseña",
                    validate: (value) =>
                      value === passwordValue || "Las contraseñas no coinciden",
                  })}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="mr-3 shrink-0 text-gris transition hover:text-lima"
                  aria-label={
                    showConfirmPassword
                      ? "Ocultar contraseña"
                      : "Mostrar contraseña"
                  }
                >
                  {showConfirmPassword ? (
                    <FiEyeOff size={18} />
                  ) : (
                    <FiEye size={18} />
                  )}
                </button>
              </div>
              {errors.confirmPassword && (
                <p className="mt-1 text-xs text-coral">
                  {errors.confirmPassword.message}
                </p>
              )}
            </div>
          </div>
          {/* TÉRMINOS Y CONDICIONES */}
          <div>
            <div className="flex items-start gap-2">
              <input
                id="terms"
                type="checkbox"
                className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer accent-lima"
                {...register("terms", {
                  required: "Tenés que aceptar los términos y condiciones",
                })}
              />

              <label
                htmlFor="terms"
                className="cursor-pointer text-xs leading-relaxed text-gris"
              >
                Acepto los términos y condiciones y la política de privacidad de
                FULL SPORT.
              </label>
            </div>

            {errors.terms && (
              <p className="mt-1 text-xs text-coral">
                {errors.terms.message}
              </p>
            )}
          </div>

          {/* BOTÓN CREAR CUENTA */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-full bg-lima py-2.5 text-sm font-bold uppercase tracking-wide text-negro transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#E2FF75] hover:shadow-[0_6px_20px_rgba(212,255,58,0.18)] active:translate-y-0 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0 disabled:hover:shadow-none"
          >
            {isSubmitting ? "Creando cuenta..." : "Crear cuenta"}
          </button>

          {/* VOLVER AL LOGIN */}
          <div className="border-t border-[#303030] pt-2 text-center">
            <p className="text-xs text-gris sm:text-sm">
              ¿Ya tenés una cuenta?
            </p>

            <button
              type="button"
              onClick={handleLoginClick}
              className="mt-1 text-sm font-bold uppercase tracking-wide text-lima transition duration-200 hover:text-blanco"
            >
              Iniciar sesión
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
export default RegisterModal;
