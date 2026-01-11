<template>
  <div>
    <div 
      class="drawer-overlay" 
      :class="{ open: isOpen }" 
      @click="close"
    ></div>

    <div class="user-drawer" :class="{ open: isOpen }">
      
      <div class="drawer-header">
        <button v-if="currentView !== 'main'" class="back-btn" @click="goBack">
          <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor">
            <path d="M15.41 7.41L14 6l-6 6 6 6 1.41-1.41L10.83 12z"/>
          </svg>
        </button>

        <div class="header-title">
          <h3 v-if="currentView === 'main'">个人中心</h3>
          <h3 v-else-if="currentView === 'wallet'">钱包管理</h3>
          <h3 v-else-if="currentView === 'profile'">个人信息</h3>
          <h3 v-else-if="currentView === 'records'">业务记录</h3>
        </div>
        
        <button class="close-btn" @click="close">×</button>
      </div>

      <div class="drawer-content">
        
        <div v-if="currentView === 'main'" class="menu-list-container">
          
          <div class="user-overview-card">
             <div class="avatar-box">
              <div v-if="address" class="avatar-img donor">
                {{ username ? username[0].toUpperCase() : 'U' }}
              </div>
              <div v-else class="avatar-img default">?</div>
            </div>
            <div class="user-text">
              <div class="name">{{ address ? (username || '链上用户') : '未登录' }}</div>
              <div class="addr-tiny" v-if="address">{{ formatAddress(address) }}</div>
            </div>
          </div>

          <div class="nav-menu">
            <div class="nav-item" @click="currentView = 'wallet'">
              <div class="icon-bg pink">🦊</div>
              <div class="nav-text">
                <span>钱包连接</span>
                <small v-if="address" class="status-on">已连接</small>
                <small v-else class="status-off">未连接</small>
              </div>
              <span class="arrow">&gt;</span>
            </div>

            <div class="nav-item" @click="currentView = 'profile'">
              <div class="icon-bg blue">📝</div>
              <div class="nav-text">
                <span>个人信息</span>
                <small>完善联系方式 (审核用)</small>
              </div>
              <span class="arrow">&gt;</span>
            </div>

            <div class="nav-item" @click="currentView = 'records'">
              <div class="icon-bg green">📊</div>
              <div class="nav-text">
                <span>业务记录</span>
                <small>求助 / 捐赠 / 提现</small>
              </div>
              <span class="arrow">&gt;</span>
            </div>
          </div>
        </div>

        <div v-if="currentView === 'wallet'" class="sub-page">
          <div class="section-card wallet-card">
            <div class="card-icon-big">🦊</div>
            <h4 class="card-title-center">Web3 钱包状态</h4>
            
            <div v-if="!address" class="wallet-actions">
              <p class="hint-text">连接 MetaMask 以使用完整功能</p>
              <button class="btn-connect" @click="connectWallet">
                🔗 连接钱包
              </button>
            </div>

            <div v-else class="wallet-info">
              <div class="address-box-large">
                {{ address }}
              </div>
              <button class="btn-copy-large" @click="copyAddress">📄 复制地址</button>
              
              <div class="wallet-btns-vertical">
                <button class="btn-outline" @click="switchAccount">🔁 切换账号</button>
                </div>
            </div>
          </div>
        </div>

        <div v-if="currentView === 'profile'" class="sub-page">
          <div class="section-card form-card">
            <div class="info-alert">
              ℹ️ 此信息仅用于管理员审核求助申请时联系您，不会对外公开。
            </div>
            <form @submit.prevent="saveProfile">
              <div class="form-item">
                <label>昵称 / 真实姓名</label>
                <input type="text" v-model="profileForm.username" placeholder="请输入姓名" />
              </div>
              <div class="form-item">
                <label>联系电话</label>
                <input type="tel" v-model="profileForm.phone" placeholder="用于紧急核实" />
              </div>
              <div class="form-item">
                <label>电子邮箱</label>
                <input type="email" v-model="profileForm.email" placeholder="接收审核通知" />
              </div>
              <button type="submit" class="btn-save">💾 保存并更新</button>
            </form>
          </div>
        </div>

        <div v-if="currentView === 'records'" class="sub-page">
          <div class="section-card history-card">
            <div class="menu-list">
              
              <div class="menu-item" @click="navigateTo('/my-requests')">
                <div class="icon-box blue">🆘</div>
                <div class="text-box">
                  <div class="label">我的求助申请</div>
                  <div class="status">查看审核进度</div>
                </div>
                <span class="arrow">&gt;</span>
              </div>

              <div class="menu-item" @click="navigateTo('/my-donations')">
                <div class="icon-box pink">❤️</div>
                <div class="text-box">
                  <div class="label">我的捐赠记录</div>
                  <div class="status">查看链上爱心</div>
                </div>
                <span class="arrow">&gt;</span>
              </div>

              <div class="menu-item" @click="navigateTo('/my-funds')">
                <div class="icon-box gold">💰</div>
                <div class="text-box">
                  <div class="label">资金与提现</div>
                  <div class="status">申请提取善款</div>
                </div>
                <span class="arrow">&gt;</span>
              </div>

            </div>
          </div>
        </div>

      </div>

      <div v-if="address" class="drawer-footer">
        <button class="btn-logout" @click="handleLogout">
          ⚠️ 退出登录 (清除信息)
        </button>
      </div>

    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

