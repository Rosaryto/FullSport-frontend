import EstadoPago from './EstadoPago';

interface PagoExitosoProps {
  onOpenLogin?: () => void;
}

const PagoExitoso = ({ onOpenLogin }: PagoExitosoProps) => (
  <EstadoPago estado="aprobado" onOpenLogin={onOpenLogin} />
);

export default PagoExitoso;
