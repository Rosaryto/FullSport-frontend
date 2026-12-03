interface Props {
  titulo: string;
  valor: number;
  colorValor?: string;
  oscura?: boolean;
}

// Tarjetita con un número del resumen (Productos, Categorías, Sin stock, Destacados)
const TarjetaResumen = ({ titulo, valor, colorValor = 'text-negro', oscura = false }: Props) => {
  return (
    <article className={`rounded-2xl p-5 ${oscura ? 'bg-negro text-white' : 'bg-white text-negro'}`}>
      <p className="text-sm font-semibold">{titulo}</p>
      <p className={`font-titulo text-4xl ${colorValor}`}>{valor}</p>
    </article>
  );
};

export default TarjetaResumen;