// 接收父组件(NavBar)传来的参数
const props = defineProps({
  isOpen: Boolean,
  address: String
})

const emit = defineEmits(['close', 'connect', 'disconnect'])

// --- 状态管理 ---
const currentView = ref('main') // 控制当前显示的是主菜单还是子页面
const username = ref('')
const profileForm = reactive({
  username: '',
  phone: '',
  email: ''
})

// --- 导航逻辑 ---
const goBack = () => {
  currentView.value = 'main' // 返回主菜单
}

const close = () => {
  emit('close')
  // 为了动画流畅，延迟 300ms 后重置回主菜单
  setTimeout(() => {
    currentView.value = 'main'
  }, 300)
}

const navigateTo = (path) => {
  router.push(path)
  close()
}

// --- 钱包交互逻辑 ---
const connectWallet = () => {
  emit('connect')
}

const switchAccount = async () => {
  if (typeof window.ethereum !== 'undefined') {
    try {
      await window.ethereum.request({
        method: 'wallet_requestPermissions',
        params: [{ eth_accounts: {} }]
      })
      emit('connect')
    } catch (error) {
      console.error(error)
    }
  }
}

const copyAddress = () => {
  if (props.address) {
    navigator.clipboard.writeText(props.address)
    alert('地址已复制')
  }
}

const formatAddress = (addr) => {
  if (!addr) return ''
  return addr.slice(0, 6) + '...' + addr.slice(-4)
}

// --- 表单逻辑 (保存到 LocalStorage) ---
const saveProfile = () => {
  if (!props.address) {
    alert('请先连接钱包')
    return
  }
  // 使用地址作为 Key，确保不同钱包账号信息隔离
  localStorage.setItem(`profile_${props.address}`, JSON.stringify(profileForm))
  username.value = profileForm.username
  alert('个人信息已保存，管理员将能看到您的联系方式。')
}

// --- 退出登录逻辑 (本次新增) ---
const handleLogout = () => {
  if(confirm('确定要退出登录吗？\n\n此操作将清除本地缓存的个人信息，并断开当前钱包连接。')) {
    // 1. 清除当前钱包关联的本地信息
    if(props.address) {
      localStorage.removeItem(`profile_${props.address}`)
    }
    
    // 2. 重置当前组件状态
    username.value = ''
    profileForm.username = ''
    profileForm.phone = ''
    profileForm.email = ''
    
    // 3. 触发断开事件 (让父组件 NavBar 清空 address)
    emit('disconnect')
    
    // 4. 重置视图并关闭
    currentView.value = 'main'
    emit('close')
    
    // 5. 跳转回首页 (可选体验优化)
    router.push('/')
  }
}

