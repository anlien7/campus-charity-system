<template>
  <div class="finance-container">
    
    <div class="asset-card">
      <div class="contract-info">
        <div class="label">当前绑定智能合约 (Smart Contract)</div>
        <div class="address-box">
          <span class="code">0x8A73...9C4d</span>
          <button class="copy-btn" @click="copyText('0x8A73...9C4d')">复制</button>
          <span class="status-badge online">● 运行中</span>
        </div>
      </div>
      
      <div class="balance-grid">
        <div class="balance-item">
          <div class="label">合约资金池余额</div>
          <div class="value">128.50 <span class="unit">ETH</span></div>
          <div class="sub">≈ ¥2,313,000</div>
        </div>
        <div class="divider"></div>
        <div class="balance-item">
          <div class="label">累计发放救助</div>
          <div class="value text-green">45.20 <span class="unit">ETH</span></div>
          <div class="sub">共资助 12 人</div>
        </div>
        <div class="divider"></div>
        <div class="balance-item">
          <div class="label">累计接收捐赠</div>
          <div class="value text-pink">173.70 <span class="unit">ETH</span></div>
          <div class="sub">共 8,932 笔</div>
        </div>
      </div>
    </div>

    <div class="chart-section">
      <div class="section-header">
        <h3>资金流向监控 (近7日)</h3>
        <div class="legend">
          <span class="dot pink"></span> 收入
          <span class="dot green"></span> 支出
        </div>
      </div>
      <div ref="chartRef" class="chart-box"></div>
    </div>

    <div class="list-section">
      <div class="tabs">
        <button 
          :class="{ active: currentTab === 'flow' }" 
          @click="currentTab = 'flow'"
        >
          ⛓️ 链上交易流水
        </button>
        <button 
          :class="{ active: currentTab === 'withdraw' }" 
          @click="currentTab = 'withdraw'"
        >
          💸 提现/打款审批 
          <span v-if="pendingCount > 0" class="badge">{{ pendingCount }}</span>
        </button>
      </div>

      <div v-if="currentTab === 'flow'" class="table-wrapper">
        <table class="data-table">
          <thead>
            <tr>
              <th>交易哈希 (TxHash)</th>
              <th>类型</th>
              <th>金额 (ETH)</th>
              <th>发起方</th>
              <th>时间</th>
              <th>Gas 费</th>
              <th>状态</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="tx in txList" :key="tx.hash">
              <td>
                <span class="hash-code">{{ formatHash(tx.hash) }}</span>
                <span class="link-icon">↗</span>
              </td>
              <td>
                <span class="type-tag" :class="tx.type === 'in' ? 'in' : 'out'">
                  {{ tx.type === 'in' ? '捐赠收入' : '救助发放' }}
                </span>
              </td>
              <td :class="tx.type === 'in' ? 'text-pink' : 'text-green'">
                {{ tx.type === 'in' ? '+' : '-' }}{{ tx.amount }}
              </td>
              <td class="addr-text">{{ formatAddress(tx.from) }}</td>
              <td class="time-text">{{ tx.time }}</td>
              <td class="gas-text">{{ tx.gas }}</td>
              <td><span class="status-text success">成功</span></td>
            </tr>
          </tbody>
        </table>
      </div>

      <div v-if="currentTab === 'withdraw'" class="table-wrapper">
        <div class="approval-tip">
          ⚠️ 注意：点击“同意”后，系统将调用智能合约自动转账，操作不可撤销。
        </div>
        <table class="data-table">
          <thead>
            <tr>
              <th>申请单号</th>
              <th>受助人</th>
              <th>目标钱包</th>
              <th>申请金额</th>
              <th>申请时间</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="req in withdrawList" :key="req.id">
              <td>{{ req.id }}</td>
              <td>{{ req.name }}</td>
              <td class="addr-text">{{ formatAddress(req.wallet) }}</td>
              <td class="bold-text">{{ req.amount }} ETH</td>
              <td>{{ req.time }}</td>
              <td>
                <div v-if="req.status === 'pending'" class="action-row">
                  <button class="btn-reject" @click="handleReject(req)">驳回</button>
                  <button 
                    class="btn-approve" 
                    :disabled="req.loading"
                    @click="handleApprove(req)"
                  >
                    {{ req.loading ? '转账中...' : '同意并转账' }}
                  </button>
                </div>
                <span v-else :class="req.status">
                  {{ req.status === 'approved' ? '✅ 已转账' : '❌ 已驳回' }}
                </span>
              </td>
            </tr>
          </tbody>
        </table>
        <div v-if="withdrawList.length === 0" class="empty-box">暂无待处理提现</div>
      </div>

    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, computed } from 'vue'
