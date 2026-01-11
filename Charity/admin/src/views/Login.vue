<template>
  <div class="login-container">
    <div class="login-box">
      <div class="login-left">
        <div class="logo-circle">❤</div>
        <h2>爱心捐赠管理平台</h2>
        <p class="slogan">让每一份爱心都有迹可循</p>
      </div>

      <div class="login-right">
        <h3>管理员登录</h3>
        <form @submit.prevent="handleLogin">
          <div class="form-item">
            <label>账号</label>
            <input type="text" v-model="form.username" placeholder="admin" />
          </div>
          <div class="form-item">
            <label>密码</label>
            <input type="password" v-model="form.password" placeholder="123456" />
          </div>
          <button type="submit" class="login-btn">
            登录系统 <span class="arrow">→</span>
          </button>
        </form>
        <p class="tip">测试账号: admin / 123456</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { reactive } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const form = reactive({ username: '', password: '' })

const handleLogin = () => {
  if (form.username === 'admin' && form.password === '123456') {
    // 登录成功，把 Token 存起来 (模拟)
    localStorage.setItem('adminToken', 'mock-token-123')
    router.push('/') // 跳转到后台首页
  } else {
    alert('账号或密码错误')
  }
}
</script>

<style scoped>
.login-container {
  width: 100%;
  height: 100vh;
  /* 经典的白粉渐变，呼应前台 */
  background: linear-gradient(135deg, #FF9A9E 0%, #FECFEF 100%);
  display: flex;
  justify-content: center;
  align-items: center;
}

.login-box {
  width: 800px;
  height: 450px;
  background: white;
  border-radius: 20px;
  box-shadow: 0 20px 60px rgba(255, 107, 129, 0.3);
  display: flex;
  overflow: hidden;
  animation: float 0.8s ease-out;
}

/* 左侧样式 */
.login-left {
  flex: 1;
  background: linear-gradient(180deg, #FF6B81 0%, #FF8FA3 100%);
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  color: white;
  position: relative;
}

.logo-circle {
  font-size: 48px;
  background: rgba(255,255,255,0.2);
  width: 80px;
  height: 80px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 20px;
  box-shadow: 0 0 0 10px rgba(255,255,255,0.1);
}

.login-left h2 { font-size: 22px; margin-bottom: 10px; }
.slogan { font-size: 14px; opacity: 0.8; letter-spacing: 1px; }

/* 右侧样式 */
.login-right {
  flex: 1.2;
  padding: 50px;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.login-right h3 { color: #333; margin-bottom: 30px; font-size: 24px; }

.form-item { margin-bottom: 20px; }
.form-item label { display: block; color: #666; font-size: 14px; margin-bottom: 6px; }
.form-item input {
  width: 100%;
  padding: 12px;
  border: 1px solid #eee;
  border-radius: 8px;
  background: #f9f9f9;
  transition: all 0.3s;
}
.form-item input:focus {
  background: white;
  border-color: #FF6B81;
  box-shadow: 0 0 0 3px rgba(255, 107, 129, 0.1);
}

.login-btn {
  width: 100%;
  padding: 14px;
  background: #FF6B81;
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 16px;
  font-weight: bold;
  cursor: pointer;
  transition: all 0.3s;
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 10px;
}
.login-btn:hover { background: #E05269; transform: translateY(-2px); }

.tip { margin-top: 20px; font-size: 12px; color: #999; text-align: center; }

@keyframes float {
  from { opacity: 0; transform: translateY(30px); }
  to { opacity: 1; transform: translateY(0); }
}
</style>