// --- 监听地址变化 (自动加载/清空数据) ---
watch(() => props.address, (newAddr) => {
  if (newAddr) {
    // 如果连接了新地址，尝试加载该地址的资料
    const saved = localStorage.getItem(`profile_${newAddr}`)
    if (saved) {
      const data = JSON.parse(saved)
      Object.assign(profileForm, data)
      username.value = data.username
    } else {
      // 新地址无资料，清空表单
      profileForm.username = ''
      profileForm.phone = ''
      profileForm.email = ''
      username.value = ''
    }
  } else {
    // 如果地址为空(已断开)，清空数据
    username.value = ''
  }
})

// 组件加载时尝试读取
onMounted(() => {
  if (props.address) {
    const saved = localStorage.getItem(`profile_${props.address}`)
    if (saved) {
      const data = JSON.parse(saved)
      username.value = data.username
      Object.assign(profileForm, data)
    }
  }
})
</script>

<style scoped>
/* 遮罩层 */
.drawer-overlay {
  position: fixed; top: 0; left: 0; width: 100%; height: 100%;
  background: rgba(0,0,0,0.4); backdrop-filter: blur(2px); z-index: 2000;
  opacity: 0; visibility: hidden; transition: all 0.3s;
}
.drawer-overlay.open { opacity: 1; visibility: visible; }

/* 抽屉容器 */
.user-drawer {
  position: fixed; top: 0; right: 0; width: 380px; height: 100%;
  background: #f7f8fa; z-index: 2001;
  box-shadow: -5px 0 20px rgba(0,0,0,0.1);
  transform: translateX(100%); transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  display: flex; flex-direction: column;
}
.user-drawer.open { transform: translateX(0); }

