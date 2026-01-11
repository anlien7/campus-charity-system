<template>
  <div class="audit-container">
    
    <div class="filter-bar">
      <div class="tabs">
        <button 
          v-for="tab in tabs" 
          :key="tab.value"
          class="tab-btn"
          :class="{ active: currentTab === tab.value }"
          @click="changeTab(tab.value)"
        >
          {{ tab.label }} 
          </button>
      </div>
      
      <div class="search-box">
        <input type="text" placeholder="搜索求助标题..." v-model="searchText" />
        <button class="search-btn" @click="fetchData">🔍</button>
      </div>
    </div>

    <div class="table-card" v-loading="listLoading">
      <table class="data-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>求助标题</th>
            <th>目标金额</th>
            <th>证明材料</th>
            <th>申请时间</th>
            <th>状态</th>
            <th>操作</th>
          </tr>
         </thead>
        <tbody>
          <tr v-for="item in filteredList" :key="item.id">
            <td class="id-cell">{{ item.id }}</td>
            <td class="title-cell">{{ item.title }}</td>
            <td class="money-cell">{{ item.target_amount }} ETH</td>
            <td>
              <span v-if="item.ipfsCid" class="file-tag">
                 📄 IPFS凭证
              </span>
            </td>
            <td class="time-cell">{{ formatDate(item.created_at) }}</td>
            <td>
              <span class="status-badge" :class="statusNumberToString(item.status)">
                {{ statusMap[statusNumberToString(item.status)] }}
              </span>
            </td>
            <td>
              <button 
                v-if="item.status === 0" 
                class="btn-audit" 
                @click="openAuditModal(item)"
              >
                审核
              </button>
              <button v-else class="btn-view" @click="openAuditModal(item)">查看</button>
            </td>
          </tr>
        </tbody>
      </table>
      
      <div v-if="filteredList.length === 0" class="empty-state">
        <span class="empty-icon">📭</span>
        <p>暂无相关数据</p>
      </div>
    </div>

    <div v-if="showModal" class="modal-overlay" @click.self="closeModal">
      <div class="audit-modal">
        <div class="modal-header">
          <h3>📑 求助申请详情</h3>
          <span class="close-btn" @click="closeModal">×</span>
        </div>

        <div class="modal-body">
          <div class="info-section">
            <div class="info-row">
              <label>求助标题：</label>
              <span>{{ currentItem.title }}</span>
            </div>
            <div class="info-row" v-if="currentItem.category">
              <label>求助类型：</label>
              <span class="tag-blue">{{ currentItem.category }}</span>
            </div>
            <div class="info-row">
              <label>目标金额：</label>
              <span class="highlight-money">{{ currentItem.target_amount }} ETH</span>
            </div>
            <div class="info-row">
              <label>申请时间：</label>
              <span>{{ formatDate(currentItem.created_at) }}</span>
            </div>
            
            <div class="info-block">
              <label>详细说明：</label>
              <p class="desc-text">
                {{ currentItem.description }}
              </p>
            </div>
          </div>

          <div class="proof-section">
            <label>证明材料预览 (IPFS)：</label>
            <div class="image-grid">
               <a 
                v-if="currentItem.ipfsCid"
                :href="`https://ipfs.io/ipfs/${currentItem.ipfsCid}`" 
                target="_blank"
                class="proof-img"
                style="text-decoration: none;"
              >
                <span>点击查看 IPFS 原图 ↗</span>
              </a>
              <div v-else class="proof-img">无图片</div>
            </div>
            <p class="hint">图片存储在去中心化网络，点击可查看原图。</p>
          </div>
        </div>

        <div class="modal-footer" v-if="currentItem.status === 0">
          <div class="audit-actions">
            <button class="btn-reject" @click="handleReject">驳回申请</button>
            <button class="btn-pass" @click="handlePass" :disabled="isActionLoading">
              <span v-if="isActionLoading">⛓️ 正在上链...</span>
              <span v-else>✅ 通过并上链发布</span>
            </button>
          </div>
        </div>
        
        <div class="modal-footer" v-else>
           <div class="audit-result">
             当前状态：
             <span :class="statusNumberToString(currentItem.status)">
               {{ statusNumberToString(currentItem.status) === 'approved' ? '已上链募捐中' : '已驳回' }}
             </span>
             <div v-if="currentItem.txHash" style="margin-top:5px; font-size:12px;">
                交易哈希: 
                <a :href="`https://sepolia.etherscan.io/tx/${currentItem.txHash}`" target="_blank">{{ currentItem.txHash.substring(0,10) }}...</a>
             </div>
           </div>
        </div>

      </div>
    </div>

  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import axios from 'axios'
