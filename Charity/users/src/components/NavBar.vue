<template>
  <nav class="navbar">
    <div class="navbar-logo" @click="goHome">
      <div class="heart-icon">
        <svg viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
        </svg>
      </div>
      <span class="logo-text">校园爱心捐赠</span>
    </div>

    <ul class="navbar-links">
      <li><router-link to="/" active-class="active-link">首页</router-link></li>
      <li><router-link to="/help" active-class="active-link">我要求助</router-link></li>
      <li><router-link to="/donate" active-class="active-link">我要捐赠</router-link></li>
      <li><router-link to="/publicity" active-class="active-link">爱心公示</router-link></li>
    </ul>

    <div class="navbar-actions">
      
      <div class="notification-wrapper" ref="notifyRef">
        <button class="btn-bell" @click="toggleNotifications">
          <span class="bell-icon">🔔</span>
          <span v-if="unreadCount > 0" class="badge-dot">{{ unreadCount }}</span>
        </button>

        <Transition name="fade-down">
          <div v-if="showNotifications" class="notification-dropdown">
            <div class="dropdown-header">
              <span class="title">消息通知</span>
              <button class="btn-clear" @click="markAllRead" v-if="unreadCount > 0">全部已读</button>
            </div>
            
            <div class="notification-list">
              <div 
                v-for="item in notifications" 
                :key="item.id" 
                class="notice-item"
                :class="{ unread: !item.read }"
                @click="readNotice(item)"
              >
                <div class="notice-icon" :class="item.type">
                  <span v-if="item.type === 'love'">❤️</span>
                  <span v-else-if="item.type === 'money'">💰</span>
                  <span v-else>📢</span>
                </div>
                
                <div class="notice-content">
                  <div class="notice-title">{{ item.title }}</div>
                  <div class="notice-desc">{{ item.content }}</div>
                  <div class="notice-time">{{ item.time }}</div>
                </div>
                
                <div v-if="!item.read" class="unread-mark"></div>
              </div>

              <div v-if="notifications.length === 0" class="empty-notice">
                暂无新消息
              </div>
            </div>
            
            <div class="dropdown-footer">
              查看全部消息
            </div>
          </div>
        </Transition>
      </div>

      <button class="profile-btn" @click="openDrawer">
        <template v-if="userAddress">
          <div class="avatar-circle">{{ userAddress.slice(-1).toUpperCase() }}</div>
          <span class="user-label">个人中心</span>
        </template>
        <template v-else>
          <span class="icon">👤</span>
          <span class="user-label">未登录</span>
        </template>
      </button>

    </div>

    <UserDrawer 
      :is-open="drawerOpen" 
      :address="userAddress"
      @close="closeDrawer"
      @connect="connectWallet"
      @disconnect="disconnectWallet"
    />
  </nav>
</template>

<script setup>
import { ref, onMounted, onUnmounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import UserDrawer from './UserDrawer.vue'

const router = useRouter()
const userAddress = ref('')
const drawerOpen = ref(false)

// --- 通知中心逻辑 ---
const showNotifications = ref(false)
const notifyRef = ref(null)

// 模拟通知数据 (后端对接后从数据库拉取)
const notifications = ref([
  {
    id: 1,
    type: 'love', // 互动
    title: '收到爱心捐赠',
    content: '爱心人士 0x8A...9C 刚刚为您捐赠了 0.1 ETH 并留言：“加油！”',
    time: '2分钟前',
    read: false
  },
  {
    id: 2,
    type: 'money', // 资金
    title: '提现已汇出',
    content: '您的提现申请（2.5 ETH）已通过智能合约自动汇出，请查收。',
    time: '1小时前',
    read: false
  },
  {
    id: 3,
    type: 'system', // 系统
    title: '审核通过',
    content: '您的求助项目 #1001 “急需手术费” 已通过管理员审核。',
    time: '昨天',
    read: true
  }
])

const unreadCount = computed(() => notifications.value.filter(n => !n.read).length)

const toggleNotifications = () => {
  showNotifications.value = !showNotifications.value
}

const markAllRead = () => {
  notifications.value.forEach(n => n.read = true)
}

const readNotice = (item) => {
  item.read = true
  // 这里可以加逻辑：点击消息跳转到对应页面
  if (item.type === 'system') router.push('/my-requests')
  if (item.type === 'money') router.push('/my-funds')
  if (item.type === 'love') router.push('/my-donations')
  showNotifications.value = false
}

// 点击外部关闭下拉菜单
const handleClickOutside = (event) => {
  if (notifyRef.value && !notifyRef.value.contains(event.target)) {
    showNotifications.value = false
  }
}

// --- 原有的导航/钱包逻辑 ---
const goHome = () => router.push('/')
const openDrawer = () => drawerOpen.value = true
const closeDrawer = () => drawerOpen.value = false

const connectWallet = async () => {
  if (typeof window.ethereum !== 'undefined') {
    try {
      const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' })
      handleAccountsChanged(accounts)
    } catch (error) { console.error(error) }
  } else {
    alert('请安装 MetaMask!')
  }
}
const disconnectWallet = () => userAddress.value = ''
const handleAccountsChanged = (accounts) => {
  userAddress.value = accounts.length > 0 ? accounts[0] : ''
}
if (typeof window.ethereum !== 'undefined') {
  window.ethereum.on('accountsChanged', handleAccountsChanged)
}

onMounted(async () => {
  document.addEventListener('click', handleClickOutside)
  if (typeof window.ethereum !== 'undefined') {
    const accounts = await window.ethereum.request({ method: 'eth_accounts' })
    handleAccountsChanged(accounts)
  }
})

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside)
})
</script>

