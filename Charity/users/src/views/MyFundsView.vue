<template>
  <div class="funds-container">
    <div class="content-wrapper">
      
      <div class="assets-dashboard">
        <div class="main-balance">
          <div class="label">可提现余额 (合约托管)</div>
          <div class="amount-row">
            <span class="symbol">Ξ</span>
            <span class="val">{{ stats.available }}</span>
            <span class="unit">ETH</span>
          </div>
          <div class="cny-hint">≈ ¥{{ (stats.available * 18500).toLocaleString() }}</div>
        </div>

        <div class="sub-stats">
          <div class="stat-item">
            <span class="lbl">⏳ 处理中</span>
            <span class="val">{{ stats.pending }} ETH</span>
          </div>
          <div class="divider"></div>
          <div class="stat-item">
            <span class="lbl">✅ 已提现</span>
            <span class="val">{{ stats.withdrawn }} ETH</span>
          </div>
        </div>
      </div>

      <div class="list-header">
        <h3>资金管理列表</h3>
        <p>管理您发起的求助项目的资金流向</p>
      </div>

      <div v-if="projectList.length > 0" class="project-list">
        <div 
          v-for="item in projectList" 
          :key="item.id" 
          class="fund-card"
          :class="{ 'is-pending': item.pendingWithdraw }"
        >
          <div class="card-left">
            <div class="project-title">
              <span class="id-tag">#{{ item.id }}</span>
              <h4>{{ item.title }}</h4>
            </div>
            <div class="progress-bar-box">
              <div class="bar-bg">
                <div class="bar-fill" :style="{ width: (item.raised / item.target * 100) + '%' }"></div>
              </div>
              <div class="bar-text">
                当前余额 <strong>{{ item.raised }}</strong> / {{ item.target }} ETH
              </div>
            </div>
          </div>

          <div class="card-right">
            
            <div v-if="parseFloat(item.raised) > 0 && !item.pendingWithdraw" class="action-active">
              <div class="available-badge">
                可提: {{ item.raised }} ETH
              </div>
              <button class="btn-withdraw" @click="openWithdrawModal(item)">
                申请提现
              </button>
            </div>

            <div v-else-if="item.pendingWithdraw" class="status-box pending">
              <div class="icon-spin">⏳</div>
              <div class="status-text">
                <span>提现处理中</span>
                <small>区块确认中...</small>
              </div>
            </div>

            <div v-else-if="parseFloat(item.raised) <= 0" class="status-box empty">
              暂无资金
            </div>

            <div v-else class="status-box success">
              ✅ 资金已全部结清
            </div>
          </div>
        </div>
      </div>

      <div v-else class="empty-state">
        <div class="empty-icon">🍃</div>
        <p>您还没有发起过筹款项目</p>
        <button @click="$router.push('/help')" class="btn-link">去发起求助</button>
      </div>

    </div>

    <div v-if="showModal" class="modal-overlay" @click.self="closeModal">
      <div class="withdraw-modal">
        <div class="modal-header">
          <h3>💸 资金提现申请单</h3>
          <button class="close-btn" @click="closeModal">×</button>
        </div>
        
        <div class="modal-body">
          <div class="bill-info">
            <div class="row">
              <span class="label">来源项目</span>
              <span class="value truncate">{{ currentItem.title }}</span>
            </div>
            <div class="row">
              <span class="label">收款钱包</span>
              <span class="value mono">{{ formatAddress(userWallet) }}</span>
            </div>
            <div class="row">
              <span class="label">可提余额</span>
              <span class="value highlight">{{ maxWithdrawable }} ETH</span>
            </div>
          </div>

          <div class="form-group">
            <label>提现金额</label>
            <div class="input-wrapper">
              <input 
                type="number" 
                v-model="withdrawAmount" 
                disabled 
                placeholder="全部提取" 
              />
              <span class="suffix">ETH</span>
            </div>
            <div style="font-size:12px; color:#999; margin-top:5px;">* 智能合约限制：需一次性提取当前所有余额</div>
          </div>

          <div class="form-group">
            <label>资金用途说明 <span class="required">*</span></label>
            <textarea 
              v-model="withdrawReason" 
              placeholder="请详细说明这笔款项的用途（如：支付XX医院手术费）..."
            ></textarea>
          </div>

          <div class="security-tip">
            🔒 点击确认提现后，智能合约将自动转账至您的 MetaMask 钱包。
          </div>
        </div>

        <div class="modal-footer">
          <button class="btn-cancel" @click="closeModal">取消</button>
          <button class="btn-confirm" @click="submitWithdraw">
            {{ isSubmitting ? '区块链确认中...' : '确认提现' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router' // 引入路由
import axios from 'axios'
import { ethers } from 'ethers'

// ✅ 引入合约 ABI
import CharityArtifact from '../assets/CampusCharity.json'

// ✅ 你的 Sepolia 合约地址
const CONTRACT_ADDRESS = "0xA5ed4b48b892E6B6f109F6F877Ab8Cb2c87fc5D9" 
const API_BASE_URL = 'http://localhost:3000'

// 状态变量
const userWallet = ref('')
const projectList = ref([])
const isSubmitting = ref(false)

// --- 核心逻辑：获取真实数据 ---
const initData = async () => {
  if (!window.ethereum) return
  
  try {
    // 1. 获取钱包
    const provider = new ethers.BrowserProvider(window.ethereum)
    const signer = await provider.getSigner()
    userWallet.value = (await signer.getAddress()).toLowerCase()

    // 2. 获取后端列表
    const res = await axios.get(`${API_BASE_URL}/help/list`)
    const allData = res.data

    // 3. 过滤只属于我的项目
    const myProjects = allData.filter(item => 
      item.userWallet && item.userWallet.toLowerCase() === userWallet.value
    )

    // 4. 结合区块链数据构建列表
    // 只需要 Provider 进行读取
    const contract = new ethers.Contract(CONTRACT_ADDRESS, CharityArtifact.abi, provider)

    // 映射数据结构
    const list = await Promise.all(myProjects.map(async (item) => {
        let raised = '0.0'
        
        // 只有审核通过的项目才去链上查余额
        if (item.status === 1) { // 1 = approved
            try {
                const campaign = await contract.campaigns(item.id)
                raised = ethers.formatEther(campaign.raisedAmount)
            } catch (e) {
                console.error(`链上查询失败 ID:${item.id}`, e)
            }
        }

        return {
            id: item.id,
            title: item.title,
            target: Number(item.target_amount),
            raised: raised, // 这里的 raised 就是当前合约里的余额
            withdrawnAmount: 0, // 合约提现后余额直接清零，不记录累计，所以这里设为0即可
            status: 'fundraising',
            pendingWithdraw: false // 用于控制 Loading 状态
        }
    }))

    projectList.value = list

  } catch (error) {
    console.error("数据加载失败", error)
  }
}

// --- 统计计算 (基于真实数据) ---
const stats = computed(() => {
  let available = 0
  let pending = 0 // 这里的 pending 指的是正在链上确认中的金额
  let withdrawn = 0 // 由于合约不记录累计提现，这里暂时无法显示历史提现总额，只能显示0

  projectList.value.forEach(p => {
    const amount = parseFloat(p.raised)
    if (p.pendingWithdraw) {
      pending += amount
    } else {
      available += amount
    }
    // withdrawn += p.withdrawnAmount 
  })

  return {
    available: available.toFixed(4),
    pending: pending.toFixed(4),
    withdrawn: '---' // 无法获取历史数据
  }
})

// --- 提现交互逻辑 ---
const showModal = ref(false)
const currentItem = ref({})
const withdrawAmount = ref('')
const withdrawReason = ref('')

// 计算当前选中项目的最大可提现额
const maxWithdrawable = computed(() => {
  if (!currentItem.value.id) return 0
  return currentItem.value.raised // 直接取当前余额
})

const openWithdrawModal = (item) => {
  currentItem.value = item
  withdrawAmount.value = item.raised // 默认全提
  withdrawReason.value = ''
  showModal.value = true
}

const closeModal = () => {
  if (!isSubmitting.value) showModal.value = false
}

const formatAddress = (addr) => {
    if(!addr) return '...'
    return addr.slice(0, 10) + '...' + addr.slice(-8)
}

// --- 核心：提交真实提现交易 ---
const submitWithdraw = async () => {
  if (!window.ethereum) return alert("请连接钱包")
  if (!withdrawReason.value) return alert('请填写用途说明')

  try {
    isSubmitting.value = true
    
    // 1. 准备合约交互
    const provider = new ethers.BrowserProvider(window.ethereum)
    const signer = await provider.getSigner()
    const contract = new ethers.Contract(CONTRACT_ADDRESS, CharityArtifact.abi, signer)

    // 2. 发起交易
    console.log(`发起提现 ID: ${currentItem.value.id}`)
    const tx = await contract.withdraw(currentItem.value.id)
    
    // 3. 更新 UI 状态为“处理中”
    const idx = projectList.value.findIndex(p => p.id === currentItem.value.id)
    if (idx !== -1) {
       projectList.value[idx].pendingWithdraw = true
    }
    
    closeModal() // 关闭弹窗，但在列表显示 Loading

    // 4. 等待区块确认
    await tx.wait()
    
    alert('🚀 提现成功！资金已到账。')
    
    // 5. 刷新数据 (余额变0)
    initData()

  } catch (error) {
    console.error(error)
    alert("提现失败: " + (error.reason || "交易被拒绝"))
    // 恢复状态
    const idx = projectList.value.findIndex(p => p.id === currentItem.value.id)
    if (idx !== -1) projectList.value[idx].pendingWithdraw = false
  } finally {
    isSubmitting.value = false
  }
}

onMounted(() => {
    initData()
})
</script>

<style scoped>
/* 样式完全保留 */
.funds-container {
  min-height: calc(100vh - 70px);
  background: #f7f9fc;
  padding: 40px 20px;
  display: flex; justify-content: center;
}
.content-wrapper { width: 100%; max-width: 850px; }

/* 1. 资产卡片 */
.assets-dashboard {
  background: linear-gradient(135deg, #2b3242 0%, #1f2329 100%);
  border-radius: 20px; padding: 30px; color: white; margin-bottom: 40px;
  box-shadow: 0 15px 30px rgba(0,0,0,0.15);
  display: flex; justify-content: space-between; align-items: center;
}

.main-balance .label { font-size: 14px; opacity: 0.7; margin-bottom: 5px; }
.amount-row { display: flex; align-items: baseline; gap: 5px; }
.amount-row .symbol { font-size: 24px; color: #FF6B81; }
.amount-row .val { font-size: 48px; font-weight: bold; font-family: 'DIN Alternate', monospace; line-height: 1; }
.amount-row .unit { font-size: 16px; opacity: 0.8; }
.cny-hint { font-size: 13px; opacity: 0.5; margin-top: 8px; }

.sub-stats { display: flex; align-items: center; gap: 30px; background: rgba(255,255,255,0.1); padding: 15px 25px; border-radius: 12px; }
.stat-item { display: flex; flex-direction: column; align-items: center; }
.stat-item .lbl { font-size: 12px; opacity: 0.7; margin-bottom: 4px; }
.stat-item .val { font-size: 16px; font-weight: bold; }
.divider { width: 1px; height: 30px; background: rgba(255,255,255,0.2); }

/* 2. 列表头 */
.list-header { margin-bottom: 20px; }
.list-header h3 { margin: 0; color: #333; font-size: 18px; border-left: 4px solid #FF6B81; padding-left: 10px; }
.list-header p { margin: 5px 0 0 14px; color: #999; font-size: 13px; }

/* 3. 资金卡片 */
.fund-card {
  background: white; border-radius: 16px; padding: 25px; margin-bottom: 20px;
  display: flex; justify-content: space-between; align-items: center;
  box-shadow: 0 4px 15px rgba(0,0,0,0.02); border: 1px solid #f0f0f0;
  transition: transform 0.2s;
}
.fund-card:hover { transform: translateY(-3px); box-shadow: 0 8px 25px rgba(0,0,0,0.05); }

/* 卡片左侧 */
.card-left { flex: 1.5; padding-right: 30px; }
.project-title { display: flex; align-items: center; gap: 10px; margin-bottom: 15px; }
.id-tag { background: #f0f0f0; color: #999; font-size: 12px; padding: 2px 6px; border-radius: 4px; font-family: monospace; }
.project-title h4 { margin: 0; color: #333; font-size: 16px; }

.bar-bg { height: 6px; background: #f0f0f0; border-radius: 3px; overflow: hidden; margin-bottom: 6px; }
.bar-fill { height: 100%; background: #FF6B81; border-radius: 3px; }
.bar-text { font-size: 12px; color: #666; }
.bar-text strong { color: #FF6B81; }

/* 卡片右侧 */
.card-right { flex: 1; display: flex; justify-content: flex-end; }

/* 提现按钮块 */
.action-active { text-align: right; }
.available-badge { font-size: 12px; color: #52c41a; font-weight: bold; margin-bottom: 8px; background: #f6ffed; padding: 2px 8px; border-radius: 10px; display: inline-block; }
.btn-withdraw {
  display: block; width: 100%;
  background: linear-gradient(135deg, #333 0%, #000 100%);
  color: white; border: none; padding: 8px 24px; border-radius: 30px;
  cursor: pointer; font-weight: bold; font-size: 14px;
  box-shadow: 0 4px 10px rgba(0,0,0,0.2); transition: 0.2s;
}
.btn-withdraw:hover { transform: scale(1.05); }

/* 状态块 */
.status-box {
  display: flex; flex-direction: column; align-items: center; justify-content: center;
  width: 120px; height: 70px; border-radius: 8px; font-size: 13px;
}
.status-box.pending { background: #fffbe6; color: #fa8c16; border: 1px solid #ffe58f; }
.status-box.empty { background: #f5f5f5; color: #ccc; }
.status-box.success { background: #f6ffed; color: #52c41a; border: 1px solid #b7eb8f; }

.icon-spin { font-size: 20px; animation: spin 2s infinite linear; margin-bottom: 5px; }
.status-text { text-align: center; line-height: 1.2; }
.status-text small { display: block; font-size: 10px; opacity: 0.8; margin-top: 2px; }

/* 弹窗样式 */
.modal-overlay { position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.5); backdrop-filter: blur(4px); z-index: 2000; display: flex; justify-content: center; align-items: center; }
.withdraw-modal { background: white; width: 450px; border-radius: 16px; box-shadow: 0 20px 60px rgba(0,0,0,0.2); animation: popIn 0.3s; overflow: hidden; }

.modal-header { padding: 20px; border-bottom: 1px solid #eee; display: flex; justify-content: space-between; align-items: center; background: #f9f9f9; }
.modal-header h3 { margin: 0; font-size: 16px; }
.close-btn { background: none; border: none; font-size: 24px; cursor: pointer; color: #999; }

.modal-body { padding: 30px; }
.bill-info { background: #f5f7fa; padding: 15px; border-radius: 8px; margin-bottom: 25px; }
.row { display: flex; justify-content: space-between; margin-bottom: 8px; font-size: 13px; }
.row:last-child { margin-bottom: 0; }
.row .label { color: #999; }
.row .value { color: #333; font-weight: 500; }
.truncate { max-width: 200px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.mono { font-family: monospace; color: #666; }
.highlight { color: #FF6B81; font-weight: bold; }

.form-group { margin-bottom: 20px; }
.form-group label { display: block; font-size: 13px; margin-bottom: 8px; color: #333; font-weight: bold; }
.required { color: #ff4d4f; }
.input-wrapper { position: relative; }
.input-wrapper input { width: 100%; padding: 12px; padding-right: 50px; border: 1px solid #ddd; border-radius: 8px; font-size: 16px; outline: none; transition: 0.2s; }
.input-wrapper input:focus { border-color: #FF6B81; }
.suffix { position: absolute; right: 15px; top: 12px; color: #999; font-weight: bold; }
textarea { width: 100%; height: 80px; padding: 10px; border: 1px solid #ddd; border-radius: 8px; resize: none; outline: none; font-family: inherit; }
textarea:focus { border-color: #FF6B81; }

.security-tip { font-size: 12px; color: #52c41a; background: #f6ffed; padding: 8px; border-radius: 4px; display: flex; align-items: center; gap: 5px; }

.modal-footer { padding: 20px; border-top: 1px solid #eee; display: flex; gap: 15px; background: white; }
.btn-cancel { flex: 1; padding: 12px; background: #f5f5f5; border: 1px solid #ddd; border-radius: 8px; cursor: pointer; font-weight: bold; color: #666; }
.btn-confirm { flex: 1.5; padding: 12px; background: #FF6B81; color: white; border: none; border-radius: 8px; cursor: pointer; font-weight: bold; }
.btn-confirm:hover { background: #E05269; }

@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
@keyframes popIn { from { opacity: 0; transform: scale(0.9); } to { opacity: 1; transform: scale(1); } }
</style>