import * as echarts from 'echarts'

// --- 状态管理 ---
const currentTab = ref('flow')
const chartRef = ref(null)
let chartInstance = null

// --- 模拟数据 ---
const txList = ref([
  { hash: '0x3a1b2c3d4e5f6a7b8c9d0e', type: 'in', amount: 0.5, from: '0x123...abc', time: '10分钟前', gas: '0.0021' },
  { hash: '0x9d0e1f2a3b4c5d6e7f8a9b', type: 'out', amount: 2.0, from: 'Contract', time: '2小时前', gas: '0.0045' },
  { hash: '0x5d6e7f8a9b0c1d2e3f4a5b', type: 'in', amount: 10.0, from: '0x888...888', time: '昨天', gas: '0.0030' },
  { hash: '0x1a2b3c4d5e6f7a8b9c0d1e', type: 'in', amount: 0.1, from: '0x456...def', time: '昨天', gas: '0.0021' },
])

const withdrawList = ref([
  { id: 'W-2025001', name: '张晓明 (助学)', wallet: '0x32Be343B94f860124dC4fEe278FDCBD38C102D88', amount: 2.5, time: '2025-12-24 09:00', status: 'pending', loading: false },
  { id: 'W-2025002', name: '李阿姨 (医疗)', wallet: '0x71C7656EC7ab88b098defB751B7401B5f6d8976F', amount: 5.0, time: '2025-12-23 18:30', status: 'pending', loading: false },
])

const pendingCount = computed(() => withdrawList.value.filter(i => i.status === 'pending').length)

// --- 工具函数 ---
const formatHash = (h) => h.slice(0, 10) + '...' + h.slice(-6)
const formatAddress = (a) => a.slice(0, 6) + '...' + a.slice(-4)
const copyText = (txt) => alert(`已复制: ${txt}`)

// --- 审批逻辑 ---
const handleApprove = (req) => {
  if(!confirm(`确定要向 [${req.name}] 转账 ${req.amount} ETH 吗？\n这将消耗合约 Gas 费。`)) return
  
  req.loading = true
  // 模拟链上交互
  setTimeout(() => {
    req.loading = false
    req.status = 'approved'
    // 同时也应该往流水里加一条记录
    txList.value.unshift({
      hash: '0xNewTxHash' + Date.now(),
      type: 'out',
      amount: req.amount,
      from: 'Contract',
      time: '刚刚',
      gas: '0.0050'
    })
    alert('转账成功！TxHash 已生成。')
  }, 2000)
}

const handleReject = (req) => {
  const reason = prompt('请输入驳回理由：')
  if (reason) {
    req.status = 'rejected'
  }
}

// --- 图表初始化 ---
const initChart = () => {
  chartInstance = echarts.init(chartRef.value)
  const option = {
    tooltip: { trigger: 'axis' },
    grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
    xAxis: {
      type: 'category',
      data: ['周一', '周二', '周三', '周四', '周五', '周六', '周日'],
      axisLine: { lineStyle: { color: '#ddd' } }
    },
    yAxis: { type: 'value', splitLine: { lineStyle: { color: '#f5f5f5' } } },
    series: [
      {
        name: '收入',
        type: 'line',
        smooth: true,
        data: [5, 8, 2, 14, 9, 20, 15],
        itemStyle: { color: '#FF6B81' },
        lineStyle: { width: 3 }
      },
      {
        name: '支出',
        type: 'line',
        smooth: true,
        data: [2, 0, 5, 2, 8, 4, 6],
        itemStyle: { color: '#52c41a' },
        lineStyle: { width: 3, type: 'dashed' }
      }
    ]
  }
  chartInstance.setOption(option)
}

onMounted(() => {
  initChart()
  window.addEventListener('resize', () => chartInstance?.resize())
})

onUnmounted(() => {
  window.removeEventListener('resize', () => chartInstance?.resize())
  chartInstance?.dispose()
})
</script>

