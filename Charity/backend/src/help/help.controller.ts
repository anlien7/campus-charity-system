// backend/src/help/help.controller.ts

// 👇 1. 引入必要的包 (注意 UploadedFile, UseInterceptors 等)
import { Controller, Get, Post, Body, Param, Query, UseInterceptors, UploadedFile } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { HelpService } from './help.service';

@Controller('help')
export class HelpController {
  constructor(private readonly helpService: HelpService) {}

  // 1. 发起求助
  @Post()
  async create(@Body() body: any) {
    return await this.helpService.create(body);
  }

  // 2. 获取求助列表
  @Get('list')
  async findAll(@Query('status') status?: string) {
    return await this.helpService.findAll(status ? +status : undefined);
  }

  // 3. 发布动态
  @Post('update')
  async createUpdate(@Body() body: any) {
    console.log('收到动态发布请求:', body);
    return await this.helpService.createUpdate(body);
  }

  // 4. 获取动态时间轴
  @Get('updates')
  async getUpdates(@Query('projectId') projectId: string) {
    return await this.helpService.findUpdatesByProjectId(+projectId);
  }

  // 5. 获取单个详情
  @Get(':id')
  async findOne(@Param('id') id: string) {
    console.log("正在查询详情 ID:", id);
    return await this.helpService.findOne(+id);
  }

  // 👇👇👇【新增：上传证明图片接口】👇👇👇
  @Post('upload-proof')
  @UseInterceptors(FileInterceptor('file', {
    // 配置存储位置
    storage: diskStorage({
      destination: './uploads', // 存到根目录 uploads 文件夹
      filename: (req, file, callback) => {
        // 生成唯一文件名: file-时间戳-随机数.jpg
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
        const ext = extname(file.originalname);
        callback(null, `${file.fieldname}-${uniqueSuffix}${ext}`);
      },
    }),
  }))
  async uploadProof(@UploadedFile() file: Express.Multer.File, @Body() body: any) {
    console.log("收到文件上传请求:", file?.filename);
    
    if (!file) return { error: '文件上传失败' };

    // 1. 生成图片访问 URL (注意端口要和你后端运行端口一致，通常是 3000)
    const imageUrl = `http://localhost:3000/uploads/${file.filename}`;

    // 2. 调用 Service 更新数据库
    await this.helpService.saveProof(+body.projectId, +body.index, imageUrl);

    // 3. 返回给前端
    return { url: imageUrl };
  }
  // 👆👆👆 结束 👆👆👆
}