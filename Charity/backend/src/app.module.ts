import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config'; // 引入 ConfigService
import { TypeOrmModule } from '@nestjs/typeorm'; // 👈 必须引入这个来连数据库！
import { UploadModule } from './upload/upload.module';
import { HelpModule } from './help/help.module'; 
import { HelpRequest } from './help/help.entity'; // 引入你的实体，或者使用 autoLoadEntities

@Module({
  imports: [
    // 1. 全局配置 (读取 .env)
    ConfigModule.forRoot({
      isGlobal: true, 
    }),

    // 2. 数据库连接 (PostgreSQL) - 这里是缺失的关键部分！
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        host: 'localhost',           // 数据库地址
        port: 5432,                  // 端口
        username: 'postgres',        // 👈 请确保和你pgAdmin里的用户名一致
        password: '123456',   // 👈 请在这里填你的数据库密码，或者用 configService.get('DB_PASS')
        database: 'campus_charity',      // 👈 你的数据库名字
        entities: [HelpRequest],     // 把你的 HelpRequest 实体注册进来
        // entities: [__dirname + '/**/*.entity{.ts,.js}'], // 或者用这就行自动扫描
        synchronize: true,           // 开发环境设为 true，它会自动帮你建表 (上线要关掉)
        autoLoadEntities: true,
      }),
    }),

    // 3. 业务模块
    UploadModule,
    HelpModule, // 👈 刚才你漏了这行！必须加进去！
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}