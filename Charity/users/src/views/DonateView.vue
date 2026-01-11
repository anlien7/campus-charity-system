<template>
  <div class="donate-container">
    
    <div class="filter-section">
      <div class="search-box">
        <span class="search-icon">🔍</span>
        <input type="text" v-model="searchQuery" placeholder="搜索感兴趣的公益项目..." />
      </div>
      <div class="category-tabs">
        <button 
          v-for="cat in categories" 
          :key="cat"
          :class="{ active: currentCategory === cat }"
          @click="currentCategory = cat"
        >
          {{ cat }}
        </button>
      </div>
    </div>

    <div class="project-grid">
      <div v-for="item in filteredList" :key="item.id" class="project-card" @click="goToDetail(item.id)">
        
        <div class="card-image" :style="{ backgroundImage: `url(${item.image})` }">
          <div class="status-tag">🔥 募捐中</div>
          <div class="days-tag">🕒 剩余 {{ item.daysLeft }} 天</div> <div class="category-tag">{{ item.category }}</div>
        </div>

        <div class="card-content">
          <h3 class="card-title">{{ item.title }}</h3>
          
          <div class="creator-row">
            <div class="creator-avatar">{{ item.creator[0] }}</div>
            <span class="creator-name">{{ item.creator }}</span>
            <span class="verified-icon">✅ 已认证</span>
          </div>

          <p class="card-desc">{{ item.desc }}</p>
          
          <div class="progress-box">
            <div class="progress-bar">
              <div class="fill" :style="{ width: calculatePercent(item.raised, item.target) + '%' }"></div>
            </div>
            <div class="progress-text">
              <span>已筹 <strong class="highlight">{{ item.raised }}</strong> ETH</span>
              <span class="target-text">目标 {{ item.target }} ETH</span>
            </div>
          </div>

          <div class="divider"></div>

          <div class="card-footer">
            <div class="footer-stats">
              <span class="stat-item">❤️ <strong>{{ item.donors }}</strong> 支持</span>
            </div>
            
            <button class="btn-detail-pink" @click.stop="goToDetail(item.id)">
              查看详情 & 捐赠
            </button>
          </div>
        </div>

      </div>
    </div>

    <div v-if="filteredList.length === 0" class="empty-state">
      <div class="empty-emoji">📂</div>
      <p>未找到相关项目</p>
    </div>

  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import axios from 'axios'
import { ethers } from 'ethers'  // 👈 1. 引入 ethers

// 👈 2. 引入合约 ABI (请确保路径正确)
import CharityArtifact from '../assets/CampusCharity.json'

const router = useRouter()

// 后端地址
const API_BASE_URL = 'http://localhost:3000'
// 合约地址
const CONTRACT_ADDRESS = "0xA5ed4b48b892E6B6f109F6F877Ab8Cb2c87fc5D9"

// --- 跳转逻辑 ---
const goToDetail = (id) => {
  router.push(`/project/${id}`)
}

// --- 状态数据 ---
const searchQuery = ref('')
const currentCategory = ref('全部')
const categories = ['全部', '医疗救助', '助学圆梦', '自然灾害', '公益建设']
const loading = ref(false)
const projects = ref([])

