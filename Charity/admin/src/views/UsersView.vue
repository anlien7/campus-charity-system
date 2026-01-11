<template>
  <div class="users-container">
    
    <div class="filter-card">
      <div class="left-filters">
        <select v-model="roleFilter" class="custom-select">
          <option value="all">全部角色</option>
          <option value="donor">💖 爱心捐赠者</option>
          <option value="seeker">🎓 受助学生</option>
        </select>
        
        <select v-model="statusFilter" class="custom-select">
          <option value="all">所有状态</option>
          <option value="active">✅ 正常</option>
          <option value="banned">🚫 已封禁</option>
        </select>
      </div>

      <div class="right-search">
        <div class="search-box">
          <input 
            type="text" 
            v-model="searchText" 
            placeholder="搜索昵称或钱包地址 (0x...)" 
          />
          <button class="search-btn">🔍</button>
        </div>
      </div>
    </div>

    <div class="table-card">
      <table class="data-table">
        <thead>
          <tr>
            <th>用户身份</th>
            <th>钱包地址 (Wallet)</th>
            <th>角色</th>
            <th>平台贡献/求助</th>
            <th>注册时间</th>
            <th>账号状态</th>
            <th>操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="user in filteredList" :key="user.id">
            <td>
              <div class="user-profile">
                <div class="avatar" :class="user.role">
                  {{ user.name[0].toUpperCase() }}
                </div>
                <div class="info">
                  <div class="name">{{ user.name }}</div>
                  <div class="id">ID: {{ user.id }}</div>
                </div>
              </div>
            </td>
            
            <td>
              <div class="wallet-box">
                <span class="address">{{ formatAddress(user.address) }}</span>
                <button class="copy-icon" @click="copyAddress(user.address)" title="复制地址">📄</button>
              </div>
            </td>

            <td>
              <span class="role-badge" :class="user.role">
                {{ user.role === 'donor' ? '捐赠者' : '受助人' }}
              </span>
            </td>

            <td>
              <div v-if="user.role === 'donor'" class="stat-text">
                累计捐赠: <span class="highlight">{{ user.totalAmount }} ETH</span>
              </div>
              <div v-else class="stat-text">
                发起求助: <span class="highlight">{{ user.projectCount }} 次</span>
              </div>
            </td>

            <td class="time-cell">{{ user.joinDate }}</td>

            <td>
              <div class="status-switch" @click="toggleBan(user)">
                <div 
                  class="switch-slider" 
                  :class="{ active: user.status === 'active' }"
                >
                  <div class="switch-knob"></div>
                </div>
                <span class="status-text">{{ user.status === 'active' ? '正常' : '封禁' }}</span>
              </div>
            </td>

            <td>
              <button class="btn-detail" @click="openDrawer(user)">
                详情 >
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="drawer-overlay" :class="{ open: showDrawer }" @click.self="closeDrawer">
      <div class="drawer-panel">
        <div v-if="currentUser" class="drawer-content">
          <div class="drawer-header" :class="currentUser.role">
            <button class="close-drawer" @click="closeDrawer">×</button>
            <div class="big-avatar">{{ currentUser.name[0] }}</div>
            <h2 class="drawer-name">{{ currentUser.name }}</h2>
            <p class="drawer-id">UID: {{ currentUser.id }}</p>
            <div class="drawer-address" @click="copyAddress(currentUser.address)">
              💳 {{ currentUser.address }} (点击复制)
            </div>
          </div>

          <div class="drawer-stats">
            <div class="stat-box">
              <div class="label">账户余额 (ETH)</div>
              <div class="val">12.50</div>
            </div>
            <div class="stat-box">
              <div class="label">信用评分</div>
              <div class="val text-green">100</div>
            </div>
            <div class="stat-box">
              <div class="label">注册天数</div>
              <div class="val">128天</div>
            </div>
          </div>

          <div class="drawer-list-section">
            <h3>📋 近期链上交互记录</h3>
            <ul class="activity-timeline">
              <li v-for="n in 3" :key="n">
                <div class="dot"></div>
                <div class="act-content">
                  <span class="act-time">2025-12-2{{n}} 14:00</span>
                  <p class="act-desc">
                    {{ currentUser.role === 'donor' ? '捐赠了项目 #102' : '提交了求助申请 #205' }}
                  </p>
                  <span class="act-hash">Tx: 0x7d...3a2{{n}}</span>
                </div>
              </li>
            </ul>
          </div>

          <div class="drawer-footer">
            <button class="btn-reset">重置密码</button>
            <button class="btn-ban" @click="toggleBan(currentUser)">
              {{ currentUser.status === 'active' ? '⚠️ 封禁该账号' : '✅ 解封账号' }}
            </button>
          </div>
        </div>
      </div>
    </div>

  </div>
