import type { Producto } from '../interfaces/Producto';
import mancuerna from '../assets/destacados/mancuerna-hexagonal-5kg.webp';
import bandasElasticas from '../assets/destacados/bandas-elasticas.webp';
import conjuntoTopCalza from '../assets/destacados/conjunto-top-calza-verde.webp';
import colchoneta from '../assets/destacados/colchoneta-yoga.webp';

// P02 · Productos de prueba para el slider del inicio.
// Tienen la misma forma que los productos del backend (interfaz Producto).
// Cuando las rutas de productos (B03) estén en dev, se reemplazan por listarProductos.
export const productosDestacados: Producto[] = [
  {
    _id: '1',
    nombre: 'Mancuerna hexagonal 5 kg',
    descripcion: 'Mancuerna de goma con agarre de acero antideslizante.',
    categoria: 'Pesas y mancuernas',
    precio: 38900,
    stock: 3,
    destacado: true,
    imagen: mancuerna,
  },
  {
    _id: '2',
    nombre: 'Set de bandas elásticas',
    descripcion: 'Cinco bandas, de muy suave a muy fuerte.',
    categoria: 'Elásticos y bandas',
    precio: 18000,
    stock: 15,
    destacado: true,
    imagen: bandasElasticas,
  },
  {
    _id: '3',
    nombre: 'Conjunto top y calza',
    descripcion: 'Top deportivo y calza de tiro alto, de secado rápido.',
    categoria: 'Ropa deportiva',
    precio: 45900,
    stock: 2,
    destacado: true,
    imagen: conjuntoTopCalza,
  },
  {
    _id: '4',
    nombre: 'Colchoneta de yoga',
    descripcion: 'Colchoneta antideslizante de 6 mm, fácil de enrollar.',
    categoria: 'Entrenamiento',
    precio: 22500,
    stock: 12,
    destacado: true,
    imagen: colchoneta,
  },
];
