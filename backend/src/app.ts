import Koa from 'koa';
import cors from '@koa/cors';
import helmet from 'koa-helmet';
import bodyParser from 'koa-bodyparser';
import { config } from './config.js';
import { errorHandler } from './errors.js';
import { router } from './routes.js';
import { startScheduler } from './scheduler.js';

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

const isDirectRun = Boolean(process.argv[1]?.endsWith('/src/app.ts') || process.argv[1]?.endsWith('/dist/app.js'));

if (process.env.NODE_ENV !== 'test' && isDirectRun) {
  const app = createApp();
  app.listen(config.port, () => {
    console.log(`吃完就躺后端服务已启动：http://localhost:${config.port}`);
    startScheduler();
  });
}
