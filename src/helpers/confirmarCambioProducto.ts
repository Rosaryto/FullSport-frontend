import Swal from 'sweetalert2';

export const confirmarCambioProducto = async (titulo: string, accion: string, texto?: string) => {
  const resultado = await Swal.fire<string>({
    titleText: titulo,
    text: texto,
    input: 'password',
    inputLabel: 'Token de administración de productos',
    inputAttributes: { autocomplete: 'off' },
    inputValidator: (valor) => /^\S+$/.test(valor.trim()) ? null : 'Ingresá un token válido',
    showCancelButton: true,
    confirmButtonText: accion,
    cancelButtonText: 'Cancelar',
  });
  return resultado.isConfirmed ? resultado.value?.trim() : undefined;
};
