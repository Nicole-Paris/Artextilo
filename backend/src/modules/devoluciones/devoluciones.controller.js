import {
  devolucionIdSchema,
  devolucionPayloadSchema,
  devolucionesListQuerySchema,
  devolucionPedidoIdSchema,
} from './devoluciones.schema.js';
import {
  createDevolucion,
  getDevolucionDetalle,
  getResumenDevolucionPedido,
  listDevoluciones,
} from './devoluciones.service.js';
import { ApiError } from '../../lib/ApiError.js';

export async function index(req, res) {
  const query = devolucionesListQuerySchema.parse(req.query);
  const data = await listDevoluciones(query);
  res.json({ data });
}

export async function show(req, res) {
  const id = devolucionIdSchema.parse(req.params.id);
  const data = await getDevolucionDetalle(id);
  res.json({ data });
}

export async function showPedido(req, res) {
  const idPedido = devolucionPedidoIdSchema.parse(req.params.idPedido);
  const data = await getResumenDevolucionPedido(idPedido);
  res.json({ data });
}

export async function store(req, res) {
  const payload = devolucionPayloadSchema.parse(req.body);
  const idEmpleadoSesion = Number(req.user?.id_empleado);
  if (!idEmpleadoSesion) {
    throw ApiError.unauthorized('No se pudo identificar al empleado de la sesión activa.');
  }
  const data = await createDevolucion({
    ...payload,
    id_empleado_autoriza: idEmpleadoSesion,
    id_empleado_procesa: idEmpleadoSesion,
  }, idEmpleadoSesion);
  res.status(201).json({
    data,
    message: 'Devolución registrada correctamente',
  });
}
