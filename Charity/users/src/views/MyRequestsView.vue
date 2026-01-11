<template>
  <div class="my-requests-container">
    <div class="content-wrapper">
      <div class="page-header">
        <h2>我的求助申请</h2>
        <p>这里记录了您发起的所有爱心求助项目的审核进度与状态。</p>
      </div>

      <div class="action-bar" style="margin-bottom: 20px; text-align: right;">
          <button class="btn-create-top" @click="$router.push('/help')">➕ 发起新求助</button>
      </div>

      <div v-if="requestList.length > 0" class="request-list">
        <div 
          v-for="item in requestList" 
          :key="item.id" 
          class="request-card"
          :class="item.status"
        >
          <div class="card-header">
            <span class="request-id">申请编号: {{ item.id }}</span>
            <span class="status-badge" :class="item.status">
              {{ statusMap[item.status] }}
            </span>
          </div>

          <div class="card-body">
            <h3 class="title">{{ item.title }}</h3>
            <div class="info-row">
              <div class="info-item"><span class="label">目标金额</span><span class="value money">{{ item.amount }} ETH</span></div>
              
              <div class="info-item">
                  <span class="label">已募集</span>
                  <span class="value raised" :class="{ 'loading': item.raised === '加载中...' }">
                      {{ item.raised }} {{ item.raised !== '加载中...' ? 'ETH' : '' }}
                  </span>
              </div>

              <div class="info-item"><span class="label">申请时间</span><span class="value">{{ item.time }}</span></div>
              <div class="info-item"><span class="label">求助类型</span><span class="value tag">{{ item.type }}</span></div>
            </div>
            
            <div v-if="item.status === 'rejected'" class="reject-reason-box">
              <span class="reason-label">⚠️ 管理员驳回理由：</span>
              <p>{{ item.rejectReason }}</p>
            </div>
          </div>

          <div class="card-footer">
            <button v-if="item.status === 'pending'" class="btn-text">等待审核中...</button>
            <button v-if="item.status === 'rejected'" class="btn-outline" @click="reEdit(item.id)">✏️ 修改并重新提交</button>
            
            <div v-if="item.status === 'approved'" class="action-group">
              
              <button 
                class="btn-outline green" 
                @click="goToFunds"
              >
                💸 去提现
              </button>
              <button class="btn-outline blue" @click="openUpdateModal(item)">📢 发布动态</button>
              <button class="btn-primary" @click="viewProject(item.projectId)">🔍 查看详情</button>
            </div>
          </div>
        </div>
      </div>

      <div v-else class="empty-state">
        <div class="empty-icon">📝</div>
        <h3>您还没有发起过求助</h3>
        <p>如果您遇到困难，请点击下方按钮发起申请。</p>
        <button class="btn-create" @click="$router.push('/help')">发起爱心求助</button>
      </div>
    </div>

    <div v-if="showUpdateModal" class="modal-overlay" @click.self="closeModal">
      <div class="update-box">
        <h3>📢 发布项目进展</h3>
        <p class="project-name">项目：{{ currentProject.title }}</p>
        <div class="form-item">
          <label>标题</label>
          <input v-model="updateForm.title" placeholder="例如：手术顺利完成 / 第一次化疗结束" />
        </div>
        <div class="form-item">
          <label>详细内容</label>
          <textarea v-model="updateForm.content" placeholder="请详细描述目前的治疗进展或善款使用情况..."></textarea>
        </div>
        <div class="modal-footer">
          <button class="btn-cancel" @click="closeModal">取消</button>
          <button class="btn-submit" @click="submitUpdate">发布动态</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import axios from 'axios'
import { ethers } from 'ethers'

// ✅ 引入合约 ABI (用于列表显示余额)
import CharityArtifact from '../assets/CampusCharity.json'

// ✅ 你的 Sepolia 合约地址
const CONTRACT_ADDRESS = "0xA5ed4b48b892E6B6f109F6F877Ab8Cb2c87fc5D9" 

const router = useRouter()
const API_BASE_URL = 'http://localhost:3000'

const statusMap = { pending: '⏳ 审核中', approved: '✅ 募捐中', rejected: '❌ 已驳回' }
const requestList = ref([])
const currentUserAddress = ref('')

// 1. 获取当前钱包
const checkWallet = async () => {
    if (window.ethereum) {
        try {
            const provider = new ethers.BrowserProvider(window.ethereum)
            const signer = await provider.getSigner()
            currentUserAddress.value = (await signer.getAddress()).toLowerCase()
        } catch (e) {
            console.error("钱包未连接")
        }
    }
}

