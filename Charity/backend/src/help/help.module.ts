import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { HelpController } from './help.controller';
import { HelpService } from './help.service';
import { HelpRequest } from './help.entity';
import { ProjectUpdate } from './project-update.entity';

@Module({
  imports: [TypeOrmModule.forFeature([HelpRequest, ProjectUpdate])], // 注册数据库实体
  controllers: [HelpController],
  providers: [HelpService],
})
export class HelpModule {}