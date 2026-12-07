import { useEffect, useRef, useState } from "react";
import Swal from "sweetalert2";
import Portada from "../PortadaCarrito";
import PantallaRedireccionPago from "../shared/PantallaRedireccionPago";
import ListaCarrito from "../ListaCarrito";
import {
  ENVIO_GRATIS_DESDE,
  COSTO_ENVIO,
} from "../../datosProductosCarrito/ProductoCarrito";
import type {
  CampoEnvio,
  CarritoBackend,
  DatosEnvio as Datos,
  ProductoCarrito,
  TipoEnvio,
} from "../../datosProductosCarrito/TiposProductoCarrito";
import DatosEnvio from "../DatosEnviosCarrito";
import Resumen from "../ResumenCarrito";
import {
  agregarAlCarrito,
  crearOrdenPago,
  eliminarProductoCarrito,
  obtenerCarrito,
  restarUnidadCarrito,
  vaciarCarrito,
} from "../../helpers/queries";
import {
  REGLAS_ENVIO,
  validarDatosEnvio,
} from "../../helpers/validarDatosEnvio";
import { useAuth } from "../../context/AuthContext";
import { useAppContext } from "../../context/AppContext";

const totalUnidades = (productos: ProductoCarrito[]): number =>
  productos.reduce((total, producto) => total + producto.cantidad, 0);

const mapearCarrito = (carrito: CarritoBackend): ProductoCarrito[] =>
  (carrito?.items ?? []).flatMap(({ producto, cantidad }) => {
    if (!producto) return [];

    const categoria =
      typeof producto.categoria === "string"
        ? producto.categoria
        : producto.categoria?.nombre ?? "Sin categoría";

    return [
      {
        id: producto._id,
        categoria,
        nombre: producto.nombre,
        precio: producto.precio,
        cantidad,
        stock: producto.stock ?? 0,
        imagen: producto.imagen ?? "",
        fondo: "#E4ECE4",
      },
    ];
  });

