import EstadoPago from './EstadoPago';

interface PagoFallidoProps {
  onOpenLogin?: () => void;
}

const PagoFallido = ({ onOpenLogin }: PagoFallidoProps) => (
  <EstadoPago estado="rechazado" onOpenLogin={onOpenLogin} />
);

export default PagoFallido;
