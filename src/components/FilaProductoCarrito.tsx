import { useState } from 'react';
import { STOCK_BAJO } from '../datosProductosCarrito/ProductoCarrito';
import type { ProductoCarrito } from '../datosProductosCarrito/TiposProductoCarrito';
import { FaTrash } from 'react-icons/fa';
import { FiPackage } from 'react-icons/fi';

const precioARS = new Intl.NumberFormat('es-AR', {
  style: 'currency',
  currency: 'ARS',
  maximumFractionDigits: 0,
});

interface FilaProductoProps {
  producto: ProductoCarrito;
  onCambiarCantidad: (cantidad: number) => void;
  onEliminar: () => void;
}

// En mobile es una tarjeta (2 columnas); desde tablet es una fila de la tabla
export default function FilaProductoCarrito({ producto, onCambiarCantidad, onEliminar }: FilaProductoProps) {
  const { nombre, categoria, precio, cantidad, stock, imagen } = producto;
  const [imagenRota, setImagenRota] = useState(false);
  const stockBajo = stock <= STOCK_BAJO;
  const botonCantidad =
    'h-full w-7.5 text-[0.9rem] text-negro disabled:cursor-not-allowed disabled:text-[#c4c4c6]';

  return (
    <div
      className={`grid grid-cols-[1fr_auto] items-center gap-x-3 gap-y-2.5 border-b border-borde py-4 md:gap-y-0 md:grid-cols-[2.25fr_1.2fr_1fr_1fr_40px]`}
    >
      {/* Producto */}
      <div className="col-start-1 row-start-1 flex min-w-0 items-center gap-3 md:col-start-auto md:row-start-auto">
        <div className="grid size-12 shrink-0 place-items-center overflow-hidden rounded-lg bg-hueso text-gris">
          {imagen && !imagenRota ? (
            <img
              src={imagen}
              alt={nombre}
              loading="lazy"
              className="size-full object-cover"
              onError={() => setImagenRota(true)}
            />
          ) : (
            <FiPackage aria-hidden="true" className="size-5" />
          )}
        </div>
        <div className="min-w-0">
          <div className={`mb-0.5 text-[0.56rem] fonr-extrabold uppercase tracking-[0.14rem] text-gris`}>{categoria}</div>
          <div className="text-[0.82rem] font-semibold leading-tight">{nombre}</div>
          <div
            className={`mt-0.5 flex items-center gap-1 text-[0.62rem] font-semibold before:size-1.5 before:rounded-full before:bg-current ${
              stockBajo ? 'text-coral' : 'text-stock'
            }`}
          >
            {stockBajo ? `Quedan ${stock}` : 'En stock'}
          </div>
        </div>
      </div>

      {/* Cantidad */}
      <div className="col-start-1 row-start-2 md:col-start-auto md:row-start-auto">
        <div className="inline-flex h-8 items-center rounded-full border border-borde">
          <button
            onClick={() => onCambiarCantidad(cantidad - 1)}
            disabled={cantidad <= 1}
            aria-label={`Restar una unidad de ${nombre}`}
            className={botonCantidad}
          >
            −
          </button>
          <span aria-live="polite" className="min-w-5 text-center text-[0.82rem] font-extrabold">
            {cantidad}
          </span>
          <button
            onClick={() => onCambiarCantidad(cantidad + 1)}
            disabled={cantidad >= stock}
            aria-label={`Sumar una unidad de ${nombre}`}
            className={botonCantidad}
          >
            +
          </button>
        </div>
      </div>

      {/* Precio unitario */}
      <div className="col-start-1 row-start-3 text-[0.75rem] text-gris md:col-start-auto md:row-start-auto">
        <span className="mr-1.5 text-[0.62rem] md:hidden">Precio</span>
        {precioARS.format(precio)}
      </div>

      {/* Subtotal */}
      <div className="col-start-2 row-span-2 row-start-2 self-center text-right font-titulo text-[1.35rem] md:col-start-auto md:row-span-1 md:row-start-auto md:text-left md:text-[1.15rem]">
        <span className={`mb-0.5 block font-sans md:hidden text-[0.56rem] fonr-extrabold uppercase tracking-[0.14rem] text-gris`}>Subtotal</span>
        {precioARS.format(precio * cantidad)}
      </div>

      {/* Eliminar */}
      <button
        onClick={onEliminar}
        aria-label={`Eliminar ${nombre}`}
        className="col-start-2 row-start-1 grid size-[30px] place-items-center self-start justify-self-end rounded-full border border-borde text-negro opacity-75 transition hover:border-coral hover:text-coral hover:opacity-100 md:col-start-auto md:row-start-auto md:self-center"
      >
        <FaTrash size={15} />
      </button>
    </div>
  );
}