const Carrito = () => {
  const { isAuthenticated } = useAuth();
  const { setCantidadCarrito } = useAppContext();

  const [productos, setProductos] = useState<ProductoCarrito[]>([]);
  const [tipoEnvio, setTipoEnvio] = useState<TipoEnvio>("domicilio");
  const [datosEnvio, setDatosEnvio] = useState<Partial<Datos>>({});
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [procesandoPago, setProcesandoPago] = useState(false);
  const [pagoIniciado, setPagoIniciado] = useState(false);
  const [redirigiendo, setRedirigiendo] = useState(false);
  const [checkoutUrl, setCheckoutUrl] = useState<string | null>(null);
  const temporizadorRedireccion = useRef<number | null>(null);

  const cantidadProductos = totalUnidades(productos);
  const subtotal = productos.reduce(
    (total, p) => total + p.precio * p.cantidad,
    0,
  );
  const costoEnvio =
    tipoEnvio === "retiro" || subtotal >= ENVIO_GRATIS_DESDE || subtotal === 0
      ? 0
      : COSTO_ENVIO;

  const envioCompleto =
    cantidadProductos > 0 &&
    Object.keys(validarDatosEnvio(datosEnvio, tipoEnvio)).length === 0;
  const pasosCompletados = [
    cantidadProductos > 0,
    envioCompleto,
    pagoIniciado,
  ];

  useEffect(() => {
    const cargar = async () => {
      if (!isAuthenticated) {
        setProductos([]);
        setCantidadCarrito(0);
        setError("");
        setCargando(false);
        return;
      }

      setCargando(true);
      setError("");

      const respuesta = await obtenerCarrito();
      if (!respuesta) {
        setError("No se pudo conectar con el servidor. Intentá de nuevo.");
        setCargando(false);
        return;
      }

      if (respuesta.status === 401) {
        setError("Iniciá sesión para ver tu carrito.");
        setCargando(false);
        return;
      }

      if (!respuesta.ok) {
        setError("No se pudo cargar el carrito.");
        setCargando(false);
        return;
      }

      const datos: CarritoBackend = await respuesta.json();
      const mapeados = mapearCarrito(datos);
      setProductos(mapeados);
      setCantidadCarrito(totalUnidades(mapeados));
      setCargando(false);
    };

    void cargar();
  }, [isAuthenticated, setCantidadCarrito]);

  useEffect(
    () => () => {
      if (temporizadorRedireccion.current !== null) {
        window.clearTimeout(temporizadorRedireccion.current);
      }
    },
    [],
  );

  const cancelarRedireccion = () => {
    setRedirigiendo(false);
    setProcesandoPago(false);
    setPagoIniciado(false);
  };

  const aplicarRespuesta = async (respuesta: Response | undefined) => {
    if (!respuesta) {
      await Swal.fire({
        text: "No se pudo conectar con el servidor.",
        icon: "error",
      });
      return;
    }

    if (respuesta.status === 401) {
      setError("Iniciá sesión para usar el carrito.");
      return;
    }

    const datos = await respuesta.json().catch(() => null);

    if (!respuesta.ok) {
      await Swal.fire({
        text: datos?.mensaje ?? "No se pudo actualizar el carrito.",
        icon: "error",
      });
      return;
    }

    const carrito =
      (datos as { carrito?: CarritoBackend })?.carrito ??
      (datos as CarritoBackend);
    const mapeados = mapearCarrito(carrito);
    setProductos(mapeados);
    setCantidadCarrito(totalUnidades(mapeados));
  };

  const cambiarCantidad = async (
    id: string,
    cantidad: number,
  ): Promise<void> => {
    const producto = productos.find((p) => p.id === id);
    if (!producto) return;

    const destino = Math.min(Math.max(cantidad, 1), producto.stock);
    if (destino === producto.cantidad) return;

    if (destino > producto.cantidad) {
      await aplicarRespuesta(
        await agregarAlCarrito(id, destino - producto.cantidad),
      );
      return;
    }

    const veces = producto.cantidad - destino;
    for (let i = 0; i < veces; i += 1) {
      const respuesta = await restarUnidadCarrito(id);
      if (i === veces - 1) {
        await aplicarRespuesta(respuesta);
      } else if (!respuesta?.ok) {
        await aplicarRespuesta(respuesta);
        return;
      }
    }
  };

  const eliminarProducto = async (id: string): Promise<void> => {
    await aplicarRespuesta(await eliminarProductoCarrito(id));
  };

  const vaciar = async (): Promise<void> => {
    await aplicarRespuesta(await vaciarCarrito());
  };

  const cambiarDatoEnvio = (campo: CampoEnvio, valor: string): void => {
    setDatosEnvio((actuales) => ({ ...actuales, [campo]: valor }));
  };

  const pagar = async (): Promise<void> => {
    if (productos.length === 0 || procesandoPago) return;

    setPagoIniciado(false);

    if (!isAuthenticated) {
      await Swal.fire({
        text: "Iniciá sesión para pagar tu compra.",
        icon: "info",
      });
      return;
    }

    const errores = validarDatosEnvio(datosEnvio, tipoEnvio);
    const mensajes = Object.entries(errores).map(
      ([campo, mensaje]) =>
        `${REGLAS_ENVIO[campo as CampoEnvio].etiqueta}: ${mensaje}`,
    );

    if (mensajes.length > 0) {
      await Swal.fire({
        title: "Revisá los datos de envío",
        html: mensajes.map((mensaje) => `<p>${mensaje}</p>`).join(""),
        icon: "warning",
      });
      return;
    }

    setPagoIniciado(true);
    setProcesandoPago(true);
    setCheckoutUrl(null);
    setRedirigiendo(true);

    try {
      const respuesta = await crearOrdenPago({ tipoEnvio, datosEnvio });

      if (!respuesta) {
        cancelarRedireccion();
        await Swal.fire({
          text: "No se pudo conectar con el servidor.",
          icon: "error",
        });
        return;
      }

      const datos = await respuesta.json().catch(() => null);

      if (!respuesta.ok) {
        cancelarRedireccion();
        await Swal.fire({
          text: datos?.mensaje ?? "No se pudo iniciar el pago.",
          icon: "error",
        });
        return;
      }

      const urlPago = datos?.checkout_url;

      if (typeof urlPago !== "string" || urlPago === "") {
        cancelarRedireccion();
        await Swal.fire({
          text: "Mercado Pago no devolvió la URL de pago.",
          icon: "error",
        });
        return;
      }

      setCheckoutUrl(urlPago);
      temporizadorRedireccion.current = window.setTimeout(() => {
        window.location.assign(urlPago);
      }, 1200);
    } catch {
      cancelarRedireccion();
      await Swal.fire({
        text: "No se pudo iniciar el pago.",
        icon: "error",
      });
    }
  };

  return (
    <div className="bg-hueso text-negro antialiased">
      {redirigiendo && <PantallaRedireccionPago url={checkoutUrl} />}

      <Portada
        cantidadProductos={cantidadProductos}
        pasosCompletados={pasosCompletados}
      />

      <main className="pb-12.5 pt-5 md:pb-17.5 md:pt-7.5">
        <div className="mx-auto grid w-full max-w-7xl gap-6 px-4 md:px-6 lg:grid-cols-[2fr_1fr] lg:px-16">
          <div className="flex flex-col gap-6">
            {cargando ? (
              <div className="rounded-[20px] bg-white px-4 py-10 text-center text-gris md:px-5">
                Cargando carrito...
              </div>
            ) : (
              <>
                {error && (
                  <p
                    role="alert"
                    className="rounded-[20px] bg-white px-4 py-4 text-sm font-semibold text-coral md:px-5"
                  >
                    {error}
                  </p>
                )}
                <ListaCarrito
                  productos={productos}
                  onCambiarCantidad={cambiarCantidad}
                  onEliminar={eliminarProducto}
                  onVaciar={vaciar}
                />
              </>
            )}
            <DatosEnvio
              tipoEnvio={tipoEnvio}
              onCambiarTipo={setTipoEnvio}
              datos={datosEnvio}
              onCambiarDato={cambiarDatoEnvio}
            />
          </div>
          <div className="lg:sticky lg:top-[135px] lg:self-start">
            <Resumen
              cantidadProductos={cantidadProductos}
              subtotal={subtotal}
              costoEnvio={costoEnvio}
              onPagar={pagar}
              procesando={procesandoPago}
            />
          </div>
        </div>
      </main>
    </div>
  );
};

export default Carrito;