/* === 头部区域 === */
.drawer-header {
  height: 60px; background: white; display: flex; align-items: center; justify-content: space-between;
  padding: 0 15px; box-shadow: 0 2px 5px rgba(0,0,0,0.05); z-index: 10;
}
.header-title h3 { margin: 0; font-size: 16px; color: #333; font-weight: bold; }

.back-btn, .close-btn {
  background: none; border: none; cursor: pointer; padding: 5px;
  display: flex; align-items: center; justify-content: center; color: #666; transition: color 0.2s;
}
.back-btn:hover, .close-btn:hover { color: #FF6B81; }
.close-btn { font-size: 24px; line-height: 1; }
.back-btn svg { width: 24px; height: 24px; }

/* === 内容区域 === */
.drawer-content { flex: 1; overflow-y: auto; padding: 20px; }

/* 用户概览卡片 */
.user-overview-card {
  background: linear-gradient(135deg, #FF6B81 0%, #FF8FA3 100%);
  border-radius: 16px; padding: 20px; display: flex; align-items: center; gap: 15px;
  color: white; margin-bottom: 25px; box-shadow: 0 4px 15px rgba(255, 107, 129, 0.3);
}
.avatar-img {
  width: 50px; height: 50px; border-radius: 50%; background: white; color: #FF6B81;
  display: flex; align-items: center; justify-content: center; font-weight: bold; font-size: 20px;
}
.avatar-img.default { background: rgba(255,255,255,0.3); color: white; }
.user-text .name { font-size: 18px; font-weight: bold; margin-bottom: 2px; }
.user-text .addr-tiny { font-size: 12px; opacity: 0.9; font-family: monospace; background: rgba(0,0,0,0.1); padding: 2px 8px; border-radius: 10px; }

/* 导航菜单 */
.nav-menu { background: white; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 15px rgba(0,0,0,0.02); }
.nav-item {
  display: flex; align-items: center; padding: 20px; border-bottom: 1px solid #f5f5f5; cursor: pointer; transition: 0.2s;
}
.nav-item:last-child { border-bottom: none; }
.nav-item:hover { background: #fafafa; padding-left: 25px; }

.icon-bg {
  width: 40px; height: 40px; border-radius: 10px; display: flex; align-items: center; justify-content: center; font-size: 20px; margin-right: 15px;
}
.icon-bg.pink { background: #fff0f5; }
.icon-bg.blue { background: #e6f7ff; }
.icon-bg.green { background: #f6ffed; }
/* 新增金色图标 */
.icon-bg.gold { background: #fffbe6; } 

.nav-text { flex: 1; display: flex; flex-direction: column; }
.nav-text span { font-size: 15px; color: #333; font-weight: 500; }
.nav-text small { font-size: 12px; color: #999; margin-top: 3px; }
.status-on { color: #52c41a !important; }
.status-off { color: #999; }
.arrow { color: #ddd; font-weight: bold; }

/* 二级页面通用 */
.sub-page { animation: fadeIn 0.3s; }
.section-card { background: white; border-radius: 16px; padding: 20px; box-shadow: 0 4px 15px rgba(0,0,0,0.02); }

/* 钱包详情页 */
.card-icon-big { font-size: 40px; text-align: center; margin-bottom: 10px; }
.card-title-center { text-align: center; margin: 0 0 20px 0; color: #333; }
.wallet-actions { text-align: center; }
.btn-connect { width: 100%; padding: 12px; background: #FF6B81; color: white; border: none; border-radius: 30px; font-weight: bold; cursor: pointer; margin-top: 10px; }
.address-box-large { background: #f5f5f5; padding: 15px; border-radius: 8px; font-family: monospace; word-break: break-all; text-align: center; color: #555; margin-bottom: 10px; }
.btn-copy-large { width: 100%; border: 1px dashed #FF6B81; background: #fff0f5; color: #FF6B81; padding: 8px; border-radius: 8px; cursor: pointer; margin-bottom: 20px; }
.wallet-btns-vertical { display: flex; flex-direction: column; gap: 10px; }
.btn-outline { padding: 10px; border: 1px solid #ddd; background: white; border-radius: 8px; cursor: pointer; color: #666; }

/* 信息表单页 */
.info-alert { background: #e6f7ff; color: #0050b3; padding: 10px; border-radius: 8px; font-size: 12px; margin-bottom: 20px; }
.form-item { margin-bottom: 15px; }
.form-item label { display: block; font-size: 13px; color: #666; margin-bottom: 5px; }
.form-item input { width: 100%; padding: 12px; border: 1px solid #eee; border-radius: 8px; outline: none; transition: 0.2s; }
.form-item input:focus { border-color: #FF6B81; background: #fff0f5; }
.btn-save { width: 100%; padding: 12px; background: #333; color: white; border: none; border-radius: 8px; cursor: pointer; margin-top: 10px; }

/* 业务记录列表 */
.menu-list .menu-item { display: flex; align-items: center; padding: 15px 0; border-bottom: 1px solid #f5f5f5; cursor: pointer; transition: 0.2s; }
.menu-list .menu-item:last-child { border-bottom: none; }
.menu-list .menu-item:hover { transform: translateX(5px); }
.menu-list .icon-box { width: 40px; height: 40px; border-radius: 10px; display: flex; align-items: center; justify-content: center; margin-right: 15px; font-size: 20px; }
.menu-list .icon-box.blue { background: #e6f7ff; }
.menu-list .icon-box.pink { background: #fff0f5; }
.menu-list .icon-box.gold { background: #fffbe6; } /* 金色图标样式 */
.menu-list .text-box { flex: 1; }
.menu-list .label { font-size: 14px; font-weight: bold; color: #333; }
.menu-list .status { font-size: 12px; color: #999; margin-top: 3px; }

/* === 底部退出区域 === */
.drawer-footer {
  padding: 20px;
  background: white;
  border-top: 1px solid #f0f0f0;
}
.btn-logout {
  width: 100%;
  padding: 12px;
  background: #fff1f0;
  border: 1px solid #ffccc7;
  color: #ff4d4f;
  border-radius: 8px;
  font-weight: bold;
  cursor: pointer;
  transition: all 0.2s;
}
.btn-logout:hover {
  background: #ff4d4f;
  color: white;
  border-color: #ff4d4f;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateX(10px); }
  to { opacity: 1; transform: translateX(0); }
}
</style>