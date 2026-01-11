<template>
  <div class="help-page">
    
    <div class="hero-section">
      <div class="hero-overlay">
        <div class="hero-content">
          <span class="tag-pill">✨ 传递爱心 · 点亮希望</span>
          <h1 class="hero-title">发起爱心求助</h1>
          <p class="hero-desc">我们承诺：所有项目均通过区块链存证，公开透明，专款专用。</p>
        </div>
      </div>
    </div>

    <div class="main-container">
      <div class="form-card">
        
        <div class="card-header">
          <h2>填写求助信息</h2>
          <p>请如实填写以下信息，管理员审核通过后将立即上链公示。</p>
        </div>

        <form @submit.prevent="handleSubmit">
          
          <div class="form-section">
            <h3 class="section-title">📝 基本信息</h3>
            
            <div class="input-group">
              <label>求助标题 <span class="req">*</span></label>
              <input type="text" v-model="form.title" placeholder="例如：急需手术费，救救我的孩子" required />
            </div>

            <div class="row-2">
              <div class="input-group">
                <label>求助类型 <span class="req">*</span></label>
                <select v-model="form.category">
                  <option>医疗救助</option>
                  <option>助学圆梦</option>
                  <option>自然灾害</option>
                  <option>公益建设</option>
                  <option>其他</option>
                </select>
              </div>

              <div class="input-group">
                <label>目标金额 (ETH) <span class="req">*</span></label>
                <div class="input-suffix-wrapper">
                  <input type="number" v-model="form.target" placeholder="0.00" step="0.01" required />
                  <span class="suffix">ETH</span>
                </div>
              </div>
            </div>

            <div class="input-group">
              <label>收款钱包地址 (ETH) <span class="req">*</span></label>
              <input 
                type="text" 
                v-model="form.walletAddress" 
                placeholder="请输入您的 MetaMask 钱包地址 (0x...)" 
                required 
                class="wallet-input"
              />
              <p class="hint-text">ℹ️ 审核通过后，筹集的善款将由智能合约直接打入此地址，请务必仔细核对。</p>
            </div>
            </div>

          <div class="divider"></div>

          <div class="form-section">
            <h3 class="section-title">📖 详细故事</h3>
            <div class="input-group">
              <label>求助说明 <span class="req">*</span></label>
              <textarea 
                v-model="form.desc" 
                rows="8" 
                placeholder="请详细描述您的困难情况、资金用途以及您的家庭状况。真诚的文字更容易打动人心..."
                required
              ></textarea>
            </div>
          </div>

          <div class="divider"></div>

          <div class="form-section">
            <h3 class="section-title">📷 图片/证明材料</h3>
            <p class="upload-tip">请上传医院诊断书、身份证明或生活照（支持 JPG/PNG，单张不超过 5MB）</p>
            
            <div class="upload-area" @click="triggerUpload">
              <div v-if="!fileName && !isUploading" class="upload-placeholder">
                <span class="icon">☁️</span>
                <span>点击上传封面图片</span>
              </div>
              
              <div v-else-if="isUploading" class="upload-placeholder" style="color: #FF6B81;">
                <span class="icon">⏳</span>
                <span>正在上传至 IPFS区块链...</span>
              </div>

              <div v-else class="upload-success">
                <span class="icon">✅</span>
                <span>已上传: {{ fileName }}</span>
                <span style="font-size: 12px; color: #999;">(CID已获取)</span>
              </div>
              
              <input type="file" ref="fileInput" @change="handleFileChange" style="display: none" accept="image/*" />
            </div>
          </div>

          <div class="form-footer">
            <div class="safe-notice">
              🛡️ <strong>资金安全提示：</strong> 
              <br>筹集资金将暂时托管在智能合约中。
              <br>筹款结束后，请前往 <span class="link">个人中心-资金与提现</span> 申请提取。
            </div>

            <button type="submit" class="btn-submit" :disabled="loading">
              {{ loading ? '正在提交...' : '🚀 立即发布求助' }}
            </button>
          </div>

        </form>
      </div>
    </div>

    <div v-if="showSuccessModal" class="modal-mask" @click.self="closeModal">
      <div class="success-box">
        <div class="success-icon">🎉</div>
        <h3>提交成功！</h3>
        <p>您的求助申请已提交至后台。</p>
        <div class="steps">
          <div class="step active">1. 提交申请</div>
          <div class="line"></div>
          <div class="step">2. 管理员审核</div>
          <div class="line"></div>
          <div class="step">3. 上链募捐</div>
        </div>
        <p class="sub-text">您可以前往“个人中心-我的求助申请”查看审核进度。</p>
        <div class="modal-btns">
          <button class="btn-primary" @click="goToMyRequests">查看进度</button>
          <button class="btn-text" @click="closeModal">留在本页</button>
        </div>
      </div>
    </div>

  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import axios from 'axios' // 引入请求库

const router = useRouter()
const loading = ref(false)
const showSuccessModal = ref(false)
const fileInput = ref(null)

