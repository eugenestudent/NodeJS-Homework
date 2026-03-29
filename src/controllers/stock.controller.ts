import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { ingridientsShipmentSchema } from '../schemas/stock.schema';
import { ShipmentService } from '../services/shipment.service';

const shipmentService = new ShipmentService();

export async function handleShipment(request: FastifyRequest, reply: FastifyReply) {
  const result = await shipmentService.receiveShipment(request.body);
  return result;
}

export async function stockRoutes(app: FastifyInstance) {
  app.post(
    '/stock/shipment',
    {
      schema: {
        body: ingridientsShipmentSchema,
      },
    },
    handleShipment
  );
}