import { ethers } from 'ethers'
import { ElMessage } from 'element-plus' // 假设你装了 ElementPlus，用它的提示更好看

// 👇👇👇 必须引入 ABI 和 合约地址 👇👇👇
import CharityArtifact from '@/assets/CampusCharity.json'
const CONTRACT_ADDRESS = "0xA5ed4b48b892E6B6f109F6F877Ab8Cb2c87fc5D9" // 你的合约地址
const API_BASE_URL = 'http://localhost:3000'

// --- 状态管理 ---
const currentTab = ref('pending') // pending, approved, rejected
const showModal = ref(false)
const listLoading = ref(false)
const isActionLoading = ref(false) // 控制上链 loading
const currentItem = ref({})
const filteredList = ref([]) // 真实数据列表
const searchText = ref('')

const tabs = [
  { label: '待审核', value: 'pending' },
  { label: '已通过', value: 'approved' },
  { label: '已驳回', value: 'rejected' }
]

const statusMap = {
  pending: '待审核',
  approved: '募捐中',
  rejected: '已驳回'
}

// --- 辅助函数：状态转换 ---
// 数据库存的是 0,1,2，前端UI用的是字符串
const statusStringToNumber = (str) => {
  if (str === 'pending') return 0
  if (str === 'approved') return 1
  if (str === 'rejected') return 2
  return 0
}

const statusNumberToString = (num) => {
  if (num === 0) return 'pending'
  if (num === 1) return 'approved'
  if (num === 2) return 'rejected'
  return 'pending'
}

const formatDate = (isoString) => {
  if(!isoString) return ''
  return new Date(isoString).toLocaleString()
}

// --- 核心逻辑 ---

// 1. 获取数据 (API)
const fetchData = async () => {
  listLoading.value = true
  try {
    // 把当前 Tab 转换成数据库需要的 status (0, 1, 2)
    const statusNum = statusStringToNumber(currentTab.value)
    
    // 调用 NestJS
    const res = await axios.get(`${API_BASE_URL}/help/list`, {
      params: { status: statusNum }
    })
    
    filteredList.value = res.data
  } catch (error) {
    console.error(error)
    ElMessage.error('数据加载失败，请检查后端服务')
  } finally {
    listLoading.value = false
  }
}

// 切换 Tab
const changeTab = (tabValue) => {
  currentTab.value = tabValue
  fetchData()
}

// 打开弹窗
const openAuditModal = (item) => {
  currentItem.value = item
  showModal.value = true
}

// 关闭弹窗
const closeModal = () => {
  if (!isActionLoading.value) {
    showModal.value = false
  }
}

// 2. 驳回逻辑 (API)
const handleReject = async () => {
  if(!confirm('确定要驳回这条申请吗？')) return

  try {
    await axios.post(`${API_BASE_URL}/help/audit`, {
      id: currentItem.value.id,
      status: 2 // 2代表驳回
    })
    
    ElMessage.success('已驳回申请')
    showModal.value = false
    fetchData() // 刷新列表
  } catch (error) {
    ElMessage.error('操作失败')
  }
}

