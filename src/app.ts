import Fastify, { FastifyInstance, FastifyServerOptions } from 'fastify';
import { serializerCompiler, validatorCompiler, ZodTypeProvider } from 'fastify-type-provider-zod';
import { healthcheckRoutes } from './controllers/healthcheck.controller';
import { stockRoutes } from './controllers/stock.controller';

export function buildApp(opts: FastifyServerOptions = {}): FastifyInstance {
  const app = Fastify(opts).withTypeProvider<ZodTypeProvider>();

  app.setValidatorCompiler(validatorCompiler);
  app.setSerializerCompiler(serializerCompiler);

  app.register(healthcheckRoutes);
  app.register(stockRoutes);

  return app;
}