// --- 核心：从后端获取真实数据 + 从区块链获取资金数据 ---
const fetchProjects = async () => {
  loading.value = true
  try {
    // 1. 请求后端数据库，获取项目基本信息
    const res = await axios.get(`${API_BASE_URL}/help/list`, {
      params: { status: 1 } 
    })
    
    // 2. 准备区块链连接 (只读模式即可)
    let contract = null
    if (window.ethereum) {
        const provider = new ethers.BrowserProvider(window.ethereum)
        contract = new ethers.Contract(CONTRACT_ADDRESS, CharityArtifact.abi, provider)
    }

    // 3. 数据清洗与合并 (使用 Promise.all 并行处理链上查询)
    // 👇👇👇 这里的逻辑完全重写了，以支持图片和链上数据 👇👇👇
    const rawList = res.data
    
    // 我们用 map 转换每个项目，同时去链上查数据
    const processedList = await Promise.all(rawList.map(async (item) => {
        
        // --- A. 图片处理逻辑 (修复图片不显示) ---
        // 逻辑：如果 item.image 存在且以 http 开头，说明是本地上传的完整链接 -> 直接用
        // 否则，如果 item.ipfsCid 存在，说明是旧版 IPFS -> 拼接 ipfs.io
        let displayImage = 'https://via.placeholder.com/400x200'
        
        if (item.image && (item.image.startsWith('http') || item.image.startsWith('/'))) {
            displayImage = item.image
        } else if (item.ipfsCid) {
            displayImage = `https://ipfs.io/ipfs/${item.ipfsCid}`
        }

        // --- B. 链上数据获取 (修复进度条) ---
        let raisedEth = '0.0'
        let donorCount = 0 // 暂时合约里可能没存人数，如果存了可以读
        
        if (contract) {
            try {
                // 对应 Solidity: campaigns(uint256 id)
                const campaign = await contract.campaigns(item.id)
                // 转换 Wei -> ETH
                raisedEth = ethers.formatEther(campaign.raisedAmount)
                // 你也可以在这里读取 campaign.deadline 来更精确计算剩余时间
            } catch (e) {
                console.log(`项目 ${item.id} 尚未上链或读取失败`)
            }
        }

        return {
            id: item.id,
            title: item.title,
            desc: item.description,
            category: item.category || '医疗救助',
            target: Number(item.target_amount),
            
            // 使用链上查到的真实数据
            raised: raisedEth,
            donors: donorCount, 
            
            image: displayImage,
            daysLeft: calculateDaysLeft(item.created_at),
            creator: formatAddress(item.userWallet)
        }
    }))

    projects.value = processedList

  } catch (error) {
    console.error('获取项目列表失败:', error)
  } finally {
    loading.value = false
  }
}

// --- 辅助函数 ---

// 计算百分比 (防止分母为0或NaN)
const calculatePercent = (raised, target) => {
    const r = parseFloat(raised)
    const t = parseFloat(target)
    if (!t || t === 0) return 0
    const p = (r / t) * 100
    return p > 100 ? 100 : p // 这里的进度条最高显示 100%
}

const calculateDaysLeft = (createTime) => {
  if (!createTime) return 30
  // 兼容 NestJS 默认的 createdAt (驼峰) 或 created_at (下划线)
  const timeStr = createTime
  const start = new Date(timeStr).getTime()
  const end = start + (30 * 24 * 60 * 60 * 1000)
  const now = new Date().getTime()
  const left = Math.ceil((end - now) / (1000 * 60 * 60 * 24))
  return left > 0 ? left : 0
}

const formatAddress = (addr) => {
  if (!addr) return '爱心人士'
  return addr.substring(0, 4) + '...' + addr.substring(addr.length - 4)
}

// --- 筛选逻辑 ---
const filteredList = computed(() => {
  return projects.value.filter(item => {
    const matchCat = currentCategory.value === '全部' || item.category === currentCategory.value
    const matchSearch = item.title.includes(searchQuery.value) || (item.desc && item.desc.includes(searchQuery.value))
    return matchCat && matchSearch
  })
})

onMounted(() => {
  fetchProjects()
})
</script>

<style scoped>
/* 保持你的样式完全不变 */
.donate-container {
  min-height: calc(100vh - 70px);
  background-color: #f7f9fc;
  padding: 30px 20px;
}

