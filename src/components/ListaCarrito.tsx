import { Link } from "react-router";
import { FiShoppingBag } from "react-icons/fi";
import FilaProductoCarrito from "./FilaProductoCarrito";
import type { ProductoCarrito } from "../datosProductosCarrito/TiposProductoCarrito";

interface ListaCarritoProps {
  productos: ProductoCarrito[];
  onCambiarCantidad: (id: string, cantidad: number) => void;
  onEliminar: (id: string) => void;
  onVaciar: () => void;
}

export default function ListaCarrito({ productos, onCambiarCantidad, onEliminar, onVaciar }: ListaCarritoProps) {
  if (productos.length === 0) {
    return (
      <div className="rounded-[20px] bg-blanco px-4 py-4.5 md:px-5 md:pt-5">
        <div className="py-10 text-center">
          <FiShoppingBag aria-hidden="true" className="mx-auto block text-4xl text-gris" />
          <p className="mb-4.5 mt-2.5 font-titulo text-[1.6rem] uppercase">Tu carrito está vacío</p>
          <Link
            to="/#productos"
            className="inline-flex items-center justify-center gap-1.5 rounded-full bg-lima px-5.5 py-3.25 text-[0.7rem] font-extrabold uppercase tracking-[0.08em] text-negro transition hover:-translate-y-px hover:brightness-105"
          >
            Ver productos
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-[20px] bg-white px-4 py-4.5 md:px-5 md:pt-5">
      {/* Encabezado de la tabla (solo desde tablet) */}
      <div className="hidden items-center gap-x-3 border-b border-borde pb-3 md:grid md:grid-cols-[2.25fr_1.2fr_1fr_1fr_40px] text-[0.56rem] font-extrabold uppercase tracking-[0.14em] text-gris">
        <span>Producto</span>
        <span>Cantidad</span>
        <span>Precio</span>
        <span>Subtotal</span>
        <span />
      </div>

    {productos.map((producto) => (
        <FilaProductoCarrito
          key={producto.id}
          producto={producto}
          onCambiarCantidad={(cantidad) => onCambiarCantidad(producto.id, cantidad)}
          onEliminar={() => onEliminar(producto.id)}
        />
      ))}


      <div className="flex items-center justify-between pt-4">
        <a href="#" className="inline-flex items-center gap-1.5 text-[0.72rem] font-semibold">
          <i className="bi bi-arrow-left" aria-hidden="true" /> Seguir comprando
        </a>
        <button onClick={onVaciar} className="text-[0.72rem] font-semibold text-coral">
          Vaciar carrito
        </button>
      </div>
    </div>
  );
}