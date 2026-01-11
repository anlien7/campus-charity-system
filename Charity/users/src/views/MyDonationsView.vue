<template>
  <div class="love-container">
    
    <div class="dashboard-header">
      <div class="header-content">
        <h2>您的爱心足迹 👣</h2>
        <p>每一次链上交互，都是一次温暖的传递。</p>
        
        <div class="stats-row">
          <div class="stat-item">
            <div class="num">{{ totalAmount }} <span class="unit">ETH</span></div>
            <div class="lbl">累计捐赠</div>
          </div>
          <div class="divider"></div>
          <div class="stat-item">
            <div class="num">{{ donationList.length }} <span class="unit">次</span></div>
            <div class="lbl">爱心交互</div>
          </div>
          <div class="divider"></div>
          <div class="stat-item">
            <div class="num">Top 5%</div>
            <div class="lbl">爱心排名</div>
          </div>
        </div>
      </div>
    </div>

    <div class="timeline-section">
      <div v-if="donationList.length > 0" class="timeline-wrapper">
        
        <div 
          v-for="(item, index) in donationList" 
          :key="item.hash" 
          class="timeline-item"
        >
          <div class="time-col">
            <div class="date">{{ item.date }}</div>
            <div class="time">{{ item.time }}</div>
          </div>

          <div class="axis-col">
            <div class="line"></div>
            <div class="dot">❤</div>
          </div>

          <div class="content-col">
            <div class="record-card">
              <div class="card-top">
                <div class="project-info">
                  <span class="project-tag">捐赠项目</span>
                  <h3 class="project-title">{{ item.projectTitle }}</h3>
                </div>
                <div class="amount-badge">
                  -{{ item.amount }} ETH
                </div>
              </div>

              <div class="card-middle">
                <div class="hash-box">
                  <span class="label">TxHash:</span>
                  <a :href="'https://sepolia.etherscan.io/tx/' + item.hash" target="_blank" class="hash-link">
                    {{ formatHash(item.hash) }} ↗
                  </a>
                </div>
                <div class="block-box">
                  <span class="label">Block:</span>
                  <span class="val">#{{ item.block }}</span>
                </div>
              </div>

              <div class="card-bottom">
                <button class="btn-cert" @click="openCertificate(item)">
                  🏅 生成荣誉证书
                </button>
              </div>
            </div>
          </div>
        </div>

        <div class="timeline-end">
          <div class="end-dot"></div>
          <p>感谢您，世界因您而美好</p>
        </div>

      </div>

      <div v-else class="empty-state">
        <div class="empty-img">📫</div>
        <h3>暂无链上记录</h3>
        <button class="btn-go" @click="$router.push('/donate')">去献出第一份爱心</button>
      </div>
    </div>

    <div v-if="showModal" class="modal-overlay" @click.self="closeModal">
      <div class="cert-modal">
        <div class="cert-paper">
          <div class="cert-inner-border">
            <div class="cert-header">
              <span class="icon">🎓</span>
              <h2>捐赠荣誉证书</h2>
            </div>
            <div class="cert-body">
              <p>兹证明 <strong>爱心用户</strong></p>
              <p>于 <strong>{{ currentCert.date }}</strong></p>
              <p>在区块链上完成了如下善举：</p>
              <div class="highlight-box">
                捐赠 <strong>{{ currentCert.amount }} ETH</strong><br>
                至 <strong>{{ currentCert.projectTitle }}</strong>
              </div>
              <p class="hash-text">链上存证: {{ formatHash(currentCert.hash) }}</p>
            </div>
            <div class="cert-footer">
              <div class="stamp">
                <span>爱心公益</span>
                <span>平台认证</span>
              </div>
              <div class="sign">校园爱心捐赠平台</div>
            </div>
          </div>
        </div>
        <button class="btn-close-cert" @click="closeModal">关闭</button>
      </div>
    </div>

  </div>
