<template>
  <div class="page-container">
    
    <div class="nav-header">
      <button class="btn-back" @click="goBack">
        <span class="icon">⬅</span> 返回列表
      </button>
      <div class="nav-title" :class="{ show: showNavTitle }">{{ projectData.title }}</div>
      <button class="btn-share">📤 分享</button>
    </div>

    <div class="hero-section" :style="{ backgroundImage: `url(${commonBgImage})` }">
      <div class="hero-overlay">
        <div class="hero-content">
          <span class="tag-pill">{{ projectData.category }}</span>
          <h1 class="hero-title">{{ projectData.title }}</h1>
          <div class="hero-meta">
            <span class="meta-item">📍 {{ projectData.location }}</span>
            <span class="meta-item">📅 {{ projectData.date }} 立项</span>
          </div>
        </div>
      </div>
    </div>

    <div class="main-layout single-column">
      
      <div class="creator-bar">
        <div class="avatar">{{ projectData.creator ? projectData.creator[0] : 'U' }}</div>
        <div class="creator-info">
          <div class="name">{{ projectData.creator }} <span class="verified">✅ 已实名认证</span></div>
          <div class="desc">我是受助人本人，承诺信息真实有效</div>
        </div>
      </div>

      <div class="content-tabs">
        <button 
          v-for="tab in tabs" :key="tab.key"
          :class="{ active: currentTab === tab.key }"
          @click="currentTab = tab.key"
        >
          {{ tab.label }}
        </button>
      </div>

      <div class="tab-body">
        
        <div v-if="currentTab === 'story'" class="story-content">
           <div v-if="projectData.story" v-html="projectData.story"></div>
           <p v-else>{{ projectData.desc }}</p>
        </div>
        
        <div v-if="currentTab === 'timeline'" class="timeline-content">
          <div class="timeline-box">
            <div 
              v-for="(event, index) in projectData.timeline" 
              :key="index" 
              class="tl-item"
            >
              <div class="tl-time">
                <div class="date">{{ event.date }}</div>
                <div class="year">{{ event.year }}</div>
              </div>
              
              <div class="tl-axis">
                <div class="line"></div>
                <div class="dot" :class="event.type"></div>
              </div>
              
              <div class="tl-card">
                <div class="tl-header">
                  <span class="tl-tag" :class="event.type">
                    {{ event.type === 'system' ? '系统节点' : '最新进展' }}
                  </span>
                  <h3>{{ event.title }}</h3>
                </div>
                <p class="tl-desc">{{ event.content }}</p>
                <div v-if="event.image" class="tl-img-box">
                  <img :src="event.image" alt="进展图片" />
                </div>
              </div>
            </div>
            
            <div class="tl-end">
              <div class="end-dot"></div>
              <span>持续更新中...</span>
            </div>
          </div>
        </div>

        <div v-if="currentTab === 'proof'" class="proof-content">
          <div class="proof-grid">
            <div 
              class="proof-item upload-box" 
              v-for="(imgUrl, index) in projectData.proofs" 
              :key="index"
              @click="triggerUpload(index)"
            >
              <img v-if="imgUrl" :src="imgUrl" class="proof-img" />
              
              <div v-else class="upload-placeholder">
                <span class="icon">📷</span>
                <span>上传证明 {{ index + 1 }}</span>
              </div>
            </div>
          </div>
          <input 
            type="file" 
            ref="fileInput" 
            style="display: none" 
            accept="image/*"
            @change="handleFileChange" 
          />
          <p class="upload-tip">* 点击上方框框即可上传医疗证明/身份证明，上传后自动保存。</p>
        </div>
        <div v-if="currentTab === 'records'" class="record-content">
          <div class="record-list">
            <div v-for="(item, idx) in projectData.records" :key="idx" class="record-row">
              <div class="record-user">
                <div class="dot"></div> {{ formatAddress(item.address) }}
              </div>
              <div class="record-amount">捐赠了 <strong>{{ item.amount }} ETH</strong></div>
              <div class="record-time">{{ item.time }}</div>
            </div>
            <div v-if="projectData.records.length === 0" style="text-align:center; color:#999; padding:20px;">
                暂无记录，快来抢占沙发！
            </div>
          </div>
        </div>
      </div>

      <div class="bottom-safe-tip">
        🛡️ 本项目信息已通过平台及链上双重核验，善款由智能合约托管。
      </div>
    </div>

    <button class="fixed-donate-btn" @click="openCardModal">
      ❤ 立即捐赠
    </button>

    <Transition name="pop">
      <div v-if="showCardModal" class="modal-mask z-high" @click.self="closeCardModal">
        <div class="card-modal-box">
          <button class="close-icon-card" @click="closeCardModal">×</button>
          <div class="donate-card-content">
            <h3>项目筹款概览</h3>
            <div class="progress-section">
              <div class="stat-row">
                <div class="raised-wrap">
                  <span class="currency">Ξ</span><span class="amount">{{ projectData.raised }}</span>
                </div>
                <div class="target-wrap">目标 {{ projectData.target }} ETH</div>
              </div>
              <div class="progress-bar"><div class="fill" :style="{ width: percent > 100 ? 100 : percent + '%' }"></div></div>
              <div class="percent-text">已完成 {{ percent }}%</div>
            </div>
            <div class="data-grid">
              <div class="data-item"><strong>{{ projectData.donorCount }}</strong><span>爱心份数</span></div>
              <div class="data-item"><strong>{{ projectData.daysLeft }}</strong><span>剩余天数</span></div>
            </div>
            <button class="btn-donate-main" @click="switchToPayModal">下一步：选择金额</button>
            <p class="safe-tip">🛡️ 善款由智能合约直接管理，安全透明</p>
          </div>
        </div>
      </div>
    </Transition>

    <Transition name="fade">
      <div v-if="showDonateModal" class="modal-mask z-super" @click.self="closeModal">
        <div class="modal-box pay-box">
          <div class="modal-header">
            <h3>感谢您的爱心</h3>
            <button class="close-icon" @click="closeModal">×</button>
          </div>
          <div class="modal-body">
            <p class="project-name">项目：{{ projectData.title }}</p>
            <label>选择捐赠金额 (ETH)</label>
            <div class="amount-options">
              <button v-for="amt in [0.01, 0.05, 0.1, 0.5]" :key="amt" :class="{ selected: selectedAmount === amt }" @click="selectedAmount = amt">{{ amt }}</button>
            </div>
            <label>或 自定义金额</label>
            <div class="input-wrap"><input type="number" v-model="selectedAmount" placeholder="0.00" step="0.001" /><span class="suffix">ETH</span></div>
            <div class="message-wrap"><textarea placeholder="写一句祝福的话吧... (可选)"></textarea></div>
          </div>
          <div class="modal-footer">
            <div class="total">总计: <strong>{{ selectedAmount || 0 }} ETH</strong></div>
            <button class="btn-confirm-pay" @click="handlePay" :disabled="payLoading">
                {{ payLoading ? '交易确认中...' : '确认支付 (MetaMask)' }}
            </button>
          </div>
        </div>
      </div>
    </Transition>

  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ethers } from 'ethers' 
