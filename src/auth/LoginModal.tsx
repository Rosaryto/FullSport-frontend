import { useState } from "react";
import { useForm } from "react-hook-form";
import { FiEye, FiEyeOff, FiX, FiLock, FiMail } from "react-icons/fi";
import Swal from "sweetalert2";
import logoFullSport from "../assets/logo-fullsport-animado.svg";
import { loginUser } from "../service/AuthService.ts";
import { useAuth } from "../context/AuthContext.tsx";

//TOAST
const Toast = Swal.mixin({
  toast: true,
  position: "top-end",
  showConfirmButton: false,
  timer: 3000,
  timerProgressBar: true,
  background: "#171717",
  color: "#FFFFFF",
  iconColor: "#D4FF3A",
  customClass: {
    popup: "fullsport-toast",
    title: "fullsport-toast-title",
  },
});

interface LoginFormInputs {
  email: string;
  password: string;
  remember?: boolean;
}

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenRegister: () => void;
  onForgotPassword: () => void;
}

// COMPONENTE LOGIN
const LoginModal = ({
  isOpen,
  onClose,
  onOpenRegister,
  onForgotPassword,
}: LoginModalProps) => {
  const [showPassword, setShowPassword] = useState(false);

  const { login } = useAuth();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<LoginFormInputs>();

  // INICIAR SESIÓN
  const onSubmit = async (data: LoginFormInputs) => {
    try {
      const resultado = await loginUser({
        email: data.email,
        password: data.password,
        recordarSesion: data.remember === true,
      });

      login(resultado.usuario);

      reset();
      setShowPassword(false);

      onClose();

      await Toast.fire({
        icon: "success",
        title:
          resultado.usuario.rol === "admin"
            ? "¡Acceso autorizado! Comencemos a gestionar."
            : `¡Te damos la bienvenida, ${resultado.usuario.nombre}! Todo listo para comenzar.`,
      });
    } catch (error) {
      const mensaje =
        error instanceof Error
          ? error.message
          : "No se pudo iniciar sesión. Intentá nuevamente.";

      await Swal.fire({
        title: "No se pudo iniciar sesión",
        text: mensaje,
        icon: "error",
        background: "#171717",
        color: "#FFFFFF",
        confirmButtonColor: "#D4FF3A",
        confirmButtonText: "Entendido",
      });
    }
  };
  // CERRAR MODAL
  const handleClose = () => {
    reset();
    setShowPassword(false);
    onClose();
  };

  //REGISTRO
  const handleRegisterClick = () => {
    reset();
    setShowPassword(false);
    onOpenRegister();
  };

  // RECUP CONTRASEÑA
  const handleForgotPasswordClick = () => {
    reset();
    setShowPassword(false);
    onForgotPassword();
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[110] flex items-center justify-center overflow-y-auto bg-[#0B0B0C]/90 p-3 backdrop-blur-sm sm:p-5"
      onClick={handleClose}
    >
      <div
        className="relative my-auto max-h-[calc(100dvh-2rem)] w-full max-w-md overflow-y-auto overscroll-contain rounded-2xl border border-[#303030] bg-[#0B0B0C] px-5 pb-5 pt-5 shadow-2xl sm:px-7 sm:pb-6"
        onClick={(event) => event.stopPropagation()}
        style={{ fontFamily: "'Inter', sans-serif" }}
      >
        {/* Btn  CERRAR */}
        <button
          type="button"
          onClick={handleClose}
          className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full border border-[#303030] text-[#A1A1A6] transition duration-300 hover:rotate-90 hover:border-[#D4FF3A] hover:text-[#D4FF3A]"
          aria-label="Cerrar ventana"
        >
          <FiX size={17} />
        </button>

        {/* LOGO ANIMADO Y SEPARADOR */}
        <div className="mb-6 flex items-center border-b border-[#303030] pb-5">
          <img
            src={logoFullSport}
            alt="FULL SPORT"
            className="h-auto w-50 object-contain"
          />
        </div>
        {/* TÍTULO */}
        <div className="mb-5">
          <h2
            className="text-2xl font-bold tracking-tight text-white"
            style={{ fontFamily: "'Inter', sans-serif" }}
          >
            Hola de nuevo
          </h2>

          <p className="mt-1.5 text-sm text-[#A1A1A6]">
            Ingresá a tu cuenta para continuar.
          </p>
        </div>

        {/* FORMULARIO */}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
          {/* CORREO ELECTRÓNICO */}
          <div>
            <label
              htmlFor="email"
              className="mb-1.5 block text-xs font-semibold text-[#F4F4F1]"
            >
              Email
            </label>

            <div
              className={`flex min-w-0 items-center rounded-lg border bg-[#171717] transition duration-200 ${
                errors.email
                  ? "border-red-500"
                  : "border-[#303030] focus-within:border-[#D4FF3A] focus-within:shadow-[0_0_12px_rgba(212,255,58,0.08)]"
              }`}
            >
              <FiMail className="ml-3 shrink-0 text-[#77777D]" size={17} />

              <input
                id="email"
                type="email"
                autoComplete="off"
                placeholder="tu@mail.com"
                className="min-w-0 w-full bg-transparent px-3 py-2.5 text-sm text-white outline-none placeholder:text-[#77777D]"
                {...register("email", {
                  required: "El correo electrónico es obligatorio",
                  minLength: { value: 6, message: "Mínimo 6 caracteres" },
                  maxLength: { value: 254, message: "Máximo 254 caracteres" },
                  pattern: {
                    value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                    message: "Ingresá un correo electrónico válido",
                  },
                })}
              />
            </div>

            {errors.email && (
              <p className="mt-1 text-xs text-red-400">
                {errors.email.message}
              </p>
            )}
          </div>
          {/* CONTRASEÑA */}
          <div>
            <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="password"
                className="text-xs font-semibold text-[#F4F4F1]"
              >
                Contraseña
              </label>

              <button
                type="button"
                onClick={handleForgotPasswordClick}
                className="text-xs font-semibold text-[#D4FF3A] transition hover:text-white"
              >
                ¿Olvidaste tu contraseña?
              </button>
            </div>

            <div
              className={`flex min-w-0 items-center rounded-lg border bg-[#171717] transition duration-200 ${
                errors.password
                  ? "border-red-500"
                  : "border-[#303030] focus-within:border-[#D4FF3A] focus-within:shadow-[0_0_12px_rgba(212,255,58,0.08)]"
              }`}
            >
              <FiLock className="ml-3 shrink-0 text-[#77777D]" size={17} />

              <input
                id="password"
                type={showPassword ? "text" : "password"}
                autoComplete="off"
                placeholder="Ingresá tu contraseña"
                className="min-w-0 w-full bg-transparent px-3 py-2.5 text-sm text-white outline-none placeholder:text-[#77777D]"
                {...register("password", {
                  required: "La contraseña es obligatoria",
                  minLength: { value: 8, message: "Mínimo 8 caracteres" },
                  maxLength: { value: 64, message: "Máximo 64 caracteres" },
                })}
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="mr-3 shrink-0 text-[#A1A1A6] transition hover:text-[#D4FF3A]"
                aria-label={
                  showPassword ? "Ocultar contraseña" : "Mostrar contraseña"
                }
              >
                {showPassword ? <FiEyeOff size={18} /> : <FiEye size={18} />}
              </button>
            </div>

            {errors.password && (
              <p className="mt-1 text-xs text-red-400">
                {errors.password.message}
              </p>
            )}
          </div>
          {/* RECORDAR SESIÓN */}
          <div className="flex items-center gap-2 pt-1">
            <input
              id="remember"
              type="checkbox"
              className="h-3.5 w-3.5 cursor-pointer accent-[#D4FF3A]"
              {...register("remember")}
            />

            <label
              htmlFor="remember"
              className="cursor-pointer text-xs text-[#A1A1A6]"
            >
              Recordar mi sesión
            </label>
          </div>

          {/* BOTONES DE ACCESO Y REGISTRO */}
          <div className="mt-5 flex w-full rounded-full bg-[#171717] p-1">
            {/* ACCEDER: INICIA SESIÓN */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 rounded-full bg-[#D4FF3A] px-3 py-3 text-sm font-bold text-[#0B0B0C] shadow-sm transition duration-300 hover:bg-[#E2FF75] disabled:opacity-60"
              aria-current="page"
            >
              {isSubmitting ? "Ingresando..." : "Acceder"}
            </button>

            {/* CREAR CUENTA */}
            <button
              type="button"
              onClick={handleRegisterClick}
              className="flex-1 rounded-full px-3 py-3 text-sm font-semibold text-[#A1A1A6] transition duration-300 hover:bg-[#252525] hover:text-white"
            >
              Crear cuenta
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default LoginModal;
