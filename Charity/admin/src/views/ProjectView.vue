<template>
  <div class="project-container">
    
    <div class="action-bar">
      <button class="btn-create" @click="openCreateModal">
        <span class="icon">+</span> 发起新项目
      </button>
      
      <div class="right-tools">
        <div class="search-box">
          <input type="text" v-model="searchText" placeholder="搜索项目名称..." />
          <button class="search-btn">🔍</button>
        </div>
      </div>
    </div>

    <div class="table-card">
      <table class="data-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>项目信息</th>
            <th>分类</th>
            <th>筹款进度</th>
            <th>状态</th>
            <th>操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="item in filteredList" :key="item.id">
            <td class="id-cell">#{{ item.id }}</td>
            <td>
              <div class="project-info">
                <div class="cover-img" :style="{ backgroundImage: `url(${item.image})` }"></div>
                <div class="text">
                  <div class="title">{{ item.title }}</div>
                  <div class="initiator">发起人: {{ item.initiator }}</div>
                </div>
              </div>
            </td>
            <td>
              <span class="tag" :class="getCategoryClass(item.category)">
                {{ categoryMap[item.category] }}
              </span>
            </td>
            <td class="progress-cell">
              <div class="progress-wrapper">
                <div class="progress-text">
                  <span>{{ item.raised }} ETH</span>
                  <span class="target">/ {{ item.target }} ETH</span>
                </div>
                <div class="progress-bar-bg">
                  <div 
                    class="progress-bar-fill" 
                    :style="{ width: calculatePercent(item.raised, item.target) + '%' }"
                  ></div>
                </div>
                <div class="percent-num">{{ calculatePercent(item.raised, item.target) }}%</div>
              </div>
            </td>
            <td>
              <span class="status-dot" :class="item.status"></span>
              {{ statusMap[item.status] }}
            </td>
            <td>
              <div class="action-group">
                <button class="btn-icon edit" title="编辑" @click="openEditModal(item)">✎</button>
                <button 
                  class="btn-icon" 
                  :class="item.status === 'active' ? 'pause' : 'play'"
                  :title="item.status === 'active' ? '暂停' : '恢复'"
                  @click="toggleStatus(item)"
                >
                  {{ item.status === 'active' ? '⏸' : '▶' }}
                </button>
                <button class="btn-icon delete" title="删除" @click="deleteItem(item.id)">🗑</button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div v-if="showModal" class="modal-overlay" @click.self="closeModal">
      <div class="project-modal">
        <div class="modal-header">
          <h3>{{ isEditMode ? '编辑募捐项目' : '发起新项目' }}</h3>
          <span class="close-btn" @click="closeModal">×</span>
        </div>

        <div class="modal-body">
          <div class="form-group">
            <label>项目标题</label>
            <input type="text" v-model="formData.title" placeholder="请输入有吸引力的标题" />
          </div>

          <div class="form-row">
            <div class="form-group half">
              <label>目标金额 (ETH)</label>
              <input type="number" v-model="formData.target" placeholder="0.00" />
            </div>
            <div class="form-group half">
              <label>项目分类</label>
              <select v-model="formData.category">
                <option value="medical">医疗救助</option>
                <option value="education">助学圆梦</option>
                <option value="emergency">紧急救灾</option>
                <option value="public">公益设施</option>
              </select>
            </div>
          </div>

          <div class="form-group">
            <label>项目封面图 (URL)</label>
            <div class="image-input-group">
              <input type="text" v-model="formData.image" placeholder="https://..." />
              <div class="img-preview" :style="{ backgroundImage: `url(${formData.image})` }"></div>
            </div>
          </div>

          <div class="form-group">
            <label>项目详情描述</label>
            <textarea v-model="formData.desc" rows="5" placeholder="请详细描述项目背景、资金用途等..."></textarea>
          </div>
        </div>

        <div class="modal-footer">
          <button class="btn-cancel" @click="closeModal">取消</button>
          <button class="btn-save" @click="saveProject">
            {{ isEditMode ? '保存修改' : '立即发布' }}
          </button>
        </div>
      </div>
    </div>

  </div>
</template>

<script setup>
import { ref, computed, reactive } from 'vue'

// --- 数据字典 ---
const categoryMap = {
  medical: '医疗救助',
  education: '助学圆梦',
  emergency: '紧急救灾',
  public: '公益设施'
}