</template>

<script setup>
import { ref, computed } from 'vue'

// --- 模拟数据 ---
const donationList = ref([
  {
    hash: '0x71c7656ec7ab88b098defb751b7401b5f6d8976f123456789',
    block: 5821034,
    projectTitle: '山村小学图书馆建设计划',
    amount: 0.5,
    date: '2025-12-24',
    time: '14:30'
  },
  {
    hash: '0x32be343b94f860124dc4fee278fdcbd38c102d88abcdef123',
    block: 5819201,
    projectTitle: '大一新生贫困助学金',
    amount: 2.0,
    date: '2025-11-10',
    time: '09:15'
  },
  {
    hash: '0x999e343b94f860124dc4fee278fdcbd38c102d88abcdef999',
    block: 5790112,
    projectTitle: '地震灾区物资紧急援助',
    amount: 1.5,
    date: '2025-10-01',
    time: '18:20'
  }
])

const totalAmount = computed(() => {
  return donationList.value.reduce((acc, cur) => acc + cur.amount, 0).toFixed(2)
})

// --- 证书逻辑 ---
const showModal = ref(false)
const currentCert = ref({})

const openCertificate = (item) => {
  currentCert.value = item
  showModal.value = true
}
const closeModal = () => {
  showModal.value = false
}

// --- 工具 ---
const formatHash = (h) => {
  if(!h) return ''
  return h.slice(0, 10) + '...' + h.slice(-8)
}
</script>

<style scoped>
.love-container {
  min-height: calc(100vh - 70px);
  background-color: #f7f9fc;
}

