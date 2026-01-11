<template>
  <div class="publicity-container">
    
    <section class="stats-board">
      <div class="stat-item">
        <div class="icon-box">💰</div>
        <div class="text-box">
          <span class="label">累计善款 (ETH)</span>
          <span class="value">1,024.58</span>
        </div>
      </div>
      <div class="stat-item">
        <div class="icon-box">❤️</div>
        <div class="text-box">
          <span class="label">爱心笔数</span>
          <span class="value">8,932</span>
        </div>
      </div>
      <div class="stat-item">
        <div class="icon-box">🔗</div>
        <div class="text-box">
          <span class="label">当前区块高度</span>
          <span class="value">#12,405,992</span>
        </div>
      </div>
    </section>

    <section class="search-section">
      <div class="search-box">
        <span class="search-icon">🔍</span>
        <input 
          type="text" 
          v-model="searchQuery" 
          placeholder="输入交易哈希 (0x...) 或 捐赠人姓名查询区块链记录"
        />
        <button class="search-btn">链上查询</button>
      </div>
    </section>

    <section class="record-list">
      <h3 class="section-title">
        <span class="dot"></span> 实时上链记录
      </h3>

      <div class="timeline">
        <div 
          v-for="(item, index) in records" 
          :key="index" 
          class="record-card"
        >
          <div class="time-node">
            <span class="time">{{ item.time }}</span>
            <span class="date">{{ item.date }}</span>
            <div class="line"></div>
          </div>

          <div class="card-body">
            <div class="card-header">
              <span class="donor-name">{{ item.donor }}</span>
              <span class="action">捐赠了</span>
              <span class="project-name">#{{ item.project }}</span>
            </div>

            <div class="card-content">
              <div class="amount-box">
                <span class="amount">{{ item.amount }} ETH</span>
                <span class="cny-hint">≈ ¥{{ (item.amount * 18000).toFixed(0) }}</span>
              </div>
              
              <div class="hash-box">
                <span class="hash-label">TX Hash:</span>
                <span class="hash-code">{{ formatHash(item.hash) }}</span>
                <button class="copy-btn" @click="copyHash(item.hash)">复制</button>
                <a :href="'https://etherscan.io/tx/' + item.hash" target="_blank" class="link-btn">↗ 浏览器查看</a>
              </div>
            </div>

            <div class="card-footer">
              <div class="block-info">
                <span class="block-icon">📦</span>
                <span>Block: {{ item.block }}</span>
              </div>
              <div class="status-badge success">
                ✓ 已上链确认
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

  </div>
</template>

<script setup>
import { ref } from 'vue'

const searchQuery = ref('')

// 模拟的区块链数据
const records = ref([
  {
    date: '2025-12-18',
    time: '14:32:05',
    donor: '爱心人士 (张**)',
    project: '急需手术费：救救患病的孩子',
    amount: 0.5,
    hash: '0x3a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b',
    block: 12405992
  },
  {
    date: '2025-12-18',
    time: '14:28:11',
    donor: '0x88...9A21', // 匿名钱包地址
    project: '山村小学的图书馆计划',
    amount: 0.1,
    hash: '0x1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a2b',
    block: 12405990
  },
  {
    date: '2025-12-18',
    time: '13:55:42',
    donor: '李明',
    project: '大一新生贫困助学金',
    amount: 0.05,
    hash: '0x9f8e7d6c5b4a3f2e1d0c9b8a7f6e5d4c3b2a1f0e9d8c7b6a5f4e3d2c1b0a',
    block: 12405985
  },
  {
    date: '2025-12-18',
    time: '12:10:09',
    donor: 'SoftwareEng...',
    project: '地震灾区紧急物资援助',
    amount: 1.2,
    hash: '0x5d4c3b2a1f0e9d8c7b6a5f4e3d2c1b0a9f8e7d6c5b4a3f2e1d0c9b8a7f6e',
    block: 12405944
  }
])

// 工具函数：截断哈希值
const formatHash = (hash) => {
  return hash.slice(0, 10) + '...' + hash.slice(-10)
}

// 复制功能
const copyHash = (hash) => {
  navigator.clipboard.writeText(hash)
  alert('交易哈希已复制到剪贴板！\n可前往 Etherscan 进行验证。')
}
</script>

<style scoped>
.publicity-container {
  width: 100%;
  min-height: 100vh;
  background-color: #f9f9f9;
  padding: 40px 20px;
  display: flex;
  flex-direction: column;
  align-items: center;
}

/* --- 1. 数据面板 --- */
.stats-board {
  width: 100%;
  max-width: 1000px;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
  margin-bottom: 40px;
}

.stat-item {
  background: white;
  padding: 25px;
  border-radius: 16px;
  display: flex;
  align-items: center;
  gap: 20px;
  box-shadow: 0 4px 20px rgba(0,0,0,0.03);
  transition: transform 0.3s;
  border-bottom: 4px solid transparent;
}

.stat-item:hover {
  transform: translateY(-5px);
  border-bottom-color: #FF6B81; /* hover 时底部出现粉条 */
}

