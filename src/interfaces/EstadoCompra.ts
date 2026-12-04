export type EstadoPago = 'aprobado' | 'pendiente' | 'rechazado';

export type EstadoOrden = 'pendiente' | 'aprobado' | 'rechazado' | 'cancelado';

export type TipoEnvioOrden = 'domicilio' | 'retiro';

export interface ItemOrden {
  _id?: string;
  nombre: string;
  precioUnitario: number;
  cantidad: number;
  imagen?: string;
}

export interface OrdenBackend {
  _id: string;
  items: ItemOrden[];
  subtotal: number;
  costoEnvio: number;
  montoTotal: number;
  tipoEnvio: TipoEnvioOrden;
  estado: EstadoOrden;
  createdAt?: string;
}

export interface DetalleOrden {
  numeroOrden: string;
  cantidadProductos: number;
  envio: string;
  total: number;
  estado: EstadoOrden;
  items: ItemOrden[];
}