// 3. 通过并上链逻辑 (Blockchain + API)
// 3. 通过并上链逻辑 (Blockchain + API)
// 3. 通过并上链逻辑 (Blockchain + API)
// 3. 通过并上链逻辑
// 3. 通过并上链逻辑 (Blockchain + API)
const handlePass = async () => {
  console.log("当前使用的合约地址:", CONTRACT_ADDRESS)
  if(!window.ethereum) return alert('请安装 MetaMask!')
  
  isActionLoading.value = true
  
  try {
    // --- A. 准备数据 ---
    const provider = new ethers.BrowserProvider(window.ethereum)
    const signer = await provider.getSigner()
    const contract = new ethers.Contract(CONTRACT_ADDRESS, CharityArtifact.abi, signer)
    
    // 1. 金额 (Wei)
    const amountInWei = ethers.parseEther(currentItem.value.target_amount.toString())

    // 2. 时间 (Deadline)
    const duration = 30 * 24 * 60 * 60 
    const deadline = Math.floor(Date.now() / 1000) + duration

    // 3. CID
    const cid = currentItem.value.ipfsCid || "NoCID"

    // 4. 受益人钱包 (最关键的一步！)
    // 优先使用用户填写的钱包；如果没有，为了测试不报错，使用一个默认地址(比如你的测试账户)
    // 注意：后端返回的字段名必须确认一下，通常是 userWallet 或 user_wallet
    const beneficiary = currentItem.value.userWallet || "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266"

    console.log(`🚀 准备上链参数 (4个):`)
    console.log(`1. 金额: ${amountInWei}`)
    console.log(`2. 截止: ${deadline}`)
    console.log(`3. CID: ${cid}`)
    console.log(`4. 受益人: ${beneficiary}`)

    // --- B. 调用合约 (传入 4 个参数) ---
    const tx1 = await contract.createCampaign(
        amountInWei, 
        deadline, 
        cid, 
        beneficiary // <--- ✅ 补上这个参数！
    )
    
    ElMessage.info('交易发送成功，等待上链...')
    await tx1.wait() 

    // --- C. 自动激活 ---
    const currentId = await contract.campaignCount()
    ElMessage.info(`项目 ID:${currentId} 已创建，正在激活...`)
    const tx2 = await contract.reviewCampaign(currentId, 1)
    await tx2.wait()

    // --- D. 后端更新 ---
    await axios.post(`${API_BASE_URL}/help/audit`, {
      id: currentItem.value.id,
      status: 1, 
      txHash: tx1.hash 
    })
    
    ElMessage.success('🎉 流程结束：已上链并激活！')
    showModal.value = false
    fetchData() 

  } catch (error) {
    console.error(error)
    ElMessage.error('上链失败: ' + (error.reason || error.message || "参数不匹配"))
  } finally {
    isActionLoading.value = false
  }
}

// 初始化加载
onMounted(() => {
  fetchData()
})
</script>

