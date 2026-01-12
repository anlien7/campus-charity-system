import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn } from 'typeorm';

@Entity('project_updates') // 👈 最好显式指定表名，防止 TypeORM 乱猜
export class ProjectUpdate {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'project_id' }) 
  projectId: number;

  @Column()
  title: string;

  @Column('text')
  content: string;

  @Column({ nullable: true })
  image: string;

  @CreateDateColumn({ name: 'created_at' }) // 👈 顺便把创建时间也对应上，防止以后报错
  createdAt: Date;
}