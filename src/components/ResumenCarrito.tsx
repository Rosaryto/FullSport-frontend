import { FiLock } from 'react-icons/fi';
import { SiMercadopago } from 'react-icons/si';

interface ResumenProps {
  cantidadProductos: number;
  subtotal: number;
  costoEnvio: number;
  onPagar?: () => void;
  procesando?: boolean;
}

const precioARS = new Intl.NumberFormat('es-AR', {
  style: 'currency',
  currency: 'ARS',
  maximumFractionDigits: 0,
});

export default function Resumen({
  cantidadProductos,
  subtotal,
  costoEnvio,
  onPagar,
  procesando = false,
}: ResumenProps) {
  const total = subtotal + costoEnvio;
  const vacio = cantidadProductos === 0;
  const fila = 'mb-3 flex justify-between text-[0.75rem] text-[#c9c9cc]';

  return (
    <aside className="rounded-[20px] bg-negro p-5.5 text-white">
      <h2 className={`mb-2.5 font-titulo text-[1.85rem] font-normal uppercase`}>Resumen</h2>

      <div className={fila}>
        <span>Subtotal ({cantidadProductos} {cantidadProductos === 1 ? 'producto' : 'productos'})</span>
        <strong className="font-extrabold text-blanco">{precioARS.format(subtotal)}</strong>
      </div>
      <div className={fila}>
        <span>Envío</span>
        {costoEnvio === 0 ? (
          <strong className="font-extrabold text-lima">Gratis</strong>
        ) : (
          <strong className="font-extrabold text-white">{precioARS.format(costoEnvio)}</strong>
        )}
      </div>

      <div className="mb-3.5 mt-4 flex items-end justify-between border-t border-[#2a2a2c] pt-3.5 text-[0.78rem] font-extrabold">
        <span>Total</span>
        <span className="font-titulo text-[2.3rem] font-normal leading-none text-lima">{precioARS.format(total)}</span>
      </div>

      <button
        type="button"
        onClick={onPagar}
        aria-label="Pagar con Mercado Pago"
        className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#009EE3] px-5.5 py-3.25 text-[0.7rem] font-extrabold uppercase tracking-[0.08em] text-white transition hover:enabled:-translate-y-px hover:enabled:brightness-105 disabled:cursor-not-allowed disabled:opacity-40"
        disabled={vacio || procesando}
      >
        {procesando ? (
          'Procesando...'
        ) : (
          <>
            <span>Pagar con</span>
            <SiMercadopago aria-hidden="true" className="text-[1.1rem]" />
          </>
        )}
      </button>

      <div className="mt-3.5 flex gap-2.5 rounded-[10px] bg-borde-oscuro px-3.5 py-3">
        <FiLock aria-hidden="true" className="shrink-0 text-[0.8rem] text-lima" />
        <p className="text-[0.62rem] leading-[1.6] text-[#c9c9cc]">
          Te llevamos al checkout de Mercado Pago para pagar con tarjeta, dinero en cuenta o
          efectivo. Para comprar tenés que haber iniciado sesión.
        </p>
      </div>
    </aside>
  );
}