// 上传状态管理
const fileName = ref('')
const isUploading = ref(false) // 新增：控制上传时的文字提示

// 后端地址 (从环境变量读取，没有则默认 localhost:3000)
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000'

// 表单数据
const form = reactive({
  title: '',
  category: '医疗救助',
  target: '',
  desc: '',
  imageCid: '', // 新增：用于存储 IPFS 返回的 CID
  walletAddress: '' // ✅ 新增：绑定收款钱包地址
})

// 触发文件选择
const triggerUpload = () => {
  // 如果正在上传，禁止重复点击
  if (isUploading.value) return
  fileInput.value.click()
}

// 核心逻辑：选择文件后立即上传到后端
const handleFileChange = async (e) => {
  const file = e.target.files[0]
  if (!file) return

  // 1. 简单的文件校验
  if (file.size > 5 * 1024 * 1024) {
    alert('图片大小不能超过 5MB')
    return
  }

  // 2. 更新 UI 状态
  fileName.value = file.name
  isUploading.value = true // 开启“正在上传”状态

  // 3. 构造表单数据
  const formData = new FormData()
  formData.append('file', file)

  try {
    console.log('🌊 开始上传图片...', file.name)
    
    // 4. 发送请求给 NestJS
    const res = await axios.post(`${API_BASE_URL}/upload/image`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    })

    if (res.data && res.data.cid) {
      console.log('✅ IPFS 上传成功, CID:', res.data.cid)
      form.imageCid = res.data.cid // 关键：保存 CID
    } else {
      throw new Error('未返回 CID')
    }
  } catch (error) {
    console.error('上传出错:', error)
    alert('上传失败，请检查后端服务是否启动')
    fileName.value = '' // 清空文件名，让用户重试
    form.imageCid = ''
  } finally {
    isUploading.value = false // 结束“正在上传”状态
  }
}

// 提交逻辑
const handleSubmit = async () => {
  // 1. 校验 CID 是否存在
  if (!form.imageCid) {
    alert('请等待图片上传完成，或重新上传一张图片')
    return
  }
  
  // ✅ 新增：简单校验钱包地址是否为空
  if (!form.walletAddress) {
    alert('请填写收款钱包地址')
    return
  }

  loading.value = true
  
  try {
    // 2. 构造要发给后端的数据对象
    // 注意：字段名必须和 NestJS 后端 Entity 定义的属性名一致！
    const submitData = {
      title: form.title,
      // 前端叫 target, 后端叫 target_amount (得转换一下)
      target_amount: Number(form.target), 
      // 前端叫 desc, 后端叫 description
      description: form.desc,
      // 前端叫 imageCid, 后端叫 ipfsCid
      ipfsCid: form.imageCid,
      // 这里的 category 后端如果没建字段会忽略，但不影响
      category: form.category,
      // ✅ 新增：传给后端的钱包地址字段 (对应 Entity 里的 userWallet)
      userWallet: form.walletAddress
    }

    console.log('🚀 正在发送给后端:', submitData)

    // 3. 发送真实请求给 NestJS
    // 对应的后端接口是 HelpController 的 @Post('create')
    const res = await axios.post(`${API_BASE_URL}/help/create`, submitData)

    console.log('✅ 后端保存成功:', res.data)

    // 4. 显示成功弹窗
    showSuccessModal.value = true

  } catch (error) {
    console.error('提交失败:', error)
    alert('提交失败，请检查后端服务是否启动')
  } finally {
    loading.value = false
  }
}

// 跳转逻辑
const goToMyRequests = () => {
  router.push('/my-requests')
}

const closeModal = () => {
  showSuccessModal.value = false
  // 重置表单
  form.title = ''
  form.target = ''
  form.desc = ''
  form.imageCid = ''
  form.walletAddress = '' // ✅ 新增：重置钱包地址
  fileName.value = ''
}
</script>

<style scoped>
.help-page {
  min-height: 100vh;
  background-color: #f7f9fc;
  padding-bottom: 50px;
}

/* 1. Hero 区域 (定格背景) */
.hero-section {
  height: 400px;
  background-image: url('https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&q=80&w=1200'); /* 温暖的公益图片 */
  background-size: cover;
  background-position: center;
  /* 核心：背景定格 */
  background-attachment: fixed;
  position: relative;
}

.hero-overlay {
  position: absolute; top: 0; left: 0; width: 100%; height: 100%;
  background: linear-gradient(to bottom, rgba(0,0,0,0.3), rgba(0,0,0,0.7));
  display: flex; justify-content: center; align-items: center;
}

.hero-content { text-align: center; color: white; margin-top: -40px; }
.tag-pill { background: rgba(255,255,255,0.2); padding: 5px 15px; border-radius: 20px; font-size: 14px; backdrop-filter: blur(5px); border: 1px solid rgba(255,255,255,0.3); }
.hero-title { font-size: 42px; margin: 15px 0; text-shadow: 0 4px 10px rgba(0,0,0,0.3); }
.hero-desc { opacity: 0.9; font-size: 16px; max-width: 600px; margin: 0 auto; line-height: 1.6; }

