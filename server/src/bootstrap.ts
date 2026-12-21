import { INestApplication, ValidationPipe } from '@nestjs/common';
import { AllExceptionsFilter, ResponseInterceptor } from './common/http';

/** main.ts 与 e2e 测试共用的全局设置 */
export function setupApp(app: INestApplication) {
  app.setGlobalPrefix('api');
  app.enableCors();
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
  app.useGlobalInterceptors(new ResponseInterceptor());
  app.useGlobalFilters(new AllExceptionsFilter());
  return app;
}
