import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn } from 'typeorm';


@Entity('help_requests') // 数据库里的表名
export class HelpRequest {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  title: string;

  @Column('decimal', { precision: 10, scale: 4 }) // 存储金额，保留4位小数
  target_amount: number;

  @Column('json', { nullable: true })
  proofs: string[];

  @Column('text')
  description: string;

  @Column({ name: 'ipfs_cid' }) // 映射到数据库的 ipfs_cid 字段
  ipfsCid: string;

  @Column({ default: 0 }) 
  status: number;

// 1. txHash 字段
  @Column({ type: 'varchar', name: 'tx_hash', nullable: true }) 
  txHash: string | null; 

  // 2. userWallet 字段 (为了防止它也报错，建议一起改了)
  @Column({ type: 'varchar', name: 'user_wallet', nullable: true })
  userWallet: string | null;

// ... 后面的代码 ...

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}