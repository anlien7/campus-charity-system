<template>
  <div class="layout-container">
    <aside class="sidebar">
      <div class="sidebar-header">
        <span class="logo">❤</span>
        <h1>Admin Plat</h1>
      </div>
      
      <nav class="menu">
        <router-link to="/" class="menu-item" exact-active-class="active">
        <span class="icon">📊</span> 仪表盘
        </router-link>
        <router-link to="/audit" class="menu-item" active-class="active">
          <span class="icon">📝</span> 求助审核
        </router-link>
        <router-link to="/projects" class="menu-item" active-class="active">
          <span class="icon">🎁</span> 募捐管理
        </router-link>
        <router-link to="/users" class="menu-item" active-class="active">
          <span class="icon">👥</span> 用户列表
        </router-link>
        <router-link to="/finance" class="menu-item" active-class="active">
          <span class="icon">💰</span> 资金监控
        </router-link>
      </nav>
    </aside>

    <div class="main-wrapper">
      <header class="header">
        <div class="breadcrumb">当前位置 / {{ currentRouteName }}</div>
        <div class="user-info">
          <span class="avatar">A</span>
          <span class="name">管理员 Admin</span>
          <button @click="logout" class="logout-btn">退出</button>
        </div>
      </header>

      <main class="content">
        <router-view />
      </main>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'

const router = useRouter()
const route = useRoute()

// 获取当前路由名称，显示在面包屑
const currentRouteName = computed(() => {
  const map = {
    'dashboard': '系统概览',
    'audit': '求助审核',
    'projects': '募捐项目管理',
    'users': '用户管理'
  }
  return map[route.name] || '首页'
})

const logout = () => {
  if(confirm('确定要退出登录吗？')) {
    localStorage.removeItem('adminToken')
    router.push('/login')
  }
}
</script>

<style scoped>
.layout-container {
  display: flex;
  width: 100%;
  height: 100vh;
}

/* --- 侧边栏样式 --- */
.sidebar {
  width: 240px;
  background: #ffffff;
  border-right: 1px solid #f0f0f0;
  display: flex;
  flex-direction: column;
}

.sidebar-header {
  height: 64px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-bottom: 1px solid #f0f0f0;
  gap: 10px;
}
.sidebar-header .logo { color: #FF6B81; font-size: 24px; }
.sidebar-header h1 { font-size: 18px; color: #333; font-weight: bold; }

.menu { padding: 20px 10px; }
.menu-item {
  display: flex;
  align-items: center;
  padding: 12px 20px;
  color: #666;
  border-radius: 8px;
  margin-bottom: 8px;
  transition: all 0.3s;
  font-size: 14px;
}
.menu-item .icon { margin-right: 10px; font-size: 16px; }
.menu-item:hover { background: #FFF0F5; color: #FF6B81; }
.menu-item.active { background: #FF6B81; color: white; box-shadow: 0 4px 10px rgba(255, 107, 129, 0.3); }

/* --- 右侧样式 --- */
.main-wrapper {
  flex: 1;
  display: flex;
  flex-direction: column;
  background-color: #f7f9fc;
}

.header {
  height: 64px;
  background: white;
  border-bottom: 1px solid #f0f0f0;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 24px;
  box-shadow: 0 2px 10px rgba(0,0,0,0.02);
}

.breadcrumb { font-size: 14px; color: #999; }

.user-info { display: flex; align-items: center; gap: 12px; }
.avatar {
  width: 32px; height: 32px; background: #FF6B81; color: white;
  border-radius: 50%; display: flex; align-items: center; justify-content: center; font-weight: bold;
}
.name { font-size: 14px; color: #333; font-weight: 500; }
.logout-btn {
  font-size: 12px; color: #666; background: #f5f5f5; padding: 4px 12px;
  border-radius: 20px; border: none; cursor: pointer; transition: 0.2s;
}
.logout-btn:hover { background: #ffebeb; color: #FF6B81; }

.content {
  flex: 1;
  padding: 24px;
  overflow-y: auto;
}
</style>