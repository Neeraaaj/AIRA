import Fastify from 'fastify'
import {APP_NAME} from "@call/shared"
import {env} from './env.js'

const app = Fastify({logger: true});

app.get('/health', async() => {    
    return { ok: true, app: APP_NAME, date: new Date().toISOString()}
});

try {
  await app.listen({ port: env.PORT, host: "0.0.0.0" });
} catch (err) {
  app.log.error(err);
  process.exit(1);
}
