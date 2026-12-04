import type {
  DetalleOrden,
  EstadoPago,
  OrdenBackend,
} from '../interfaces/EstadoCompra';

const ESTADOS_APROBADO = ['approved', 'aprobado', 'success', 'accredited'];
const ESTADOS_PENDIENTE = ['pending', 'in_process', 'authorized', 'pendiente'];
const ESTADOS_RECHAZADO = [
  'rejected',
  'failure',
  'error',
  'rechazado',
  'cancelled',
  'canceled',
  'refunded',
  'charged_back',
];

const normalizarEstado = (valor: string | null): EstadoPago | null => {
  if (!valor) return null;

  const estado = valor.trim().toLowerCase();
  if (ESTADOS_APROBADO.includes(estado)) return 'aprobado';
  if (ESTADOS_PENDIENTE.includes(estado)) return 'pendiente';
  if (ESTADOS_RECHAZADO.includes(estado)) return 'rechazado';

  return null;
};

// Mercado Pago puede mandar el estado como "status" o "collection_status".
export const estadoDesdeUrl = (parametros: URLSearchParams): EstadoPago | null =>
  normalizarEstado(parametros.get('status')) ??
  normalizarEstado(parametros.get('collection_status'));

export const leerOrdenIdDesdeUrl = (
  parametros: URLSearchParams,
): string | null => {
  const valor =
    parametros.get('orden')?.trim() ||
    parametros.get('external_reference')?.trim();

  if (!valor || !/^[a-f\d]{24}$/i.test(valor)) return null;

  return valor;
};

export const detalleDesdeOrden = (orden: OrdenBackend): DetalleOrden => ({
  numeroOrden: `#${orden._id.slice(-8).toUpperCase()}`,
  cantidadProductos: orden.items.reduce(
    (total, item) => total + item.cantidad,
    0,
  ),
  envio: orden.tipoEnvio === 'retiro' ? 'retiro en el local' : 'a domicilio',
  total: orden.montoTotal,
  estado: orden.estado,
  items: orden.items,
});