.icon-box {
  width: 60px;
  height: 60px;
  background-color: #FFF0F5;
  border-radius: 50%;
  display: flex;
  justify-content: center;
  align-items: center;
  font-size: 28px;
}

.text-box {
  display: flex;
  flex-direction: column;
}

.text-box .label {
  font-size: 14px;
  color: #888;
  margin-bottom: 5px;
}

.text-box .value {
  font-size: 24px;
  font-weight: bold;
  color: #333;
  font-family: 'DIN Alternate', monospace; /* 数字用等宽字体更有科技感 */
}

/* --- 2. 搜索框 --- */
.search-section {
  width: 100%;
  max-width: 800px;
  margin-bottom: 50px;
}

.search-box {
  display: flex;
  background: white;
  padding: 8px;
  border-radius: 50px;
  box-shadow: 0 5px 20px rgba(255, 107, 129, 0.15);
  border: 1px solid #eee;
}

.search-icon {
  padding: 12px 15px;
  font-size: 18px;
}

.search-box input {
  flex: 1;
  border: none;
  outline: none;
  font-size: 16px;
  color: #333;
}

.search-btn {
  background: #FF6B81;
  color: white;
  border: none;
  padding: 10px 30px;
  border-radius: 30px;
  font-weight: bold;
  cursor: pointer;
  transition: background 0.3s;
}

.search-btn:hover {
  background: #E05269;
}

/* --- 3. 记录列表 --- */
.record-list {
  width: 100%;
  max-width: 900px;
}

.section-title {
  font-size: 22px;
  color: #333;
  margin-bottom: 30px;
  display: flex;
  align-items: center;
  gap: 10px;
}

.dot {
  width: 10px;
  height: 10px;
  background-color: #52c41a; /* 绿色呼吸灯，代表区块链在线 */
  border-radius: 50%;
  box-shadow: 0 0 10px #52c41a;
  animation: pulse 2s infinite;
}

/* 列表卡片 */
.record-card {
  display: flex;
  margin-bottom: 30px;
}

/* 左侧时间轴 */
.time-node {
  width: 100px;
  text-align: right;
  padding-right: 20px;
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
}

.time-node .time {
  font-size: 18px;
  font-weight: bold;
  color: #333;
}

.time-node .date {
  font-size: 12px;
  color: #999;
}

/* 竖线装饰 */
.time-node .line {
  position: absolute;
  top: 10px;
  right: -1px;
  width: 2px;
  height: 100%; /* 连到底部 */
  background-color: #eee;
  z-index: 0;
}

/* 节点圆点 */
.time-node::after {
  content: '';
  position: absolute;
  top: 10px;
  right: -5px;
  width: 10px;
  height: 10px;
  background-color: #FF6B81;
  border-radius: 50%;
  border: 3px solid #fff;
  box-shadow: 0 0 0 2px #FFC0CB;
  z-index: 1;
}

/* 右侧卡片体 */
.card-body {
  flex: 1;
  background: white;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 4px 15px rgba(0,0,0,0.05);
  border: 1px solid #f0f0f0;
  position: relative;
}

/* 添加一个小三角指向时间轴 */
.card-body::before {
  content: '';
  position: absolute;
  top: 15px;
  left: -8px;
  width: 15px;
  height: 15px;
  background: white;
  transform: rotate(45deg);
  border-left: 1px solid #f0f0f0;
  border-bottom: 1px solid #f0f0f0;
}

.card-header {
  margin-bottom: 15px;
  font-size: 16px;
}

.donor-name {
  font-weight: bold;
  color: #333;
}

.action {
  margin: 0 8px;
  color: #999;
  font-size: 14px;
}

.project-name {
  color: #FF6B81;
  font-weight: 500;
}

.card-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background-color: #FAFAFA;
  padding: 15px;
  border-radius: 8px;
  margin-bottom: 15px;
}

.amount {
  font-size: 20px;
  font-weight: bold;
  color: #333;
  display: block;
}

.cny-hint {
  font-size: 12px;
  color: #999;
}

.hash-box {
  display: flex;
  align-items: center;
  gap: 10px;
  font-family: monospace;
  font-size: 13px;
  color: #666;
}

.hash-code {
  background: #eee;
  padding: 2px 6px;
  border-radius: 4px;
}

.copy-btn, .link-btn {
  font-size: 12px;
  cursor: pointer;
  border: none;
  background: none;
  color: #FF6B81;
}

.copy-btn:hover, .link-btn:hover {
  text-decoration: underline;
}

.card-footer {
  display: flex;
  justify-content: space-between;
  font-size: 13px;
  color: #888;
}

.block-info {
  display: flex;
  align-items: center;
  gap: 5px;
}

.status-badge {
  color: #52c41a;
  background: #f6ffed;
  border: 1px solid #b7eb8f;
  padding: 2px 10px;
  border-radius: 20px;
  font-size: 12px;
}

@keyframes pulse {
  0% { box-shadow: 0 0 0 0 rgba(82, 196, 26, 0.4); }
  70% { box-shadow: 0 0 0 10px rgba(82, 196, 26, 0); }
  100% { box-shadow: 0 0 0 0 rgba(82, 196, 26, 0); }
}
</style>