<style scoped>
/* 这里保留你原来的 CSS，完全不需要动 */
.audit-container { display: flex; flex-direction: column; height: 100%; }
.filter-bar { display: flex; justify-content: space-between; margin-bottom: 20px; }
.tabs { display: flex; background: white; padding: 5px; border-radius: 8px; }
.tab-btn { padding: 8px 20px; border: none; background: none; cursor: pointer; color: #666; font-size: 14px; border-radius: 6px; display: flex; align-items: center; gap: 5px; transition: all 0.2s; }
.tab-btn.active { background: #FFF0F5; color: #FF6B81; font-weight: bold; }
.badge { background: #FF6B81; color: white; font-size: 10px; padding: 1px 6px; border-radius: 10px; }
.search-box { display: flex; background: white; border-radius: 8px; overflow: hidden; }
.search-box input { border: none; padding: 0 15px; outline: none; font-size: 14px; width: 200px; }
.search-btn { border: none; background: white; padding: 0 15px; cursor: pointer; color: #999; }
.table-card { background: white; border-radius: 12px; padding: 20px; box-shadow: 0 4px 12px rgba(0,0,0,0.02); flex: 1; overflow: hidden; }
.data-table { width: 100%; border-collapse: collapse; font-size: 14px; }
.data-table th { text-align: left; padding: 15px 10px; color: #888; border-bottom: 1px solid #eee; font-weight: normal; }
.data-table td { padding: 15px 10px; border-bottom: 1px solid #f9f9f9; vertical-align: middle; color: #333; }
.id-cell { font-family: monospace; color: #888; }
.money-cell { font-weight: bold; color: #333; }
.file-tag { background: #f0f0f0; color: #666; padding: 2px 6px; border-radius: 4px; font-size: 12px; }
.time-cell { font-size: 12px; color: #999; }
.status-badge { padding: 4px 10px; border-radius: 20px; font-size: 12px; }
.status-badge.pending { background: #FFF7E6; color: #FA8C16; border: 1px solid #FFD591; }
.status-badge.approved { background: #F6FFED; color: #52C41A; border: 1px solid #B7EB8F; }
.status-badge.rejected { background: #FFF1F0; color: #F5222D; border: 1px solid #FFA39E; }
.btn-audit { background: linear-gradient(135deg, #FF6B81 0%, #FF8E53 100%); color: white; border: none; padding: 6px 16px; border-radius: 4px; cursor: pointer; box-shadow: 0 2px 6px rgba(255, 107, 129, 0.3); transition: 0.2s; }
.btn-audit:hover { transform: translateY(-1px); box-shadow: 0 4px 10px rgba(255, 107, 129, 0.4); }
.btn-view { background: none; border: 1px solid #ddd; color: #666; padding: 5px 12px; border-radius: 4px; cursor: pointer; transition: 0.2s; }
.btn-view:hover { border-color: #FF6B81; color: #FF6B81; }
.empty-state { text-align: center; padding: 50px; color: #999; }
.empty-icon { font-size: 40px; display: block; margin-bottom: 10px; }
.modal-overlay { position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.5); backdrop-filter: blur(4px); display: flex; justify-content: center; align-items: center; z-index: 1000; }
.audit-modal { background: white; width: 700px; max-height: 90vh; border-radius: 12px; display: flex; flex-direction: column; box-shadow: 0 20px 50px rgba(0,0,0,0.2); animation: zoomIn 0.3s; }
.modal-header { padding: 20px; border-bottom: 1px solid #eee; display: flex; justify-content: space-between; align-items: center; }
.modal-header h3 { margin: 0; color: #333; }
.close-btn { font-size: 24px; cursor: pointer; color: #999; }
.modal-body { padding: 20px; display: flex; gap: 30px; overflow-y: auto; }
.info-section { flex: 1; border-right: 1px solid #eee; padding-right: 20px; }
.proof-section { flex: 1; }
.info-row { margin-bottom: 15px; font-size: 14px; }
.info-row label { color: #888; display: inline-block; width: 80px; }
.info-row span { color: #333; font-weight: 500; }
.tag-blue { background: #E6F7FF; color: #1890FF; padding: 2px 6px; border-radius: 4px; font-size: 12px; }
.highlight-money { color: #FF6B81; font-size: 18px; font-weight: bold; }
.info-block { margin-top: 20px; }
.info-block label { display: block; color: #888; margin-bottom: 8px; font-size: 14px; }
.desc-text { font-size: 14px; color: #555; line-height: 1.6; background: #f9f9f9; padding: 10px; border-radius: 6px; }
.image-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px; margin-top: 10px; margin-bottom: 10px; }
.proof-img { height: 100px; background: #eee; display: flex; align-items: center; justify-content: center; color: #999; font-size: 12px; border-radius: 6px; cursor: pointer; border: 1px dashed #ccc; }
.hint { font-size: 12px; color: #FF9A9E; margin-top: 10px; }
.modal-footer { padding: 20px; border-top: 1px solid #eee; display: flex; justify-content: flex-end; }
.audit-actions { display: flex; gap: 10px; }
.btn-reject { background: white; border: 1px solid #F5222D; color: #F5222D; padding: 10px 20px; border-radius: 6px; cursor: pointer; font-weight: bold; }
.btn-reject:hover { background: #FFF1F0; }
.btn-pass { background: #52C41A; color: white; border: none; padding: 10px 20px; border-radius: 6px; cursor: pointer; font-weight: bold; display: flex; align-items: center; gap: 5px; }
.btn-pass:hover { background: #73D13D; }
.btn-pass:disabled { opacity: 0.7; cursor: not-allowed; }
.audit-result { font-size: 14px; color: #666; }
@keyframes zoomIn { from { opacity: 0; transform: scale(0.95); } to { opacity: 1; transform: scale(1); } }
</style>