const statusMap = {
  active: '募捐中',
  paused: '已暂停',
  completed: '已结束'
}

// --- 模拟数据 ---
const projectList = ref([
  {
    id: 101,
    title: '山村小学图书馆建设计划',
    initiator: '官方基金会',
    category: 'education',
    target: 5.0,
    raised: 3.2,
    status: 'active',
    image: 'https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&q=80&w=200',
    desc: '为偏远山区捐赠2000本图书。'
  },
  {
    id: 102,
    title: '地震灾区物资紧急援助',
    initiator: '红十字协会',
    category: 'emergency',
    target: 10.0,
    raised: 8.9,
    status: 'active',
    image: 'https://images.unsplash.com/photo-1469571486292-0ba58a3f068b?auto=format&fit=crop&q=80&w=200',
    desc: '紧急采购帐篷和水。'
  },
  {
    id: 103,
    title: '大一新生贫困助学金',
    initiator: '校友会',
    category: 'education',
    target: 2.0,
    raised: 2.0,
    status: 'completed',
    image: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&q=80&w=200',
    desc: '资助5名贫困新生。'
  }
])

const searchText = ref('')
const showModal = ref(false)
const isEditMode = ref(false)

// 表单数据模型
const formData = reactive({
  id: null,
  title: '',
  target: '',
  category: 'education',
  image: '',
  desc: ''
})

// --- 计算逻辑 ---
const filteredList = computed(() => {
  if (!searchText.value) return projectList.value
  return projectList.value.filter(item => item.title.includes(searchText.value))
})

const calculatePercent = (raised, target) => {
  if (!target) return 0
  return Math.min(Math.round((raised / target) * 100), 100)
}

const getCategoryClass = (cat) => {
  const map = { medical: 'red', education: 'blue', emergency: 'orange', public: 'green' }
  return map[cat] || 'gray'
}

// --- 操作逻辑 ---
const openCreateModal = () => {
  isEditMode.value = false
  // 重置表单
  Object.assign(formData, { id: null, title: '', target: '', category: 'education', image: 'https://via.placeholder.com/150', desc: '' })
  showModal.value = true
}

const openEditModal = (item) => {
  isEditMode.value = true
  // 填充表单
  Object.assign(formData, item)
  showModal.value = true
}

const closeModal = () => {
  showModal.value = false
}

const saveProject = () => {
  if (isEditMode.value) {
    // 编辑逻辑：找到原数据并更新 (模拟)
    const index = projectList.value.findIndex(p => p.id === formData.id)
    if (index !== -1) {
      Object.assign(projectList.value[index], formData)
    }
    alert('保存成功！')
  } else {
    // 新建逻辑：添加到列表 (模拟)
    projectList.value.unshift({
      ...formData,
      id: Date.now(), // 随机ID
      initiator: '管理员',
      raised: 0,
      status: 'active'
    })
    alert('发布成功！项目已上链。')
  }
  closeModal()
}

const toggleStatus = (item) => {
  item.status = item.status === 'active' ? 'paused' : 'active'
}

const deleteItem = (id) => {
  if (confirm('确定要删除这个项目吗？此操作不可逆。')) {
    projectList.value = projectList.value.filter(p => p.id !== id)
  }
}
</script>

<style scoped>
.project-container {
  display: flex;
  flex-direction: column;
  height: 100%;
}

/* 顶部操作栏 */
.action-bar {
  display: flex;
  justify-content: space-between;
  margin-bottom: 20px;
}