import axios from 'axios'       

import CharityArtifact from '../assets/CampusCharity.json'

const CONTRACT_ADDRESS = "0xA5ed4b48b892E6B6f109F6F877Ab8Cb2c87fc5D9" 
const commonBgImage = 'https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&q=80&w=1200'
const API_BASE_URL = 'http://localhost:3000'

const router = useRouter()
const route = useRoute()
const projectId = route.params.id

// 状态变量
const showNavTitle = ref(false)
const showCardModal = ref(false)
const showDonateModal = ref(false)
const selectedAmount = ref(0.01)
const currentTab = ref('story') 
const payLoading = ref(false)

// 文件上传相关
const fileInput = ref(null)
const currentUploadIndex = ref(0) // 记录当前点击的是第几个框

const tabs = [
  { key: 'story', label: '项目故事' },
  { key: 'timeline', label: '项目进展' }, 
  { key: 'proof', label: '相关证明' },
]

// 数据初始化
const projectData = ref({
  id: projectId,
  title: '加载中...', 
  category: '...',
  location: '未知',
  date: '...',
  creator: '...',
  image: 'https://via.placeholder.com/800x400',
  target: 0,
  raised: 0,
  donorCount: 0,
  daysLeft: 0,
  desc: '',
  story: '',
  timeline: [], 
  records: [],
  proofs: ['', '', ''] // 👈 新增：存储3张证明图片的URL，初始为空
})

