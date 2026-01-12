import { Controller, Post, UseInterceptors, UploadedFile, Body } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { UploadService } from './upload.service';

@Controller('upload')
export class UploadController {
  constructor(private readonly uploadService: UploadService) {}

  // 接口 1: 上传单张图片
  // POST http://localhost:3000/upload/image
  @Post('image')
  @UseInterceptors(FileInterceptor('file')) // 拦截名为 'file' 的字段
  async uploadImage(@UploadedFile() file: Express.Multer.File) {
    return this.uploadService.uploadFile(file);
  }

  // 接口 2: 上传元数据 JSON (标题、描述、图片CID)
  // POST http://localhost:3000/upload/metadata
  @Post('metadata')
  async uploadMetadata(@Body() body: any) {
    return this.uploadService.uploadJSON(body);
  }
}