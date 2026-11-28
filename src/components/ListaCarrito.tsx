interface ListaCarritoProps {
  productos: [];
  onCambiarCantidad: (id: string, cantidad: number) => void;
  onEliminar: (id: string) => void;
  onVaciar: () => void;
}

export default function ListaCarrito() {


  return (
    <div className="rounded-[20px] bg-blanco px-4 py-4.5 md:px-5 md:pt-5">
      {/* Encabezado de la tabla (solo desde tablet) */}
      <div className="hidden items-center gap-x-3 border-b border-borde pb-3 md:grid md:grid-cols-[2.25fr-1.2fr-1fr-1fr-40px] text-[0.56rem] font-extrabold uppercase tracking-[0.14em] text-gris">
        <span>Producto</span>
        <span>Cantidad</span>
        <span>Precio</span>
        <span>Subtotal</span>
        <span />
      </div>



      <div className="flex items-center justify-between pt-4">
        <a href="#" className="inline-flex items-center gap-1.5 text-[0.72rem] font-semibold">
          <i className="bi bi-arrow-left" aria-hidden="true" /> Seguir comprando
        </a>
        <button className="text-[0.72rem] font-semibold text-coral">
          Vaciar carrito
        </button>
      </div>
    </div>
  );
}