import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import {
  FiArrowLeft,
  FiLock,
  FiMail,
  FiCheckCircle,
  FiEye,
  FiEyeOff,
} from "react-icons/fi";
import Swal from "sweetalert2";

import {
  requestPasswordRecovery,
  verifyRecoveryCode,
  resetPassword,
} from "../../service/AuthService.ts";

import logoFullSport from "../../assets/logo-fullsport-animado.svg";

// INTERFACES
interface ForgotPasswordFormInputs {
  email: string;
  codigo: string;
  nuevaPassword: string;
  confirmarPassword: string;
}
interface ForgotPasswordPageProps {
  onBackToLogin: () => void;
}
type RecoveryStep = "email" | "code" | "password" | "success";

const ForgotPasswordPage = ({ onBackToLogin }: ForgotPasswordPageProps) => {
  const [step, setStep] = useState<RecoveryStep>("email");
  const [email, setEmail] = useState("");
  const [tokenRecuperacion, setTokenRecuperacion] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  // Reenvío de código: cuenta regresiva de 60 s entre envíos.
  const [segundosRestantes, setSegundosRestantes] = useState(0);
  const [reenviando, setReenviando] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<ForgotPasswordFormInputs>();

  const passwordValue = watch("nuevaPassword");

  // TEMPORIZADOR DE REENVÍO
  // Corre solo en el paso "code"; al cambiar de paso o desmontar el
  // componente se limpia el interval (evita fugas y ticks fantasma).
  useEffect(() => {
    if (step !== "code" || segundosRestantes <= 0) return;
    const intervalo = setInterval(() => {
      setSegundosRestantes((valor) => Math.max(0, valor - 1));
    }, 1000);
    return () => clearInterval(intervalo);
  }, [step, segundosRestantes]);

  // CONFIGURACIÓN  NOTIFICACIONES
  const mostrarAlerta = async (
    titulo: string,
    texto: string,
    icono: "success" | "error",
  ) => {
    await Swal.fire({
      title: titulo,
      text: texto,
      icon: icono,
      background: "#171717",
      color: "#F4F4F1",
      confirmButtonColor: "#D4FF3A",
      confirmButtonText: "Continuar",
    });
  };

  //sOLICITAR RECUPERACIÓN
  const solicitarRecuperacion = async (data: ForgotPasswordFormInputs) => {
    setIsSubmitting(true);
    try {
      const emailNormalizado = data.email.trim().toLowerCase();

      await requestPasswordRecovery({
        email: emailNormalizado,
      });
      setEmail(emailNormalizado);
      setStep("code");
      setSegundosRestantes(60);
      await mostrarAlerta(
        "Revisá tu correo",
        "Si tu cuenta está habilitada, recibirás un código de recuperación de seis dígitos.",
        "success",
      );
    } catch (error) {
      const mensaje =
        error instanceof Error
          ? error.message
          : "No se pudo solicitar la recuperación";

      await mostrarAlerta("Error", mensaje, "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  // REENVIAR CÓDIGO DE RECUPERACIÓN
  // Reutiliza requestPasswordRecovery (misma solicitud inicial): genera un
  // código nuevo con vigencia de 5 min y lo envía por correo. No se usa
  // /reenviar-codigo, que es exclusivo del registro.
  const reenviarCodigo = async () => {
    if (reenviando || segundosRestantes > 0 || !email) return;
    setReenviando(true);
    try {
      await requestPasswordRecovery({ email });
      setSegundosRestantes(60);
      await mostrarAlerta(
        "Nuevo código solicitado",
        "Si tu cuenta está habilitada, recibirás un nuevo código de recuperación.",
        "success",
      );
    } catch (error) {
      const mensaje =
        error instanceof Error
          ? error.message
          : "No se pudo reenviar el código";

      await mostrarAlerta("Error", mensaje, "error");
    } finally {
      setReenviando(false);
    }
  };

  //VERIFICAR CÓDIGO
  const verificarCodigo = async (data: ForgotPasswordFormInputs) => {
    setIsSubmitting(true);
    try {
      const resultado = await verifyRecoveryCode({
        email,
        codigo: data.codigo.trim(),
      });
      setTokenRecuperacion(resultado.tokenRecuperacion);
      setStep("password");
      await mostrarAlerta(
        "¡Código verificado!",
        "Ahora podés establecer una nueva contraseña.",
        "success",
      );
    } catch (error) {
      const mensaje =
        error instanceof Error
          ? error.message
          : "No se pudo verificar el código";
      await Swal.fire({
        title: "Código incorrecto",
        text: mensaje,
        icon: "error",
        background: "#171717",
        color: "#F4F4F1",
        confirmButtonColor: "#D4FF3A",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  //RESTABLECER CONTRASEÑA
  const restablecerPassword = async (data: ForgotPasswordFormInputs) => {
    setIsSubmitting(true);
    try {
      await resetPassword({
        email,
        tokenRecuperacion,
        nuevaPassword: data.nuevaPassword,
      });
      setTokenRecuperacion("");
      setStep("success");
    
    } catch (error) {
      const mensaje =
        error instanceof Error
          ? error.message
          : "No se pudo restablecer la contraseña";

      await mostrarAlerta("Error al cambiar la contraseña", mensaje, "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  // VOLVER A LA ETAPA ANTERIOR
  const volverAtras = () => {
    if (step === "code") {
      setStep("email");
    } else if (step === "password") {
      setStep("code");
      setTokenRecuperacion("");
    } else {
      onBackToLogin();
    }
  };

  // INFORMACIÓN VISUAL DE LAS ETAPA
  const etapas = {
    email: {
      numero: "01",
      titulo: "¿TE OLVIDASTE?",
      destacado: "TRANQUI.",
      descripcion:
        "En tres pasos volvés a entrenar: pedís el código, lo ingresás y elegís una contraseña nueva.",
      formulario: "TU EMAIL",
      icono: <FiMail size={23} />,
    },

    code: {
      numero: "02",
      titulo: "COMPROBÁ",
      destacado: "TU EMAIL.",
      descripcion:
        "Ya casi estamos. Revisá tu correo e ingresá el código de seis dígitos que te enviamos.",
      formulario: "CÓDIGO DE VERIFICACIÓN",
      icono: <FiMail size={23} />,
    },

    password: {
      numero: "03",
      titulo: "VOLVÉ A",
      destacado: "TOMAR EL CONTROL.",
      descripcion:
        "Elegí una nueva contraseña segura y preparate para volver a ingresar a FULL SPORT.",
      formulario: "NUEVA CONTRASEÑA",
      icono: <FiLock size={23} />,
    },

    success: {
      numero: "03",
      titulo: "OBJETIVO",
      destacado: "CUMPLIDO.",
      descripcion:
        "Tu cuenta está lista para que vuelvas a disfrutar de FULL SPORT.",
      formulario: "RECUPERACIÓN COMPLETADA",
      icono: <FiCheckCircle size={23} />,
    },
  };

  const informacion = etapas[step];

  const numeroEtapa = step === "email" ? 1 : step === "code" ? 2 : 3;

  const inputClass =
    "w-full rounded-lg border border-[#303030] bg-[#171717] px-4 py-3 text-sm text-hueso outline-none transition placeholder:text-[#77777D] focus:border-lima";

  const labelClass = "mb-2 block text-sm font-semibold text-hueso";

  const buttonClass =
    "w-full rounded-full bg-lima px-5 py-3.5 text-sm font-bold uppercase text-negro transition hover:bg-[#E3FF78] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60";

  return (
    <main className="min-h-screen bg-negro px-4 py-4 sm:px-6 lg:flex lg:items-center lg:justify-center lg:py-5">
      <div className="mx-auto grid w-full max-w-6xl items-center gap-6 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10">
        {/*COLUMNA IZQUIERDA */}

        <section className="flex flex-col justify-center">
          {/* ETIQUETA */}
          <p className="mb-5 text-xs font-bold uppercase tracking-[0.2em] text-lima">
            Recuperar contraseña
          </p>

          {/* TÍTULO PRINCIPAL */}
          <h1 className="font-display text-5xl uppercase leading-[0.95] text-blanco sm:text-6xl lg:text-7xl">
            {informacion.titulo}

            <span className="mt-2 block text-lima">
              {informacion.destacado}
            </span>
          </h1>

          {/* DESCRIPCIÓN */}
          <p className="mt-7 max-w-lg text-base leading-relaxed text-gris sm:text-lg">
            {informacion.descripcion}
          </p>

          {/* PROGRESO */}
          <div className="mt-9">
            <div className="mb-3 flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-gris">
              <span>Tu progreso</span>
              <span className="text-lima">{numeroEtapa} de 3</span>
            </div>

            <div className="flex max-w-xs gap-2">
              {[1, 2, 3].map((numero) => (
                <div
                  key={numero}
                  className={`h-1.5 flex-1 rounded-full transition-all duration-300 ${
                    numero <= numeroEtapa ? "bg-lima" : "bg-[#303030]"
                  }`}
                />
              ))}
            </div>
          </div>

          {/* EMAIL DE RECUPERACIÓN */}
          {step !== "email" && step !== "success" && (
            <div className="mt-8 flex items-center gap-3 text-sm text-gris">
              <FiMail className="text-lima" />
              <span className="break-all">{email}</span>
            </div>
          )}
        </section>

        {/*COLUMNA DERECHA*/}
        <section className="w-full">
          <div className="rounded-2xl border border-[#303030] bg-negro p-5 shadow-2xl sm:p-7">
            {/* ENCABEZADO DEL FORMULARIO */}
            <div className="mb-7 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <img
                  src={logoFullSport}
                  alt="FULL SPORT"
                  className="h-auto w-36 object-contain sm:w-44"
                />
              </div>

              <div className="flex h-10 w-10 items-center justify-center rounded-full border border-[#303030] text-lima">
                {informacion.icono}
              </div>
            </div>
            {/* TÍTULO DE ETAPA */}
            <div className="mb-6 border-b border-[#303030] pb-5">
              <p className="font-display text-2xl uppercase text-blanco sm:text-3xl">
                {informacion.numero} · {informacion.formulario}
              </p>

              <p className="mt-2 text-sm text-gris">
                {step === "email" &&
                  "Ingresá el correo electrónico de tu cuenta."}

                {step === "code" &&
                  "Ingresá el código que recibiste por correo."}

                {step === "password" &&
                  "Establecé una contraseña nueva y segura."}

                {step === "success" && "Tu contraseña ya fue actualizada."}
              </p>
            </div>

            {/*ETAPA 1: EMAIL */}

            {step === "email" && (
              <form
                onSubmit={handleSubmit(solicitarRecuperacion)}
                className="space-y-5"
              >
                <div>
                  <label htmlFor="recovery-email" className={labelClass}>
                    Email de tu cuenta
                  </label>

                  <div className="relative">
                    <FiMail
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-gris"
                      size={19}
                    />

                    <input
                      id="recovery-email"
                      type="email"
                      autoComplete="off"
                      placeholder="tu@mail.com"
                      className={`${inputClass} pl-11`}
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
                    <p className="mt-2 text-xs text-coral">
                      {errors.email.message}
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className={buttonClass}
                >
                  {isSubmitting ? "Enviando..." : "Enviar código"}
                </button>
              </form>
            )}

            {/* ==================================
                ETAPA 2: CÓDIGO
            ================================== */}

            {step === "code" && (
              <form
                onSubmit={handleSubmit(verificarCodigo)}
                className="space-y-5"
              >
                <div>
                  <label htmlFor="recovery-code" className={labelClass}>
                    Código de recuperación
                  </label>

                  <input
                    id="recovery-code"
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    placeholder="000000"
                    className={`${inputClass} text-center text-xl tracking-[0.6em]`}
                    {...register("codigo", {
                      required: "El código es obligatorio",
                      pattern: {
                        value: /^\d{6}$/,
                        message: "El código debe contener 6 dígitos",
                      },
                    })}
                  />

                  {errors.codigo && (
                    <p className="mt-2 text-xs text-coral">
                      {errors.codigo.message}
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className={buttonClass}
                >
                  {isSubmitting ? "Verificando..." : "Verificar código"}
                </button>

                <button
                  type="button"
                  onClick={reenviarCodigo}
                  disabled={reenviando || segundosRestantes > 0}
                  className="w-full text-center text-sm font-semibold text-lima transition hover:text-blanco disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {reenviando
                    ? "Enviando..."
                    : segundosRestantes > 0
                      ? `Reenviar código (${segundosRestantes}s)`
                      : "Reenviar código"}
                </button>
              </form>
            )}

            {/* NUEVA CONTRASEÑA*/}

            {step === "password" && (
              <form
                onSubmit={handleSubmit(restablecerPassword)}
                className="space-y-5"
              >
                <div>
                  <label htmlFor="new-password" className={labelClass}>
                    Nueva contraseña
                  </label>

                  <div className="relative">
                    <FiLock
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-gris"
                      size={18}
                    />

                    <input
                      id="new-password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="new-password"
                      placeholder="Ingresá tu nueva contraseña"
                      className={`${inputClass} pl-11 pr-12`}
                      {...register("nuevaPassword", {
                        required: "La nueva contraseña es obligatoria",
                        minLength: {
                          value: 8,
                          message: "Debe tener al menos 8 caracteres",
                        },
                        validate: {
                          mayuscula: (value) =>
                            /[A-Z]/.test(value) ||
                            "Debe contener una mayúscula",

                          minuscula: (value) =>
                            /[a-z]/.test(value) ||
                            "Debe contener una minúscula",

                          numero: (value) =>
                            /[0-9]/.test(value) || "Debe contener un número",

                          especial: (value) =>
                            /[^A-Za-z0-9\s]/.test(value) ||
                            "Debe contener al menos un carácter especial",
                        },
                      })}
                    />

                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-gris transition hover:text-lima"
                      aria-label="Mostrar u ocultar contraseña"
                    >
                      {showPassword ? (
                        <FiEyeOff size={18} />
                      ) : (
                        <FiEye size={18} />
                      )}
                    </button>
                  </div>

                  <p className="mt-2 text-xs text-gris">
                    Mínimo 8 caracteres, una mayúscula, una minúscula, un
                    número y un carácter especial.
                  </p>

                  {errors.nuevaPassword && (
                    <p className="mt-2 text-xs text-coral">
                      {errors.nuevaPassword.message}
                    </p>
                  )}
                </div>

                {/* CONFIRMAR CONTRASEÑA */}
                <div>
                  <label htmlFor="confirm-password" className={labelClass}>
                    Confirmar contraseña
                  </label>

                  <div className="relative">
                    <FiLock
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-gris"
                      size={18}
                    />

                    <input
                      id="confirm-password"
                      type={showConfirmPassword ? "text" : "password"}
                      autoComplete="new-password"
                      placeholder="Repetí tu nueva contraseña"
                      className={`${inputClass} pl-11 pr-12`}
                      {...register("confirmarPassword", {
                        required: "Tenés que confirmar la contraseña",
                        validate: (value) =>
                          value === passwordValue ||
                          "Las contraseñas no coinciden",
                      })}
                    />

                    <button
                      type="button"
                      onClick={() =>
                        setShowConfirmPassword(!showConfirmPassword)
                      }
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-gris transition hover:text-lima"
                      aria-label="Mostrar u ocultar contraseña"
                    >
                      {showConfirmPassword ? (
                        <FiEyeOff size={18} />
                      ) : (
                        <FiEye size={18} />
                      )}
                    </button>
                  </div>

                  {errors.confirmarPassword && (
                    <p className="mt-2 text-xs text-coral">
                      {errors.confirmarPassword.message}
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className={buttonClass}
                >
                  {isSubmitting ? "Guardando..." : "Cambiar contraseña"}
                </button>
              </form>
            )}

            {/* ETAPA FINAL: ÉXITO */}

            {step === "success" && (
              <div className="py-5 text-center">
                <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full border border-lima/30 bg-lima/10">
                  <FiCheckCircle className="text-lima" size={32} />
                </div>

                <h3 className="font-display text-3xl uppercase text-blanco">
                  ¡TODO LISTO!
                </h3>

                <p className="mt-3 text-sm leading-relaxed text-gris">
                  Tu contraseña fue actualizada correctamente. Ya podés ingresar
                  a tu cuenta.
                </p>

                <button
                  type="button"
                  onClick={onBackToLogin}
                  className={`${buttonClass} mt-7`}
                >
                  Ir al inicio de sesión
                </button>
              </div>
            )}

            {/* VOLVER*/}
            {step !== "success" && (
              <button
                type="button"
                onClick={volverAtras}
                disabled={isSubmitting}
                className="mt-7 flex w-full items-center justify-center gap-2 text-sm font-semibold text-gris transition hover:text-lima disabled:opacity-50"
              >
                <FiArrowLeft size={17} />

                {step === "email"
                  ? "Volver a iniciar sesión"
                  : "Volver al paso anterior"}
              </button>
            )}
          </div>
        </section>
      </div>
    </main>
  );
};
export default ForgotPasswordPage;
