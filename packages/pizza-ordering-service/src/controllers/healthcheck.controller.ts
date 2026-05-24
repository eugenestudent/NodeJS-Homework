import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';

export async function healthCheck(request: FastifyRequest, reply: FastifyReply) {
  return 'OK';
}

export async function healthcheckRoutes(app: FastifyInstance) {
  app.get('/health', healthCheck);
}
