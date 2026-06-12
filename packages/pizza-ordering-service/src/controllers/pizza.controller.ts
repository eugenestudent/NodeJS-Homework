import { buildFastifyRoute } from '@lokalise/fastify-api-contracts';
import { 
  pizzaCompletedContract, 
  pizzaOrderReadyContract, 
  pizzaIngredientAvailabilityContract 
} from '@pizza/api-contracts';
import { FastifyInstance } from 'fastify';
import { OrderRepository } from '../repositories/order.repository';
import { scheduleStaleOrderCheck } from '../jobs/stale-order.job';

export const handlePizzaCompleted = buildFastifyRoute(
  pizzaCompletedContract,
  async (request, reply) => {
    const { pizzas } = request.body;

    request.log.info({ pizzas }, 'Received completed pizzas');

    return reply.status(200).send({ success: true });
  },
);

export const handlePizzaReady = buildFastifyRoute(
  pizzaOrderReadyContract,
  async (request, reply) => {
    const { orderId } = request.params;

    const repo = new OrderRepository();
    await repo.updateOrderStatus(orderId, 'ready');

    request.log.info({ orderId }, 'Pizza order marked as ready');

    return reply.status(200).send({ success: true });
  },
);

export const handleIngredientAvailability = buildFastifyRoute(
  pizzaIngredientAvailabilityContract,
  async (request, reply) => {
    const { ingredients } = request.body;

    const details = ingredients.map((ing) => {
      // Mock availability: unavailable if requested units > 1000
      const isAvailable = ing.units <= 1000;
      return {
        id: ing.id,
        available: isAvailable,
        currentStock: isAvailable ? 2000 : 500,
      };
    });

    const allAvailable = details.every((d) => d.available);

    request.log.info({ ingredients, allAvailable }, 'Checked ingredient availability');

    return reply.status(200).send({
      available: allAvailable,
      details,
    });
  },
);

export async function pizzaRoutes(app: FastifyInstance) {
  app.route(handlePizzaCompleted);
  app.route(handlePizzaReady);
  app.route(handleIngredientAvailability);

  app.post('/orders', async (request, reply) => {
    const { orderId } = request.body as { orderId: string };
    const repo = new OrderRepository();
    await repo.createOrder(orderId);
    await scheduleStaleOrderCheck(orderId);
    return reply.status(200).send({ success: true });
  });
}
