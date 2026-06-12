import Fastify, { FastifyInstance, FastifyServerOptions } from 'fastify';
import { serializerCompiler, validatorCompiler, ZodTypeProvider } from 'fastify-type-provider-zod';
import { healthcheckRoutes } from './controllers/healthcheck.controller';
import { stockRoutes } from './controllers/stock.controller';
import { pizzaRoutes } from './controllers/pizza.controller';
import { startExpirationJob, stopExpirationJob } from './jobs/expiration.job';

export function buildApp(opts: FastifyServerOptions = {}): FastifyInstance {
  const app = Fastify(opts).withTypeProvider<ZodTypeProvider>();

  app.setValidatorCompiler(validatorCompiler);
  app.setSerializerCompiler(serializerCompiler);

  app.register(healthcheckRoutes);
  app.register(stockRoutes);
  app.register(pizzaRoutes);

  if (process.env.NODE_ENV !== 'test') {
    app.addHook('onReady', async () => {
      await startExpirationJob();
    });

    app.addHook('onClose', async () => {
      await stopExpirationJob();
    });
  }

  return app;
}
