import type { DetalleOrden, EstadoPago } from '../interfaces/EstadoCompra';

// Datos de ejemplo mientras el backend no exponga el detalle de la orden.
// Cuando exista un GET /orden/:id, este objeto se reemplaza por la respuesta real.
export const ORDEN_DEMO: DetalleOrden = {
  numeroOrden: '#FS-000123',
  cantidadProductos: 4,
  envio: 'a domicilio',
  total: 100300,
};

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

// El número de orden sale de external_reference. Si no viene, se usa el
// payment_id o el dato de ejemplo para que la pantalla siempre tenga contexto.
export const leerDetalleDesdeUrl = (parametros: URLSearchParams): DetalleOrden => {
  const referencia = parametros.get('external_reference')?.trim();
  const pago = parametros.get('payment_id')?.trim();
  const numeroOrden = referencia || (pago ? `#${pago}` : ORDEN_DEMO.numeroOrden);

  return { ...ORDEN_DEMO, numeroOrden };
};
