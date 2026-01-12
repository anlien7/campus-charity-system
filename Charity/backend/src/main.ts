import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { join } from 'path'; // 👈 引入 join
import { NestExpressApplication } from '@nestjs/platform-express'; // 👈 引入类型

async function bootstrap() {
  // 👇 改成 NestExpressApplication，以便使用 useStaticAssets
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  
  app.enableCors();

  // 👇👇👇 关键：把 /uploads 路径映射到本地文件夹 👇👇👇
  app.useStaticAssets(join(__dirname, '..', 'uploads'), {
    prefix: '/uploads/', 
  });

  await app.listen(3000);
}
bootstrap();