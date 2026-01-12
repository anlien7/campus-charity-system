import { Injectable, NotFoundException } from '@nestjs/common'; // 👈 引入 NotFoundException
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { HelpRequest } from './help.entity';
import { ProjectUpdate } from './project-update.entity';

@Injectable()
export class HelpService {
  constructor(
    @InjectRepository(HelpRequest)
    private helpRepository: Repository<HelpRequest>,

    @InjectRepository(ProjectUpdate)
    private updateRepository: Repository<ProjectUpdate>,
  ) {}

  // 1. 创建求助
  async create(data: Partial<HelpRequest>) {
    const newRequest = this.helpRepository.create({
      ...data,
      status: 0, 
    });
    return await this.helpRepository.save(newRequest);
  }

  // 2. 获取列表
  async findAll(status?: number) {
    if (status !== undefined) {
      return await this.helpRepository.find({
        where: { status: Number(status) },
        order: { createdAt: 'DESC' },
      });
    }
    return await this.helpRepository.find({
      order: { createdAt: 'DESC' },
    });
  }

  // 3. 审核 (Admin)
  async audit(id: number, status: number, txHash?: string) {
    await this.helpRepository.update(id, {
      status,
      txHash: txHash, 
    });
    return this.helpRepository.findOneBy({ id });
  }

  // 4. 发布动态
  async createUpdate(data: any) {
    const newUpdate = this.updateRepository.create({
      projectId: data.projectId,
      title: data.title,
      content: data.content,
      image: data.image || ''
    });
    return await this.updateRepository.save(newUpdate);
  }

  // 5. 获取动态列表
  async findUpdatesByProjectId(projectId: number) {
    return await this.updateRepository.find({
      where: { projectId: Number(projectId) },
      order: { createdAt: 'DESC' }
    });
  }

  // 6. 获取单个详情
  async findOne(id: number) {
    return await this.helpRepository.findOneBy({ id });
  }

  // 👇👇👇【新增：保存证明图片路径】👇👇👇
  async saveProof(projectId: number, index: number, imageUrl: string) {
    // 1. 先查出项目
    const project = await this.helpRepository.findOneBy({ id: projectId });
    if (!project) {
        throw new NotFoundException('求助项目不存在');
    }

    // 2. 初始化数组（如果是第一次上传，或者 proofs 还是 null）
    // 确保 proofs 是一个有 3 个空位的数组，防止数组越界或 null 报错
    if (!project.proofs || !Array.isArray(project.proofs)) {
      project.proofs = ['', '', '']; 
    }

    // 3. 更新对应位置的图片 (index 是 0, 1, 2)
    // 比如上传第一张图，index=0，就只改第一个元素，不影响后面
    project.proofs[index] = imageUrl;

    // 4. 保存回数据库
    // TypeORM 会自动处理数组到 JSON 的转换
    return await this.helpRepository.save(project);
  }
  // 👆👆👆 结束 👆👆👆
}