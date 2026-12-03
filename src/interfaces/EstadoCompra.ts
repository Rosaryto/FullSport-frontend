export type EstadoPago = 'aprobado' | 'pendiente' | 'rechazado';

export interface DetalleOrden {
  numeroOrden: string;
  cantidadProductos: number;
  envio: string;
  total: number;
}