<style scoped>
/* 原有 Navbar 样式保持不变 */
.navbar {
  width: 100%; height: 70px; background-color: #ffffff;
  display: flex; justify-content: space-between; align-items: center;
  padding: 0 40px; box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
  position: sticky; top: 0; z-index: 1000; /* 提高层级 */
}

.navbar-logo { display: flex; align-items: center; gap: 10px; font-size: 20px; font-weight: bold; color: #FF6B81; cursor: pointer; }
.heart-icon svg { width: 28px; height: 28px; color: #FF6B81; animation: heartbeat 1.5s infinite; }
.navbar-links { display: flex; gap: 40px; }
.navbar-links li a { font-size: 16px; color: #333; padding-bottom: 5px; transition: color 0.3s; position: relative; }
.navbar-links li a:hover { color: #FF6B81; }
.active-link { color: #FF6B81 !important; font-weight: 600; }
.active-link::after { content: ''; position: absolute; bottom: -24px; left: 0; width: 100%; height: 3px; background-color: #FF6B81; }

.navbar-actions { display: flex; align-items: center; gap: 15px; }

/* === 新增：通知铃铛样式 === */
.notification-wrapper { position: relative; }

.btn-bell {
  background: white; border: 1px solid #eee; width: 40px; height: 40px; border-radius: 50%;
  cursor: pointer; display: flex; align-items: center; justify-content: center; position: relative;
  transition: 0.2s;
}
.btn-bell:hover { background: #fff0f5; border-color: #FFB6C1; }
.bell-icon { font-size: 18px; }

.badge-dot {
  position: absolute; top: -2px; right: -2px; background: #ff4d4f; color: white;
  font-size: 10px; height: 16px; min-width: 16px; padding: 0 4px; border-radius: 8px;
  display: flex; align-items: center; justify-content: center; font-weight: bold; border: 2px solid white;
}

/* 下拉菜单 */
.notification-dropdown {
  position: absolute; top: 55px; right: -60px; width: 320px;
  background: white; border-radius: 12px; box-shadow: 0 10px 40px rgba(0,0,0,0.15);
  border: 1px solid #f0f0f0; overflow: hidden;
  transform-origin: top right;
}
.dropdown-header {
  padding: 15px; border-bottom: 1px solid #f5f5f5; display: flex; justify-content: space-between; align-items: center;
}
.dropdown-header .title { font-weight: bold; color: #333; font-size: 14px; }
.btn-clear { background: none; border: none; font-size: 12px; color: #999; cursor: pointer; }
.btn-clear:hover { color: #FF6B81; }

.notification-list { max-height: 350px; overflow-y: auto; }

.notice-item {
  display: flex; gap: 12px; padding: 15px; border-bottom: 1px solid #f9f9f9; cursor: pointer; transition: 0.2s; position: relative;
}
.notice-item:hover { background: #fafafa; }
.notice-item.unread { background: #fffbfb; }

.notice-icon {
  width: 36px; height: 36px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 16px; flex-shrink: 0;
}
.notice-icon.love { background: #fff0f5; }
.notice-icon.money { background: #f6ffed; }
.notice-icon.system { background: #e6f7ff; }

.notice-content { flex: 1; }
.notice-title { font-size: 14px; font-weight: bold; color: #333; margin-bottom: 4px; }
.notice-desc { font-size: 12px; color: #666; line-height: 1.4; margin-bottom: 6px; }
.notice-time { font-size: 10px; color: #ccc; }

.unread-mark {
  width: 8px; height: 8px; background: #ff4d4f; border-radius: 50%; position: absolute; top: 15px; right: 15px;
}
.empty-notice { text-align: center; padding: 30px; color: #999; font-size: 12px; }

.dropdown-footer {
  text-align: center; padding: 10px; font-size: 12px; color: #999; border-top: 1px solid #f5f5f5; cursor: pointer;
}
.dropdown-footer:hover { color: #FF6B81; }

/* 个人中心按钮 (原有) */
.profile-btn {
  display: flex; align-items: center; gap: 8px; padding: 6px 16px;
  background: white; border: 1px solid #eee; border-radius: 20px;
  cursor: pointer; transition: all 0.3s; color: #555; height: 40px;
}
.profile-btn:hover { background: #FFF0F5; border-color: #FFB6C1; color: #FF6B81; box-shadow: 0 4px 12px rgba(255, 107, 129, 0.15); }
.avatar-circle { width: 26px; height: 26px; background: linear-gradient(135deg, #FF6B81 0%, #FF8FA3 100%); color: white; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 14px; font-weight: bold; }
.icon { font-size: 18px; }
.user-label { font-size: 14px; font-weight: 600; }

/* 动画 */
@keyframes heartbeat { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.1); } }
.fade-down-enter-active, .fade-down-leave-active { transition: all 0.2s; }
.fade-down-enter-from, .fade-down-leave-to { opacity: 0; transform: translateY(-10px); }
</style>