</template>

<script setup>
import { ref, computed } from 'vue'

// --- 状态 ---
const searchText = ref('')
const roleFilter = ref('all')
const statusFilter = ref('all')
const showDrawer = ref(false)
const currentUser = ref(null)

// --- 模拟数据 ---
const userList = ref([
  {
    id: 1001,
    name: 'Alice_Crypto',
    address: '0x71C7656EC7ab88b098defB751B7401B5f6d8976F',
    role: 'donor',
    totalAmount: 15.5,
    projectCount: 0,
    joinDate: '2025-01-15',
    status: 'active'
  },
  {
    id: 1002,
    name: '张三同学',
    address: '0x32Be343B94f860124dC4fEe278FDCBD38C102D88',
    role: 'seeker',
    totalAmount: 0,
    projectCount: 2,
    joinDate: '2025-05-20',
    status: 'active'
  },
  {
    id: 1003,
    name: 'Malicious_Bot',
    address: '0x9999999999999999999999999999999999999999',
    role: 'seeker',
    totalAmount: 0,
    projectCount: 50,
    joinDate: '2025-12-01',
    status: 'banned'
  }
])

// --- 过滤逻辑 ---
const filteredList = computed(() => {
  return userList.value.filter(user => {
    // 搜索匹配
    const matchSearch = user.name.toLowerCase().includes(searchText.value.toLowerCase()) || 
                        user.address.toLowerCase().includes(searchText.value.toLowerCase())
    // 角色匹配
    const matchRole = roleFilter.value === 'all' || user.role === roleFilter.value
    // 状态匹配
    const matchStatus = statusFilter.value === 'all' || user.status === statusFilter.value
    
    return matchSearch && matchRole && matchStatus
  })
})

// --- 工具函数 ---
const formatAddress = (addr) => {
  return addr.slice(0, 6) + '...' + addr.slice(-4)
}

const copyAddress = (addr) => {
  navigator.clipboard.writeText(addr)
  alert('钱包地址已复制！')
}

const toggleBan = (user) => {
  // 实际项目中这里要调用 API
  user.status = user.status === 'active' ? 'banned' : 'active'
}

// --- 抽屉操作 ---
const openDrawer = (user) => {
  currentUser.value = user
  showDrawer.value = true
}

const closeDrawer = () => {
  showDrawer.value = false
}
</script>

<style scoped>
.users-container {
  display: flex;
  flex-direction: column;
  gap: 20px;
  position: relative; /* 供抽屉定位 */
  height: 100%;
}

/* 顶部筛选栏 */
.filter-card {
  background: white;
  padding: 15px 20px;
  border-radius: 12px;
  display: flex;
  justify-content: space-between;
  box-shadow: 0 4px 12px rgba(0,0,0,0.02);
}

.left-filters { display: flex; gap: 10px; }
.custom-select {
  padding: 8px 12px;
  border: 1px solid #eee;
  border-radius: 6px;
  color: #555;
  outline: none;
  background: #f9f9f9;
}

.search-box {
  display: flex;
  border: 1px solid #eee;
  border-radius: 6px;
  overflow: hidden;
}
.search-box input {
  border: none;
  padding: 8px 12px;
  outline: none;
  width: 250px;
  font-size: 14px;
}
.search-btn {
  background: white;
  border: none;
  padding: 0 10px;
  cursor: pointer;
}

/* 表格部分 */
.table-card {
  background: white;
  border-radius: 12px;
  padding: 20px;
  flex: 1;
  box-shadow: 0 4px 12px rgba(0,0,0,0.02);
  overflow: auto;
}