.btn-create {
  background: linear-gradient(135deg, #FF6B81 0%, #FF8FA3 100%);
  color: white;
  border: none;
  padding: 10px 24px;
  border-radius: 8px;
  font-weight: bold;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 8px;
  box-shadow: 0 4px 10px rgba(255, 107, 129, 0.3);
  transition: transform 0.2s;
}
.btn-create:hover { transform: translateY(-2px); }
.btn-create .icon { font-size: 18px; font-weight: bold; }

.search-box {
  display: flex;
  background: white;
  border-radius: 8px;
  overflow: hidden;
  border: 1px solid #eee;
}
.search-box input { border: none; padding: 0 15px; outline: none; width: 200px; }
.search-btn { border: none; background: white; padding: 0 15px; cursor: pointer; }

/* 表格样式 */
.table-card {
  background: white;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 4px 12px rgba(0,0,0,0.02);
  overflow-x: auto;
}

.data-table { width: 100%; border-collapse: collapse; font-size: 14px; }
.data-table th { text-align: left; padding: 15px 10px; color: #888; border-bottom: 1px solid #eee; }
.data-table td { padding: 15px 10px; border-bottom: 1px solid #f9f9f9; vertical-align: middle; color: #333; }

.id-cell { font-family: monospace; color: #888; }

.project-info { display: flex; gap: 12px; align-items: center; }
.cover-img {
  width: 60px; height: 40px; border-radius: 4px; background-size: cover; background-position: center; background-color: #eee;
}
.project-info .title { font-weight: 500; color: #333; margin-bottom: 4px; }
.project-info .initiator { font-size: 12px; color: #999; }

.tag { padding: 4px 8px; border-radius: 4px; font-size: 12px; }
.tag.red { background: #fff1f0; color: #f5222d; }
.tag.blue { background: #e6f7ff; color: #1890ff; }
.tag.orange { background: #fff7e6; color: #fa8c16; }
.tag.green { background: #f6ffed; color: #52c41a; }

/* 进度条 */
.progress-wrapper { width: 180px; }
.progress-text { display: flex; justify-content: space-between; font-size: 12px; margin-bottom: 4px; }
.progress-text .target { color: #999; }
.progress-bar-bg { height: 6px; background: #f0f0f0; border-radius: 3px; overflow: hidden; position: relative; }
.progress-bar-fill { height: 100%; background: #FF6B81; border-radius: 3px; }
.percent-num { font-size: 10px; color: #FF6B81; text-align: right; margin-top: 2px; }

/* 状态点 */
.status-dot { display: inline-block; width: 6px; height: 6px; border-radius: 50%; margin-right: 5px; }
.status-dot.active { background: #52c41a; box-shadow: 0 0 0 2px rgba(82, 196, 26, 0.2); }
.status-dot.paused { background: #fa8c16; }
.status-dot.completed { background: #d9d9d9; }

/* 按钮组 */
.action-group { display: flex; gap: 8px; }
.btn-icon {
  width: 32px; height: 32px; border: 1px solid #eee; background: white; border-radius: 6px;
  cursor: pointer; display: flex; align-items: center; justify-content: center; color: #666; transition: 0.2s;
}
.btn-icon:hover { border-color: #FF6B81; color: #FF6B81; }
.btn-icon.delete:hover { border-color: #ff4d4f; color: #ff4d4f; }

/* 弹窗样式 */
.modal-overlay {
  position: fixed; top: 0; left: 0; width: 100%; height: 100%;
  background: rgba(0,0,0,0.5); backdrop-filter: blur(4px);
  display: flex; justify-content: center; align-items: center; z-index: 1000;
}

.project-modal {
  background: white; width: 600px; border-radius: 12px;
  box-shadow: 0 20px 50px rgba(0,0,0,0.2); animation: slideUp 0.3s;
}

.modal-header { padding: 20px; border-bottom: 1px solid #eee; display: flex; justify-content: space-between; align-items: center; }
.modal-header h3 { margin: 0; }
.close-btn { font-size: 24px; cursor: pointer; color: #999; }

.modal-body { padding: 20px; display: flex; flex-direction: column; gap: 15px; }
.form-group label { display: block; margin-bottom: 6px; font-size: 14px; color: #666; }
.form-group input, .form-group select, .form-group textarea {
  width: 100%; padding: 10px; border: 1px solid #ddd; border-radius: 6px; outline: none; font-size: 14px;
}
.form-group textarea { resize: vertical; }

.form-row { display: flex; gap: 20px; }
.half { flex: 1; }

.image-input-group { display: flex; gap: 10px; }
.img-preview { width: 50px; height: 40px; border-radius: 4px; background-color: #eee; background-size: cover; border: 1px solid #ddd; flex-shrink: 0; }

.modal-footer { padding: 20px; border-top: 1px solid #eee; display: flex; justify-content: flex-end; gap: 10px; }
.btn-cancel { background: white; border: 1px solid #ddd; padding: 8px 20px; border-radius: 6px; cursor: pointer; }
.btn-save { background: #FF6B81; color: white; border: none; padding: 8px 20px; border-radius: 6px; cursor: pointer; }

@keyframes slideUp {
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
}
</style>