.filter-section {
  max-width: 1200px; margin: 0 auto 30px;
  display: flex; flex-direction: column; gap: 20px; align-items: center;
}
.search-box {
  position: relative; width: 100%; max-width: 500px;
}
.search-icon { position: absolute; left: 15px; top: 12px; color: #999; }
.search-box input {
  width: 100%; padding: 12px 12px 12px 45px; border-radius: 30px; border: 1px solid #ddd;
  font-size: 16px; transition: 0.3s;
}
.search-box input:focus { border-color: #FF6B81; box-shadow: 0 0 0 3px rgba(255,107,129,0.1); outline: none; }

.category-tabs { display: flex; gap: 10px; flex-wrap: wrap; justify-content: center; }
.category-tabs button {
  padding: 8px 20px; border-radius: 20px; border: 1px solid #eee; background: white; color: #666;
  cursor: pointer; transition: 0.2s;
}
.category-tabs button.active { background: #FF6B81; color: white; border-color: #FF6B81; }
.category-tabs button:hover:not(.active) { background: #fff0f5; color: #FF6B81; }

.project-grid {
  max-width: 1200px; margin: 0 auto;
  display: grid; grid-template-columns: repeat(auto-fill, minmax(340px, 1fr)); gap: 25px;
}

.project-card {
  background: white; border-radius: 16px; overflow: hidden;
  box-shadow: 0 4px 15px rgba(0,0,0,0.03); transition: transform 0.3s, box-shadow 0.3s;
  display: flex; flex-direction: column; cursor: pointer; border: 1px solid #f0f0f0;
}
.project-card:hover { transform: translateY(-5px); box-shadow: 0 12px 30px rgba(0,0,0,0.08); }

.card-image {
  height: 200px; background-size: cover; background-position: center; position: relative;
}
.status-tag { position: absolute; top: 10px; right: 10px; background: rgba(0,0,0,0.6); color: white; padding: 4px 10px; border-radius: 4px; font-size: 12px; font-weight: bold; }
.days-tag { position: absolute; top: 10px; left: 10px; background: rgba(255, 255, 255, 0.9); color: #333; padding: 4px 8px; border-radius: 4px; font-size: 12px; font-weight: bold; }
.category-tag { position: absolute; bottom: 10px; left: 10px; background: white; color: #FF6B81; padding: 4px 10px; border-radius: 12px; font-size: 12px; font-weight: bold; }

.card-content { padding: 20px; flex: 1; display: flex; flex-direction: column; }
.card-title {
  font-size: 18px; color: #333; margin: 0 0 12px; line-height: 1.4; font-weight: bold;
  display: -webkit-box; -webkit-line-clamp: 2; line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;
}

.creator-row { display: flex; align-items: center; gap: 8px; margin-bottom: 12px; font-size: 12px; }
.creator-avatar { width: 24px; height: 24px; background: #eee; border-radius: 50%; display: flex; align-items: center; justify-content: center; color: #666; font-weight: bold; }
.creator-name { color: #333; }
.verified-icon { color: #52c41a; background: #f6ffed; padding: 1px 4px; border-radius: 4px; font-size: 10px; }

.card-desc {
  font-size: 14px; color: #666; margin-bottom: 15px; line-height: 1.6;
  display: -webkit-box; -webkit-line-clamp: 2; line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;
  flex: 1;
}
.progress-box { margin-bottom: 15px; }
.progress-bar { height: 8px; background: #f0f0f0; border-radius: 4px; overflow: hidden; margin-bottom: 5px; }
.fill { height: 100%; background: linear-gradient(90deg, #FF6B81, #FF8FA3); border-radius: 4px; }
.progress-text { display: flex; justify-content: space-between; font-size: 12px; color: #666; }
.highlight { color: #FF6B81; font-weight: bold; font-size: 14px; }
.target-text { color: #999; }

.divider { height: 1px; background: #f5f5f5; margin-bottom: 15px; }

.card-footer { margin-top: auto; display: flex; flex-direction: column; gap: 10px; }
.footer-stats { display: flex; justify-content: space-between; font-size: 12px; color: #999; padding-left: 5px; }

.btn-detail-pink {
  width: 100%; padding: 12px 0; background-color: #FFF0F5; border: 1px solid #FFB6C1;
  color: #FF6B81; font-size: 16px; font-weight: bold; border-radius: 25px; cursor: pointer; transition: all 0.2s ease;
}

.btn-detail-pink:hover {
  background-color: #FFB6C1; color: white; transform: translateY(-2px); box-shadow: 0 4px 12px rgba(255, 182, 193, 0.4);
}

.empty-state { text-align: center; padding: 60px; color: #999; }
.empty-emoji { font-size: 48px; margin-bottom: 10px; }
</style>