// 2. 拉取数据
const fetchMyRequests = async () => {
  try {
    await checkWallet()
    if (!currentUserAddress.value) return 

    // 获取所有数据
    const res = await axios.get(`${API_BASE_URL}/help/list`)
    const allData = res.data

    // 👇👇👇 调试代码 (请加上！) 👇👇👇
    console.log("---------------- 排查开始 ----------------")
    console.log("1. 我的钱包地址:", currentUserAddress.value)
    console.log("2. 后端返回总数:", allData.length)
    if(allData.length > 0) {
        console.log("3. 第一条数据的钱包:", allData[0].userWallet)
        console.log("   转小写后:", allData[0].userWallet?.toLowerCase())
        console.log("   是否匹配:", allData[0].userWallet?.toLowerCase() === currentUserAddress.value)
    }
    // 👆👆👆 调试代码结束 👆👆👆

    // 过滤我的数据
    const myData = allData.filter(item => {
        return item.userWallet && item.userWallet.toLowerCase() === currentUserAddress.value
    })

    const list = myData.map(item => ({
      id: item.id,
      title: item.title,
      amount: Number(item.target_amount),
      time: new Date(item.created_at).toLocaleDateString(),
      type: item.category || '医疗救助',
      status: mapStatus(item.status),
      rejectReason: item.status === 2 ? '管理员认为材料不全，请补充后联系客服。' : '',
      projectId: item.id,
      raised: '加载中...'
    }))

    requestList.value = list

    // 异步加载链上余额
    if(window.ethereum && list.length > 0) {
        const provider = new ethers.BrowserProvider(window.ethereum)
        const contract = new ethers.Contract(CONTRACT_ADDRESS, CharityArtifact.abi, provider)

        list.forEach(async (item) => {
            if (item.status === 'approved') {
                try {
                    const campaign = await contract.campaigns(item.id)
                    item.raised = ethers.formatEther(campaign.raisedAmount)
                } catch (e) {
                    item.raised = '0.0'
                }
            } else {
                item.raised = '0.0'
            }
        })
    } else {
        requestList.value.forEach(item => item.raised = '0.0')
    }

  } catch (error) {
    console.error('获取申请记录失败:', error)
  }
}

// 👇👇👇 修改：跳转到资金管理页面 👇👇👇
const goToFunds = () => {
    // 假设你的路由里配置了 path: '/funds' 指向 MyFundsView.vue
    router.push('/funds')
}
// 👆👆👆 修改结束 👆👆👆

const mapStatus = (num) => {
  if (num === 0) return 'pending'
  if (num === 1) return 'approved'
  if (num === 2) return 'rejected'
  return 'pending'
}

// 弹窗逻辑 (发布动态)
const showUpdateModal = ref(false)
const currentProject = ref({})
const updateForm = reactive({ title: '', content: '' })

const reEdit = (id) => router.push({ path: '/help', query: { editId: id } })
const viewProject = (projectId) => router.push(`/detail/${projectId}`)

const openUpdateModal = (item) => {
  currentProject.value = item
  updateForm.title = ''
  updateForm.content = ''
  showUpdateModal.value = true
}
const closeModal = () => showUpdateModal.value = false

// 修改 script setup 部分的 submitUpdate 函数

const submitUpdate = async () => {
  // 1. 校验表单
  if(!updateForm.title || !updateForm.content) return alert('请填写完整信息')
  
  try {
      // 2. 构造数据包
      const payload = {
          projectId: currentProject.value.id, // 关键：告诉后端这是哪个项目的动态
          title: updateForm.title,
          content: updateForm.content
      }

      console.log("正在提交动态:", payload)

      // 3. 🚀 发送真实请求给后端
      await axios.post(`${API_BASE_URL}/help/update`, payload)
      
      alert('🎉 动态发布成功！\n大家在项目详情页可以看到最新进展了。')
      
      // 4. 关闭弹窗
      closeModal()

  } catch (error) {
      console.error("发布失败:", error)
      alert("发布失败，请检查后端服务是否启动")
  }
}

// ... 你的 submitUpdate 函数结束 ...

// 👇👇👇 必须加上这一段，页面加载时才会去拉数据！ 👇👇👇
onMounted(() => {
  fetchMyRequests()
})
</script>

