import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { ingridientsShipmentSchema } from '../schemas/stock.schema';
import { ShipmentService } from '../services/shipment.service';

const shipmentService = new ShipmentService();

export async function handleShipment(request: FastifyRequest, reply: FastifyReply) {
  try {
    const data = request.body as any;
    const result = await shipmentService.registerShipment(data.targetWarehouse, data.ingredients);
    return { success: true, shipments: result };
  } catch (error: any) {
    return reply.status(400).send({ success: false, message: error.message });
  }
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