/* 2. 表单容器 (悬浮重叠) */
.main-container {
  max-width: 800px;
  margin: -80px auto 0; /* 向上偏移，产生重叠效果 */
  position: relative;
  z-index: 10;
  padding: 0 20px;
}

.form-card {
  background: white;
  border-radius: 20px;
  padding: 40px;
  box-shadow: 0 20px 60px rgba(0,0,0,0.08);
}

.card-header { text-align: center; margin-bottom: 40px; }
.card-header h2 { margin: 0 0 10px 0; color: #333; }
.card-header p { color: #999; font-size: 14px; }

/* 表单分块 */
.section-title { font-size: 18px; color: #333; margin-bottom: 20px; border-left: 4px solid #FF6B81; padding-left: 10px; }
.req { color: #ff4d4f; margin-left: 4px; }

.input-group { margin-bottom: 20px; }
.input-group label { display: block; margin-bottom: 8px; font-weight: bold; color: #555; font-size: 14px; }
.input-group input, .input-group select, .input-group textarea {
  width: 100%; padding: 12px; border: 1px solid #e0e0e0; border-radius: 8px; font-size: 15px; transition: 0.3s; background: #fafafa;
}
.input-group input:focus, .input-group textarea:focus { border-color: #FF6B81; background: white; box-shadow: 0 0 0 3px rgba(255, 107, 129, 0.1); outline: none; }

/* ✅ 新增：提示文字样式 */
.hint-text { font-size: 12px; color: #999; margin-top: 5px; margin-left: 2px; }

/* 双列布局 */
.row-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }

/* 带后缀的输入框 */
.input-suffix-wrapper { position: relative; }
.suffix { position: absolute; right: 15px; top: 13px; color: #999; font-weight: bold; }

.divider { height: 1px; background: #f0f0f0; margin: 30px 0; }

/* 上传区域 */
.upload-tip { font-size: 12px; color: #999; margin-bottom: 10px; }
.upload-area {
  border: 2px dashed #ddd; border-radius: 12px; height: 120px;
  display: flex; justify-content: center; align-items: center; cursor: pointer;
  background: #fafafa; transition: 0.2s;
}
.upload-area:hover { border-color: #FF6B81; background: #fff0f5; }
.upload-placeholder { color: #999; display: flex; flex-direction: column; align-items: center; gap: 5px; }
.upload-success { color: #52c41a; display: flex; flex-direction: column; align-items: center; gap: 5px; font-weight: bold; }
.icon { font-size: 24px; }

/* 底部 */
.form-footer { margin-top: 40px; display: flex; flex-direction: column; gap: 20px; }
.safe-notice {
  background: #e6f7ff; color: #0050b3; padding: 15px; border-radius: 8px; font-size: 13px; line-height: 1.6;
}
.link { color: #096dd9; font-weight: bold; text-decoration: underline; }

.btn-submit {
  width: 100%; padding: 16px; background: linear-gradient(135deg, #FF6B81 0%, #FF8FA3 100%);
  color: white; border: none; border-radius: 30px; font-size: 18px; font-weight: bold; cursor: pointer;
  box-shadow: 0 8px 20px rgba(255, 107, 129, 0.3); transition: 0.2s;
}
.btn-submit:hover:not(:disabled) { transform: translateY(-2px); box-shadow: 0 12px 25px rgba(255, 107, 129, 0.4); }
.btn-submit:disabled { opacity: 0.7; cursor: not-allowed; }

/* 3. 成功弹窗 */
.modal-mask {
  position: fixed; top: 0; left: 0; width: 100%; height: 100%;
  background: rgba(0,0,0,0.5); backdrop-filter: blur(5px); z-index: 2000;
  display: flex; justify-content: center; align-items: center;
}
.success-box {
  background: white; width: 400px; padding: 30px; border-radius: 20px; text-align: center;
  box-shadow: 0 20px 50px rgba(0,0,0,0.2); animation: popIn 0.3s cubic-bezier(0.18, 0.89, 0.32, 1.28);
}
.success-icon { font-size: 50px; margin-bottom: 10px; }
.success-box h3 { margin: 10px 0; color: #333; }
.success-box p { color: #666; margin-bottom: 20px; }

.steps { display: flex; justify-content: space-between; align-items: center; margin: 20px 0; font-size: 12px; color: #ccc; }
.step { font-weight: bold; }
.step.active { color: #FF6B81; }
.line { flex: 1; height: 1px; background: #eee; margin: 0 5px; }

.sub-text { font-size: 12px; color: #999; margin-bottom: 25px; }

.modal-btns { display: flex; gap: 10px; }
.btn-primary { flex: 1; background: #333; color: white; border: none; padding: 12px; border-radius: 10px; cursor: pointer; font-weight: bold; }
.btn-text { flex: 1; background: #f5f5f5; color: #666; border: 1px solid #eee; padding: 12px; border-radius: 10px; cursor: pointer; }

@keyframes popIn { from { transform: scale(0.9); opacity: 0; } to { transform: scale(1); opacity: 1; } }
</style>