// 计算筹款百分比
const percent = computed(() => {
    if (Number(projectData.value.target) === 0) return 0
    return ((Number(projectData.value.raised) / Number(projectData.value.target)) * 100).toFixed(1)
})

// ---------------------------------------------------------
// 初始化数据
// ---------------------------------------------------------
const initData = async () => {
  try {
    console.log(`📡 正在请求后端详情: ${API_BASE_URL}/help/${projectId}`)
    const res = await axios.get(`${API_BASE_URL}/help/${projectId}`)
    const data = res.data

    const createTime = new Date(data.created_at || data.createdAt) // 兼容两种写法
    
    // 如果后端返回了 proofs 数组，就用后端的，否则用默认的空数组
    // 注意：你需要确保后端 Entity 里加了 proofs 字段(json类型或关联表)
    const loadedProofs = data.proofs || ['', '', '']

    projectData.value = {
      ...projectData.value,
      title: data.title,
      desc: data.description,
      target: data.target_amount, 
      category: data.category || '医疗救助',
      image: data.ipfsCid ? `https://ipfs.io/ipfs/${data.ipfsCid}` : 'https://via.placeholder.com/800x400',
      date: createTime.toLocaleDateString(),
      creator: data.userWallet ? formatAddress(data.userWallet) : '爱心发起人',
      proofs: loadedProofs 
    }

    // 🌟🌟🌟 修复 NaN 问题：系统节点 🌟🌟🌟
    const systemEvent = {
        date: `${createTime.getMonth() + 1}/${createTime.getDate()}`, 
        year: `${createTime.getFullYear()}`,
        type: 'system', 
        title: '项目立项',
        content: '项目已通过平台审核，开启募捐通道。'
    }

    // 获取用户发布的动态
    let userEvents = []
    try {
        const updatesRes = await axios.get(`${API_BASE_URL}/help/updates`, {
            params: { projectId: projectId }
        })
        
        userEvents = updatesRes.data.map(update => {
            // 🌟🌟🌟 重点修复：字段名 created_at -> createdAt 🌟🌟🌟
            // 如果你后端返回的是 update.createdAt (TypeORM 默认驼峰)，这里必须改
            // 如果不确定，可以用 update.createdAt || update.created_at
            const timeStr = update.createdAt || update.created_at
            const d = new Date(timeStr)

            return {
                date: isNaN(d.getTime()) ? '未知' : `${d.getMonth() + 1}/${d.getDate()}`,
                year: isNaN(d.getTime()) ? '----' : `${d.getFullYear()}`,
                type: 'user', 
                title: update.title,
                content: update.content,
                image: update.image 
            }
        })
    } catch (e) {
        console.log("暂无动态或接口未联通")
    }

    projectData.value.timeline = [...userEvents, systemEvent]

  } catch (error) {
    console.warn("⚠️ 后端数据加载失败", error)
  }

  // --- 链上数据部分 (保持不变) ---
  try {
    if(window.ethereum) {
        const provider = new ethers.BrowserProvider(window.ethereum)
        const contract = new ethers.Contract(CONTRACT_ADDRESS, CharityArtifact.abi, provider)
        const campaign = await contract.campaigns(projectId)
        const raisedEth = ethers.formatEther(campaign.raisedAmount)
        const targetEth = ethers.formatEther(campaign.targetAmount)
        projectData.value.raised = raisedEth
        if (Number(targetEth) > 0) projectData.value.target = targetEth 
        const deadline = Number(campaign.deadline)
        const now = Math.floor(Date.now() / 1000)
        const leftSeconds = deadline - now
        projectData.value.daysLeft = leftSeconds > 0 ? Math.ceil(leftSeconds / 86400) : 0
    }
  } catch (error) {
    console.error("❌ 链上数据加载失败:", error)
  }
}

