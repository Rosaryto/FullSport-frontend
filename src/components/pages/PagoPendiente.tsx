import EstadoPago from './EstadoPago';

interface PagoPendienteProps {
  onOpenLogin?: () => void;
}

const PagoPendiente = ({ onOpenLogin }: PagoPendienteProps) => (
  <EstadoPago estado="pendiente" onOpenLogin={onOpenLogin} />
);

export default PagoPendiente;