<style scoped>
.finance-container {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

/* 1. 资产卡片 */
.asset-card {
  background: linear-gradient(135deg, #2b3242 0%, #1f2329 100%); /* 深色背景，体现金融专业感 */
  color: white;
  border-radius: 12px;
  padding: 30px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  box-shadow: 0 10px 30px rgba(0,0,0,0.1);
}

.contract-info .label { font-size: 13px; color: #8c93a1; margin-bottom: 8px; }
.address-box { display: flex; align-items: center; gap: 10px; background: rgba(255,255,255,0.1); padding: 8px 12px; border-radius: 6px; }
.code { font-family: monospace; letter-spacing: 1px; }
.copy-btn { font-size: 12px; color: #FF6B81; cursor: pointer; background: none; border: none; }
.status-badge { font-size: 12px; color: #52c41a; margin-left: 10px; }

.balance-grid { display: flex; align-items: center; gap: 40px; }
.balance-item .label { font-size: 13px; color: #8c93a1; margin-bottom: 5px; }
.balance-item .value { font-size: 32px; font-weight: bold; font-family: 'DIN Alternate', sans-serif; }
.unit { font-size: 14px; font-weight: normal; margin-left: 4px; }
.sub { font-size: 12px; color: #5c6270; margin-top: 5px; }
.text-green { color: #52c41a; }
.text-pink { color: #FF6B81; }

.divider { width: 1px; height: 40px; background: rgba(255,255,255,0.1); }

/* 2. 图表区域 */
.chart-section {
  background: white; border-radius: 12px; padding: 20px; box-shadow: 0 4px 12px rgba(0,0,0,0.02);
}
.section-header { display: flex; justify-content: space-between; margin-bottom: 20px; }
.legend .dot { display: inline-block; width: 8px; height: 8px; border-radius: 50%; margin-left: 15px; margin-right: 5px; }
.dot.pink { background: #FF6B81; }
.dot.green { background: #52c41a; }
.chart-box { width: 100%; height: 300px; }

/* 3. 列表区域 */
.list-section {
  background: white; border-radius: 12px; padding: 20px; box-shadow: 0 4px 12px rgba(0,0,0,0.02);
}

.tabs { display: flex; gap: 20px; border-bottom: 1px solid #eee; margin-bottom: 20px; }
.tabs button {
  background: none; border: none; padding: 10px 0; font-size: 15px; color: #666; cursor: pointer;
  border-bottom: 3px solid transparent; position: relative;
}
.tabs button.active { color: #333; font-weight: bold; border-bottom-color: #FF6B81; }
.badge { background: #F5222D; color: white; font-size: 10px; padding: 1px 5px; border-radius: 10px; position: absolute; top: -5px; right: -10px; }

.table-wrapper { min-height: 200px; }
.approval-tip { background: #fffbe6; border: 1px solid #ffe58f; color: #d46b08; padding: 10px; font-size: 13px; border-radius: 4px; margin-bottom: 15px; }

.data-table { width: 100%; border-collapse: collapse; font-size: 14px; }
.data-table th { text-align: left; padding: 15px 10px; color: #888; border-bottom: 1px solid #eee; }
.data-table td { padding: 15px 10px; border-bottom: 1px solid #f9f9f9; color: #333; }

.hash-code { font-family: monospace; color: #666; background: #f5f5f5; padding: 2px 6px; border-radius: 4px; }
.link-icon { color: #FF6B81; font-size: 12px; margin-left: 5px; cursor: pointer; }
.addr-text { font-family: monospace; color: #666; }
.gas-text { color: #999; font-size: 12px; }
.bold-text { font-weight: bold; }
.status-text.success { color: #52c41a; }

.type-tag { font-size: 12px; padding: 2px 6px; border-radius: 4px; }
.type-tag.in { background: #FFF0F5; color: #FF6B81; }
.type-tag.out { background: #F6FFED; color: #52c41a; }

.action-row { display: flex; gap: 10px; }
.btn-reject { background: white; border: 1px solid #ff4d4f; color: #ff4d4f; padding: 6px 12px; border-radius: 4px; cursor: pointer; }
.btn-approve { background: #52c41a; border: none; color: white; padding: 6px 12px; border-radius: 4px; cursor: pointer; transition: 0.2s; }
.btn-approve:hover { background: #73d13d; }
.btn-approve:disabled { background: #d9d9d9; cursor: not-allowed; }

.approved { color: #52c41a; font-weight: bold; }
.rejected { color: #ff4d4f; }
.empty-box { text-align: center; color: #999; padding: 30px; }
</style>