// ---------------------------------------------------------
// 👇👇👇 新增：图片上传逻辑 👇👇👇
// ---------------------------------------------------------

// 1. 点击框框，触发文件选择
const triggerUpload = (index) => {
  currentUploadIndex.value = index
  fileInput.value.click() // 模拟点击隐藏的 input
}

// 2. 选中文件后
const handleFileChange = async (event) => {
  const file = event.target.files[0]
  if (!file) return

  // 这里的 FormData 用于发送文件给后端
  const formData = new FormData()
  formData.append('file', file)
  formData.append('projectId', projectId)
  formData.append('index', currentUploadIndex.value) // 告诉后端是第几张图

  try {
    alert('正在上传图片，请稍候...')
    
    // 假设你后端有一个上传接口 POST /help/upload-proof
    // 如果还没有，你需要去后端写一个
    const res = await axios.post(`${API_BASE_URL}/help/upload-proof`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    })

    // 假设后端返回 { url: 'https://...' }
    const newUrl = res.data.url
    
    // 更新前端显示
    projectData.value.proofs[currentUploadIndex.value] = newUrl
    alert('上传成功！')

  } catch (error) {
    console.error(error)
    alert('上传失败，请检查后端接口')
    
    // --- 模拟测试用 (如果没有后端接口，取消下面注释可看效果) ---
    // const fakeUrl = URL.createObjectURL(file)
    // projectData.value.proofs[currentUploadIndex.value] = fakeUrl
  } finally {
    // 清空 input，允许重复选择同一文件
    event.target.value = ''
  }
}

// ---------------------------------------------------------

// 支付逻辑 (保持不变)
const handlePay = async () => {
    if (!selectedAmount.value || selectedAmount.value <= 0) return alert('请输入有效的金额')
    if (!window.ethereum) return alert('请安装 MetaMask!')
    try {
        payLoading.value = true
        const provider = new ethers.BrowserProvider(window.ethereum)
        const signer = await provider.getSigner()
        const contract = new ethers.Contract(CONTRACT_ADDRESS, CharityArtifact.abi, signer)
        const valueToSend = ethers.parseEther(selectedAmount.value.toString())
        const tx = await contract.donate(projectId, { value: valueToSend })
        showDonateModal.value = false
        alert(`交易已发送！\n请等待区块确认...`)
        await tx.wait()
        alert("🎉 捐赠成功！")
        initData() 
    } catch (error) {
        console.error(error)
        alert("支付失败: " + (error.reason || error.message))
    } finally {
        payLoading.value = false
    }
}

const goBack = () => router.back()
const openCardModal = () => showCardModal.value = true
const closeCardModal = () => showCardModal.value = false
const switchToPayModal = () => { showCardModal.value = false; setTimeout(() => showDonateModal.value = true, 100) }
const closeModal = () => showDonateModal.value = false
const formatAddress = (addr) => addr ? addr.substring(0, 6) + '...' + addr.substring(addr.length - 4) : ''
const handleScroll = () => showNavTitle.value = window.scrollY > 300

onMounted(() => {
  window.addEventListener('scroll', handleScroll)
  initData()
})

onUnmounted(() => window.removeEventListener('scroll', handleScroll))
</script>

