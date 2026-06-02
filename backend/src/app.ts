import Koa from 'koa';
import cors from '@koa/cors';
import helmet from 'koa-helmet';
import bodyParser from 'koa-bodyparser';
import { config } from './config.js';
import { errorHandler } from './errors.js';
import { router } from './routes.js';

export function createApp() {
  const app = new Koa();
  app.proxy = true;
  app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
  app.use(cors({ credentials: true }));
  app.use(bodyParser({ jsonLimit: '2mb', formLimit: '2mb' }));
  app.use(errorHandler);
  app.use(router.routes());
  app.use(router.allowedMethods());
  return app;
}

if (process.env.NODE_ENV !== 'test') {
  const app = createApp();
  app.listen(config.port, () => {
    console.log(`吃了别躺后端服务已启动：http://localhost:${config.port}`);
  });
}
