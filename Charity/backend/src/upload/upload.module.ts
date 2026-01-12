import { Module } from '@nestjs/common';
import { UploadService } from './upload.service';
import { UploadController } from './upload.controller';
import { ConfigModule } from '@nestjs/config'; // 👈 1. 引入 ConfigModule

@Module({
  imports: [ConfigModule], // 👈 2. 在这里注册它
  controllers: [UploadController],
  providers: [UploadService],
})
export class UploadModule {}