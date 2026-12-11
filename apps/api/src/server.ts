import Fastify from 'fastify'
import {APP_NAME} from "@call/shared"
import {env} from './env.js'
import { toolRoutes } from './routes/tools.js';
import {webhookRoutes} from './routes/webhook.js';
import { callRoutes } from "./routes/calls.js";


const app = Fastify({logger: true});

app.get('/health', async() => {    
    return { ok: true, app: APP_NAME, date: new Date().toISOString()}
});

try {
  await app.register(toolRoutes);
  await app.register(webhookRoutes);
  await app.register(callRoutes);
  await app.listen({ port: env.PORT, host: "0.0.0.0" });
} catch (err) {
  app.log.error(err);
  process.exit(1);
}