.data-table { width: 100%; border-collapse: collapse; font-size: 14px; }
.data-table th { text-align: left; padding: 15px 10px; color: #888; border-bottom: 1px solid #eee; }
.data-table td { padding: 15px 10px; border-bottom: 1px solid #f9f9f9; vertical-align: middle; color: #333; }

/* 用户信息列 */
.user-profile { display: flex; gap: 10px; align-items: center; }
.avatar {
  width: 36px; height: 36px; border-radius: 50%; color: white; display: flex; align-items: center; justify-content: center; font-weight: bold; font-size: 16px;
}
.avatar.donor { background: #FF6B81; box-shadow: 0 2px 6px rgba(255, 107, 129, 0.4); }
.avatar.seeker { background: #4299E1; box-shadow: 0 2px 6px rgba(66, 153, 225, 0.4); }

.info .name { font-weight: 500; color: #333; }
.info .id { font-size: 12px; color: #999; }

/* 钱包地址列 */
.wallet-box {
  display: flex; align-items: center; gap: 8px; font-family: monospace; background: #f5f5f5;
  padding: 4px 8px; border-radius: 4px; width: fit-content;
}
.copy-icon { border: none; background: none; cursor: pointer; opacity: 0.5; font-size: 12px; }
.copy-icon:hover { opacity: 1; }

/* 角色标签 */
.role-badge { padding: 2px 8px; border-radius: 4px; font-size: 12px; }
.role-badge.donor { background: #FFF0F5; color: #FF6B81; border: 1px solid #FFC0CB; }
.role-badge.seeker { background: #E6F7FF; color: #4299E1; border: 1px solid #BEE3F8; }

/* 统计与时间 */
.highlight { color: #FF6B81; font-weight: bold; }
.time-cell { color: #999; }

/* 状态开关 */
.status-switch { display: flex; align-items: center; gap: 8px; cursor: pointer; }
.switch-slider {
  width: 36px; height: 20px; background: #ddd; border-radius: 20px; position: relative; transition: 0.3s;
}
.switch-slider.active { background: #52c41a; }
.switch-knob {
  width: 16px; height: 16px; background: white; border-radius: 50%; position: absolute; top: 2px; left: 2px; transition: 0.3s;
}
.switch-slider.active .switch-knob { transform: translateX(16px); }
.status-text { font-size: 12px; color: #666; }

.btn-detail {
  background: none; border: none; color: #999; cursor: pointer; font-size: 12px;
}
.btn-detail:hover { color: #FF6B81; text-decoration: underline; }

/* --- 抽屉样式 --- */
.drawer-overlay {
  position: fixed; top: 0; right: 0; width: 100%; height: 100%;
  background: rgba(0,0,0,0.3); z-index: 2000;
  visibility: hidden; opacity: 0; transition: 0.3s;
  display: flex; justify-content: flex-end;
}
.drawer-overlay.open { visibility: visible; opacity: 1; }

.drawer-panel {
  width: 400px; height: 100%; background: white; box-shadow: -5px 0 20px rgba(0,0,0,0.1);
  transform: translateX(100%); transition: 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}
.drawer-overlay.open .drawer-panel { transform: translateX(0); }

.drawer-content { display: flex; flex-direction: column; height: 100%; }

.drawer-header {
  padding: 40px 20px 20px; text-align: center; color: white; position: relative;
}
.drawer-header.donor { background: linear-gradient(135deg, #FF6B81 0%, #FF8FA3 100%); }
.drawer-header.seeker { background: linear-gradient(135deg, #4299E1 0%, #63B3ED 100%); }

.close-drawer {
  position: absolute; top: 10px; right: 15px; background: none; border: none; color: white; font-size: 24px; cursor: pointer; opacity: 0.8;
}
.big-avatar {
  width: 70px; height: 70px; border-radius: 50%; background: rgba(255,255,255,0.2); 
  display: flex; align-items: center; justify-content: center; font-size: 32px; font-weight: bold; margin: 0 auto 10px; border: 2px solid rgba(255,255,255,0.5);
}
.drawer-address {
  font-size: 12px; background: rgba(0,0,0,0.1); padding: 4px 10px; border-radius: 20px;
  display: inline-block; margin-top: 10px; cursor: pointer;
}

.drawer-stats {
  display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; padding: 20px; border-bottom: 1px solid #f0f0f0;
}
.stat-box { text-align: center; }
.stat-box .label { font-size: 12px; color: #999; margin-bottom: 4px; }
.stat-box .val { font-size: 16px; font-weight: bold; color: #333; }
.text-green { color: #52c41a; }

.drawer-list-section { padding: 20px; flex: 1; overflow-y: auto; }
.drawer-list-section h3 { font-size: 14px; margin-bottom: 15px; color: #333; }

.activity-timeline { padding-left: 10px; border-left: 2px solid #eee; margin-left: 10px; }
.activity-timeline li { position: relative; padding-left: 20px; margin-bottom: 20px; }
.dot {
  position: absolute; left: -6px; top: 0; width: 10px; height: 10px; border-radius: 50%; background: #ddd;
}
.activity-timeline li:first-child .dot { background: #FF6B81; }

.act-time { font-size: 12px; color: #999; }
.act-desc { font-size: 14px; color: #333; margin: 4px 0; }
.act-hash { font-size: 12px; color: #4299E1; font-family: monospace; cursor: pointer; }

.drawer-footer {
  padding: 20px; border-top: 1px solid #f0f0f0; display: flex; gap: 10px;
}
.btn-reset { flex: 1; padding: 10px; background: #f5f5f5; border: 1px solid #ddd; border-radius: 6px; cursor: pointer; }
.btn-ban { flex: 1; padding: 10px; background: #fff1f0; border: 1px solid #ffa39e; color: #f5222d; border-radius: 6px; cursor: pointer; }
</style>