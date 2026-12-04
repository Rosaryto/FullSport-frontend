import { useEffect } from "react";
import { SiMercadopago } from "react-icons/si";
import logoFS from "../../assets/logo-fs.svg";

interface PantallaRedireccionPagoProps {
  url?: string | null;
}

// Pantalla que se muestra mientras se crea la orden de Mercado Pago y se
// redirige al checkout externo. La URL se habilita como enlace manual por si
// el navegador bloquea la redirección automática.

const PantallaRedireccionPago = ({ url }: PantallaRedireccionPagoProps) => {
  useEffect(() => {
    const overflowOriginal = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = overflowOriginal;
    };
  }, []);

  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      className="fixed inset-0 z-[200] flex min-h-screen flex-col items-center justify-center bg-negro px-6 py-10 text-center text-blanco"
    >
      <img src={logoFS} alt="FullSport" className="w-40 sm:w-48" />

      <h1 className="mt-8 font-titulo text-[clamp(2rem,7vw,3.6rem)] font-normal uppercase leading-none text-hueso">
        Te llevamos a
      </h1>

      <div className="mt-4 flex items-center justify-center gap-3">
        <SiMercadopago
          className="size-12 shrink-0 text-blanco sm:size-14"
          aria-hidden="true"
        />
        <span className="flex flex-col text-left font-semibold leading-[0.9] text-blanco">
          <span className="text-[1.7rem] lowercase tracking-tight sm:text-[2rem]">
            mercado
          </span>
          <span className="text-[1.7rem] lowercase tracking-tight sm:text-[2rem]">
            pago
          </span>
        </span>
      </div>

      <div className="mt-8 h-0.5 w-56 overflow-hidden rounded-full bg-borde-oscuro sm:w-64">
        <div className="barra-carga-relleno h-full w-1/4 rounded-full bg-[#009EE3]" />
      </div>

      <p className="mt-8 max-w-md text-xs leading-relaxed text-gris sm:text-sm">
        Estamos creando tu orden de pago. En unos segundos se abre el checkout
        de Mercado Pago. No cierres esta ventana.
      </p>

      {url && (
        <a
          href={url}
          rel="noreferrer"
          className="mt-4 text-xs text-gris underline-offset-4 transition hover:text-blanco sm:text-sm"
        >
          ¿No te redirigió?{" "}
          <strong className="font-extrabold text-lima">Tocá acá</strong>
        </a>
      )}
    </div>
  );
};

export default PantallaRedireccionPago;