<style scoped>
/* 样式保持不变，这里省略以节省空间，直接用你之前的即可 */
.my-requests-container { width: 100%; min-height: calc(100vh - 70px); background-color: #f9f9f9; padding: 40px 20px; display: flex; justify-content: center; }
.content-wrapper { width: 100%; max-width: 800px; }
.page-header { margin-bottom: 30px; text-align: center; } .page-header h2 { color: #333; margin-bottom: 10px; } .page-header p { color: #666; font-size: 14px; }
.btn-create-top { background: #FF6B81; color: white; border: none; padding: 8px 20px; border-radius: 20px; cursor: pointer; font-weight: bold; font-size: 14px; transition: 0.2s; } .btn-create-top:hover { background: #ff4760; }
.request-card { background: white; border-radius: 12px; box-shadow: 0 4px 15px rgba(0,0,0,0.03); margin-bottom: 20px; overflow: hidden; border: 1px solid #eee; transition: transform 0.2s; } .request-card:hover { transform: translateY(-3px); }
.request-card.pending { border-left: 5px solid #FA8C16; } .request-card.approved { border-left: 5px solid #52c41a; } .request-card.rejected { border-left: 5px solid #FF4D4F; }
.card-header { padding: 15px 20px; border-bottom: 1px solid #f5f5f5; display: flex; justify-content: space-between; align-items: center; font-size: 13px; }
.request-id { color: #999; font-family: monospace; } .status-badge { font-weight: bold; } .status-badge.pending { color: #FA8C16; } .status-badge.approved { color: #52c41a; } .status-badge.rejected { color: #FF4D4F; }
.card-body { padding: 20px; } .title { font-size: 18px; color: #333; margin-bottom: 15px; }
.info-row { display: flex; gap: 40px; margin-bottom: 20px; } .info-item { display: flex; flex-direction: column; gap: 5px; } .label { font-size: 12px; color: #999; } .value { font-size: 15px; color: #333; font-weight: 500; } 
.value.money { color: #999; font-weight: normal; } 
.value.raised { color: #52c41a; font-weight: bold; font-size: 16px; } 
.value.raised.loading { color: #ccc; font-size: 12px; font-weight: normal; }
.value.tag { background: #f0f0f0; padding: 2px 8px; border-radius: 4px; font-size: 12px; width: fit-content;}
.reject-reason-box { background: #FFF1F0; border: 1px solid #FFCCC7; padding: 12px; border-radius: 6px; font-size: 13px; color: #333; } .reason-label { color: #F5222D; font-weight: bold; margin-bottom: 4px; display: block; } .reject-reason-box p { margin: 0; color: #555; }
.card-footer { padding: 15px 20px; background: #fafafa; border-top: 1px solid #f0f0f0; display: flex; justify-content: flex-end; }
.action-group { display: flex; gap: 10px; }
.btn-text { background: none; border: none; color: #999; cursor: default; }
.btn-outline { background: white; border: 1px solid #FF6B81; color: #FF6B81; padding: 6px 16px; border-radius: 20px; cursor: pointer; transition: 0.2s; } .btn-outline:hover { background: #FFF0F5; }
.btn-outline.blue { border-color: #1890ff; color: #1890ff; } .btn-outline.blue:hover { background: #e6f7ff; }
.btn-outline.green { border-color: #52c41a; color: #52c41a; } .btn-outline.green:hover { background: #f6ffed; }
.btn-primary { background: linear-gradient(135deg, #FF6B81 0%, #FF8FA3 100%); color: white; border: none; padding: 6px 16px; border-radius: 20px; cursor: pointer; transition: 0.2s; box-shadow: 0 4px 10px rgba(255, 107, 129, 0.3); } .btn-primary:hover { transform: translateY(-1px); }
.empty-state { text-align: center; padding: 60px 0; color: #999; } .empty-icon { font-size: 60px; margin-bottom: 20px; } .empty-state h3 { color: #333; margin-bottom: 10px; }
.btn-create { margin-top: 20px; background: #FF6B81; color: white; border: none; padding: 12px 30px; border-radius: 30px; font-size: 16px; cursor: pointer; font-weight: bold; }
.modal-overlay { position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.5); backdrop-filter: blur(2px); z-index: 2000; display: flex; justify-content: center; align-items: center; }
.update-box { background: white; width: 450px; padding: 30px; border-radius: 12px; box-shadow: 0 10px 30px rgba(0,0,0,0.2); }
.update-box h3 { margin: 0 0 5px; }
.project-name { background: #f5f5f5; padding: 8px; border-radius: 4px; font-size: 13px; color: #666; margin-bottom: 20px; }
.form-item { margin-bottom: 15px; }
.form-item label { display: block; font-size: 13px; color: #333; margin-bottom: 5px; font-weight: bold; }
.form-item input, .form-item textarea { width: 100%; padding: 10px; border: 1px solid #ddd; border-radius: 6px; outline: none; }
.form-item textarea { height: 100px; resize: none; }
.modal-footer { display: flex; gap: 10px; margin-top: 20px; }
.btn-cancel { flex: 1; padding: 10px; background: #f5f5f5; border: 1px solid #ddd; border-radius: 6px; cursor: pointer; }
.btn-submit { flex: 1; padding: 10px; background: #1890ff; color: white; border: none; border-radius: 6px; cursor: pointer; font-weight: bold; }
</style>