import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { ConfigService } from '@nestjs/config';
import { AppModule } from './app.module';
import { setupApp } from './bootstrap';

async function bootstrap() {
  // rawBody: 微信支付回调验签需要原始请求体
  const app = await NestFactory.create(AppModule, { rawBody: true });
  setupApp(app);
  const config = app.get(ConfigService);

  if (config.get('env') !== 'production') {
    // Swagger UI 静态资源来自 node_modules，本地提供，不依赖境外 CDN
    const doc = SwaggerModule.createDocument(app, new DocumentBuilder().setTitle('组局平台 API').addBearerAuth().build());
    SwaggerModule.setup('api/docs', app, doc);
  }
  const port = config.get<number>('port')!;
  await app.listen(port);
  console.log(`🍸 组局平台后端已启动 http://localhost:${port}/api  文档 http://localhost:${port}/api/docs`);
}
bootstrap();