<style scoped>
/* 保持原有样式 */
.page-container { background-color: #f8f9fa; min-height: 100vh; position: relative; padding-bottom: 100px; }
.nav-header { position: fixed; top: 0; left: 0; width: 100%; height: 60px; display: flex; justify-content: space-between; align-items: center; padding: 0 20px; z-index: 80; background: rgba(255, 255, 255, 0.85); backdrop-filter: blur(10px); box-shadow: 0 1px 0 rgba(0,0,0,0.05); }
.btn-back, .btn-share { background: rgba(255,255,255,0.9); border: 1px solid #eee; padding: 8px 16px; border-radius: 20px; cursor: pointer; font-size: 14px; color: #333; transition: 0.2s; display: flex; align-items: center; gap: 5px; font-weight: 500; box-shadow: 0 2px 5px rgba(0,0,0,0.05); }
.btn-back:hover { background: #fff; transform: translateY(-1px); }
.nav-title { font-weight: bold; font-size: 16px; opacity: 0; transform: translateY(10px); transition: 0.3s; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 60%; }
.nav-title.show { opacity: 1; transform: translateY(0); }
.hero-section { height: 500px; background-size: cover; background-position: center center; background-attachment: fixed; position: relative; }
.hero-overlay { position: absolute; bottom: 0; left: 0; width: 100%; height: 100%; background: linear-gradient(to bottom, rgba(0,0,0,0) 40%, rgba(0,0,0,0.8) 100%); display: flex; flex-direction: column; justify-content: flex-end; padding-bottom: 50px; }
.hero-content { color: white; width: 100%; max-width: 900px; margin: 0 auto; padding: 0 20px; }
.tag-pill { background: #FF6B81; padding: 4px 10px; border-radius: 4px; font-size: 12px; font-weight: bold; margin-bottom: 15px; display: inline-block; }
.hero-title { font-size: 32px; margin: 0 0 15px 0; line-height: 1.3; text-shadow: 0 2px 4px rgba(0,0,0,0.3); }
.hero-meta { display: flex; gap: 20px; font-size: 14px; opacity: 0.9; }
.main-layout.single-column { max-width: 900px; margin: -40px auto 0; padding: 0 20px; position: relative; z-index: 10; display: flex; flex-direction: column; gap: 25px; }
.creator-bar, .tab-body { background: white; border-radius: 16px; box-shadow: 0 4px 20px rgba(0,0,0,0.05); }
.creator-bar { padding: 25px; display: flex; align-items: center; gap: 15px; }
.avatar { width: 56px; height: 56px; background: #f0f2f5; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 22px; color: #666; border: 3px solid white; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
.creator-info .name { font-weight: bold; font-size: 18px; margin-bottom: 4px; }
.verified { color: #52c41a; font-size: 12px; background: #f6ffed; padding: 2px 6px; border-radius: 4px; font-weight: normal; margin-left: 5px; }
.creator-info .desc { font-size: 14px; color: #999; }
.content-tabs { display: flex; gap: 30px; border-bottom: 1px solid #eee; margin-bottom: 0; padding: 0 20px; background: #fafafa; border-radius: 16px 16px 0 0; border: 1px solid #eee; border-bottom: none; }
.content-tabs button { background: none; border: none; padding: 15px 5px; font-size: 16px; color: #666; cursor: pointer; border-bottom: 3px solid transparent; transition: 0.2s; font-weight: 500; }
.content-tabs button.active { color: #FF6B81; font-weight: bold; border-bottom-color: #FF6B81; }
.tab-body { padding: 30px; border-radius: 0 0 16px 16px; margin-top: -1px; border: 1px solid #eee; border-top: none; }
.story-content { line-height: 1.8; color: #444; font-size: 16px; }
.story-content :deep(p) { margin-bottom: 1.5em; } .story-content :deep(h3) { margin: 1.5em 0 1em; color: #333; }

/* 👇👇👇 修改了 Proof 的样式，使其支持图片显示和点击上传 👇👇👇 */
.proof-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 15px; }
.proof-item { 
  background: #f9f9f9; 
  height: 140px; 
  border: 2px dashed #e0e0e0; 
  border-radius: 12px; 
  overflow: hidden; 
  position: relative;
  transition: 0.2s;
  cursor: pointer; /* 变为小手 */
}
.proof-item:hover { border-color: #FF6B81; background: #fff0f5; }
.upload-placeholder {
  display: flex; 
  flex-direction: column; 
  align-items: center; 
  justify-content: center; 
  height: 100%; 
  color: #999; 
  font-size: 13px;
}
.upload-placeholder .icon { font-size: 24px; margin-bottom: 5px; }
.proof-img { width: 100%; height: 100%; object-fit: cover; }
.upload-tip { font-size: 12px; color: #999; margin-top: 15px; text-align: center; }
/* 👆👆👆 修改结束 👆👆👆 */

.record-row { display: flex; justify-content: space-between; padding: 15px 0; border-bottom: 1px solid #f5f5f5; }
.record-user { display: flex; align-items: center; gap: 8px; font-family: monospace; }
.dot { width: 8px; height: 8px; background: #eee; border-radius: 50%; }
.record-amount { color: #FF6B81; } .record-time { color: #999; font-size: 12px; }
.bottom-safe-tip { text-align: center; margin-top: 20px; color: #999; font-size: 13px; }
.fixed-donate-btn { position: fixed; bottom: 30px; right: 30px; z-index: 90; background: linear-gradient(135deg, #FF6B81 0%, #FF8FA3 100%); color: white; border: none; padding: 16px 40px; border-radius: 50px; font-size: 20px; font-weight: bold; cursor: pointer; box-shadow: 0 8px 25px rgba(255, 107, 129, 0.5); transition: all 0.3s; display: flex; align-items: center; gap: 8px; }
.fixed-donate-btn:hover { transform: translateY(-5px) scale(1.05); box-shadow: 0 12px 35px rgba(255, 107, 129, 0.6); }

.timeline-box { padding: 10px 0; }
.tl-item { display: flex; margin-bottom: 30px; }
.tl-time { width: 70px; text-align: right; padding-right: 15px; padding-top: 15px; }
.tl-time .date { font-weight: bold; font-size: 16px; color: #333; }
.tl-time .year { font-size: 12px; color: #999; }
.tl-axis { display: flex; flex-direction: column; align-items: center; width: 30px; position: relative; }
.tl-axis .line { position: absolute; top: 15px; bottom: -45px; width: 2px; background: #eee; z-index: 1; }
.tl-item:last-child .line { display: none; }
.tl-axis .dot { width: 14px; height: 14px; border-radius: 50%; background: #ddd; z-index: 2; border: 3px solid white; box-shadow: 0 0 0 1px #eee; margin-top: 20px; }
.tl-axis .dot.user { background: #FF6B81; box-shadow: 0 0 0 3px rgba(255,107,129,0.2); }
.tl-axis .dot.system { background: #52c41a; box-shadow: 0 0 0 3px rgba(82,196,26,0.2); }
.tl-card { flex: 1; background: #f9fafb; padding: 20px; border-radius: 12px; margin-left: 15px; position: relative; }
.tl-card::before { content: ''; position: absolute; top: 24px; left: -8px; width: 16px; height: 16px; background: #f9fafb; transform: rotate(45deg); border-radius: 2px; }
.tl-header { display: flex; align-items: center; gap: 10px; margin-bottom: 10px; flex-wrap: wrap; }
.tl-header h3 { margin: 0; font-size: 16px; color: #333; }
.tl-tag { font-size: 11px; padding: 2px 8px; border-radius: 4px; color: white; }
.tl-tag.user { background: #FF6B81; } .tl-tag.system { background: #52c41a; }
.tl-desc { color: #555; font-size: 14px; line-height: 1.6; margin: 0; }
.tl-img-box { margin-top: 15px; }
.tl-img-box img { max-width: 100%; border-radius: 8px; max-height: 200px; object-fit: cover; border: 1px solid #eee; }
.tl-end { display: flex; flex-direction: column; align-items: center; margin-left: 95px; margin-top: 10px; color: #ccc; font-size: 12px; gap: 5px; }
.end-dot { width: 6px; height: 6px; background: #eee; border-radius: 50%; }

.modal-mask { position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.6); backdrop-filter: blur(5px); display: flex; justify-content: center; align-items: center; }
.z-high { z-index: 2000; } .z-super { z-index: 2100; }
.card-modal-box { background: white; width: 90%; max-width: 400px; border-radius: 24px; padding: 30px; box-shadow: 0 25px 50px rgba(0,0,0,0.2); position: relative; }
.close-icon-card { position: absolute; top: 15px; right: 15px; background: #f5f5f5; border: none; width: 30px; height: 30px; border-radius: 50%; font-size: 20px; color: #666; cursor: pointer; display: flex; align-items: center; justify-content: center; transition: 0.2s; }
.close-icon-card:hover { background: #eee; color: #333; }
.donate-card-content h3 { text-align: center; margin: 0 0 25px 0; color: #333; }
.stat-row { display: flex; justify-content: space-between; align-items: flex-end; margin-bottom: 10px; }
.currency { font-size: 20px; color: #FF6B81; margin-right: 5px; } .amount { font-size: 36px; font-weight: bold; color: #333; line-height: 1; } .target-wrap { color: #999; font-size: 14px; }
.progress-bar { height: 10px; background: #f5f5f5; border-radius: 5px; overflow: hidden; margin-bottom: 8px; } .fill { height: 100%; background: linear-gradient(90deg, #FF6B81, #FF8FA3); border-radius: 5px; } .percent-text { font-size: 12px; color: #999; text-align: right; margin-bottom: 25px; }
.data-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 15px; margin-bottom: 25px; background: #f8f9fa; padding: 15px; border-radius: 10px; } .data-item { display: flex; flex-direction: column; align-items: center; } .data-item strong { font-size: 20px; color: #333; } .data-item span { font-size: 12px; color: #999; margin-top: 4px; }
.btn-donate-main { width: 100%; padding: 16px; background: #FF6B81; color: white; border: none; border-radius: 30px; font-size: 18px; font-weight: bold; cursor: pointer; transition: 0.2s; box-shadow: 0 6px 20px rgba(255, 107, 129, 0.4); } .btn-donate-main:hover { background: #ff526c; transform: translateY(-2px); }
.safe-tip { text-align: center; color: #bbb; font-size: 12px; margin-top: 15px; }
.modal-box.pay-box { background: white; width: 420px; border-radius: 20px; padding: 25px; }
.modal-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; } .close-icon { background: none; border: none; font-size: 24px; cursor: pointer; color: #999; }
.project-name { background: #f9f9f9; padding: 10px; border-radius: 8px; color: #666; font-size: 13px; margin-bottom: 20px; }
.amount-options { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin-bottom: 15px; } .amount-options button { padding: 10px 0; border: 1px solid #eee; background: white; border-radius: 8px; cursor: pointer; transition: 0.2s; } .amount-options button.selected { border-color: #FF6B81; background: #fff0f5; color: #FF6B81; font-weight: bold; }
.input-wrap { position: relative; margin-bottom: 20px; } .input-wrap input { width: 100%; padding: 12px; padding-right: 50px; border: 1px solid #ddd; border-radius: 8px; outline: none; } .input-wrap input:focus { border-color: #FF6B81; } .suffix { position: absolute; right: 15px; top: 12px; color: #999; font-weight: bold; }
.message-wrap textarea { width: 100%; height: 80px; padding: 10px; border: 1px solid #eee; border-radius: 8px; resize: none; outline: none; }
.modal-footer { margin-top: 20px; display: flex; justify-content: space-between; align-items: center; border-top: 1px solid #eee; padding-top: 20px; } .total strong { font-size: 18px; color: #FF6B81; }
.btn-confirm-pay { background: #333; color: white; border: none; padding: 10px 24px; border-radius: 20px; cursor: pointer; font-weight: bold; }
.btn-confirm-pay:disabled { opacity: 0.6; cursor: not-allowed; }
.pop-enter-active, .pop-leave-active { transition: all 0.3s cubic-bezier(0.18, 0.89, 0.32, 1.28); } .pop-enter-from, .pop-leave-to { opacity: 0; transform: scale(0.9) translateY(20px); }
.fade-enter-active, .fade-leave-active { transition: opacity 0.2s; } .fade-enter-from, .fade-leave-to { opacity: 0; }
</style>