/* 1. 顶部概览 */
.dashboard-header {
  background: linear-gradient(135deg, #FF6B81 0%, #FF8FA3 100%);
  padding: 40px 20px 80px; /* 底部留白给时间轴 */
  color: white;
  text-align: center;
}

.header-content h2 { margin: 0 0 10px 0; font-size: 28px; }
.header-content p { opacity: 0.9; margin-bottom: 30px; }

.stats-row {
  display: inline-flex;
  background: rgba(255, 255, 255, 0.15);
  backdrop-filter: blur(10px);
  padding: 20px 40px;
  border-radius: 16px;
  gap: 40px;
  border: 1px solid rgba(255, 255, 255, 0.3);
}

.stat-item .num { font-size: 24px; font-weight: bold; }
.stat-item .unit { font-size: 14px; font-weight: normal; }
.stat-item .lbl { font-size: 12px; opacity: 0.8; margin-top: 5px; }
.divider { width: 1px; background: rgba(255, 255, 255, 0.3); }

/* 2. 时间轴区域 */
.timeline-section {
  max-width: 800px;
  margin: -50px auto 0; /* 向上插入 header */
  padding: 0 20px 60px;
}

.timeline-wrapper {
  position: relative;
}

.timeline-item {
  display: flex;
  margin-bottom: 30px;
}

/* 左侧时间 */
.time-col {
  width: 100px;
  text-align: right;
  padding-right: 20px;
  padding-top: 20px;
}
.time-col .date { font-weight: bold; color: #333; font-size: 14px; }
.time-col .time { color: #999; font-size: 12px; margin-top: 4px; }

/* 中间轴线 */
.axis-col {
  width: 40px;
  position: relative;
  display: flex;
  justify-content: center;
}
.line {
  position: absolute; top: 0; bottom: -30px; width: 2px; background: #e0e0e0; z-index: 0;
}
.timeline-item:last-child .line { display: none; } /* 最后一个去掉线 */

.dot {
  width: 30px; height: 30px; background: white; border: 2px solid #FF6B81;
  border-radius: 50%; color: #FF6B81; display: flex; align-items: center; justify-content: center;
  z-index: 1; font-size: 14px; margin-top: 15px;
  box-shadow: 0 0 0 4px #f7f9fc; /* 外圈遮挡线 */
}

/* 右侧内容 */
.content-col {
  flex: 1;
  padding-left: 20px;
}

.record-card {
  background: white;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 4px 15px rgba(0,0,0,0.03);
  border: 1px solid #f0f0f0;
  transition: transform 0.2s;
}
.record-card:hover { transform: translateY(-3px); box-shadow: 0 8px 20px rgba(255, 107, 129, 0.15); }

.card-top {
  display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 15px;
}
.project-tag { background: #e6f7ff; color: #1890ff; padding: 2px 6px; border-radius: 4px; font-size: 12px; }
.project-title { margin: 5px 0 0 0; font-size: 16px; color: #333; }
.amount-badge { font-weight: bold; color: #FF6B81; font-size: 18px; }

.card-middle {
  background: #f9f9f9; padding: 10px; border-radius: 6px; font-size: 13px; color: #666; margin-bottom: 15px;
  display: flex; flex-wrap: wrap; gap: 20px;
}
.hash-link { color: #1890ff; text-decoration: none; font-family: monospace; }
.hash-link:hover { text-decoration: underline; }
.val { font-family: monospace; color: #333; }

.card-bottom { text-align: right; }
.btn-cert {
  background: white; border: 1px solid #FF6B81; color: #FF6B81;
  padding: 6px 16px; border-radius: 20px; cursor: pointer; font-size: 12px; font-weight: bold;
  transition: all 0.2s;
}
.btn-cert:hover { background: #FF6B81; color: white; }

/* 底部结束点 */
.timeline-end { text-align: center; margin-top: 20px; color: #ccc; font-size: 12px; }
.end-dot { width: 8px; height: 8px; background: #e0e0e0; border-radius: 50%; margin: 0 auto 10px; }

/* 空状态 */
.empty-state { text-align: center; padding: 100px 0; color: #999; }
.empty-img { font-size: 60px; margin-bottom: 20px; }
.btn-go { background: #FF6B81; color: white; padding: 10px 24px; border-radius: 30px; border: none; cursor: pointer; margin-top: 20px; }

/* 证书弹窗 */
.modal-overlay {
  position: fixed; top: 0; left: 0; width: 100%; height: 100%;
  background: rgba(0,0,0,0.6); backdrop-filter: blur(5px); z-index: 2000;
  display: flex; justify-content: center; align-items: center;
}
.cert-modal {
  display: flex; flex-direction: column; align-items: center; gap: 20px;
}
.cert-paper {
  background: #fffdf5; width: 500px; padding: 15px; box-shadow: 0 20px 50px rgba(0,0,0,0.3);
}
.cert-inner-border {
  border: 4px double #d4af37; height: 100%; padding: 30px; text-align: center; color: #555; position: relative;
}
.cert-header h2 { font-family: serif; color: #333; font-size: 28px; margin: 10px 0 30px; }
.cert-header .icon { font-size: 40px; }
.cert-body { font-family: serif; font-size: 16px; line-height: 1.8; }
.highlight-box { margin: 20px 0; font-size: 20px; color: #FF6B81; font-weight: bold; }
.hash-text { font-size: 12px; color: #999; font-family: monospace; margin-top: 30px; }

.cert-footer { margin-top: 40px; display: flex; justify-content: space-between; align-items: flex-end; }
.stamp {
  width: 80px; height: 80px; border: 3px solid #ff4d4f; border-radius: 50%; color: #ff4d4f;
  display: flex; flex-direction: column; align-items: center; justify-content: center;
  font-size: 12px; font-weight: bold; transform: rotate(-20deg); opacity: 0.7;
}
.sign { font-family: serif; font-size: 14px; }

.btn-close-cert {
  background: rgba(255,255,255,0.2); border: 1px solid white; color: white; padding: 8px 24px; border-radius: 20px; cursor: pointer;
}
.btn-close-cert:hover { background: rgba(255,255,255,0.4); }
</style>