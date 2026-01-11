<template>
  <div class="dashboard-container">
    
    <div class="welcome-section">
      <div class="welcome-text">
        <h2>早安，管理员 Admin 👋</h2>
        <p>今天是 {{ currentDate }}，系统运行平稳，爱心持续传递中。</p>
      </div>
      <div class="action-box">
        <button class="action-btn">📥 导出报表</button>
        <button class="action-btn primary">System Settings</button>
      </div>
    </div>

    <div class="stats-grid">
      <div class="stat-card">
        <div class="icon-wrapper pink-bg">📝</div>
        <div class="stat-info">
          <span class="label">待审核求助</span>
          <span class="value">18</span>
        </div>
        <div class="trend up">较昨日 +4 🔼</div>
      </div>

      <div class="stat-card">
        <div class="icon-wrapper purple-bg">💰</div>
        <div class="stat-info">
          <span class="label">累计筹款 (ETH)</span>
          <span class="value">1,024.5</span>
        </div>
        <div class="trend">链上实时同步</div>
      </div>

      <div class="stat-card">
        <div class="icon-wrapper blue-bg">👥</div>
        <div class="stat-info">
          <span class="label">注册用户</span>
          <span class="value">3,201</span>
        </div>
        <div class="trend up">活跃度 85% 🔼</div>
      </div>

      <div class="stat-card">
        <div class="icon-wrapper green-bg">📦</div>
        <div class="stat-info">
          <span class="label">区块高度</span>
          <span class="value">#12,451</span>
        </div>
        <div class="trend">运行正常 ✅</div>
      </div>
    </div>

    <div class="charts-row">
      <div class="chart-card line-chart-card">
        <div class="card-header">
          <h3>近七日爱心筹款趋势 (ETH)</h3>
        </div>
        <div ref="lineChartRef" class="chart-box"></div>
      </div>

      <div class="chart-card pie-chart-card">
        <div class="card-header">
          <h3>求助类型分布</h3>
        </div>
        <div ref="pieChartRef" class="chart-box"></div>
      </div>
    </div>

    <div class="bottom-section">
      <div class="table-card">
        <div class="card-header">
          <h3>🚨 最新待审核申请 (Priority)</h3>
          <router-link to="/audit" class="link-more">查看全部 →</router-link>
        </div>
        <table class="data-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>申请人</th>
              <th>标题</th>
              <th>类型</th>
              <th>申请时间</th>
              <th>状态</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="item in auditList" :key="item.id">
              <td>{{ item.id }}</td>
              <td>
                <div class="user-cell">
                  <div class="avatar-sm">{{ item.name[0] }}</div>
                  {{ item.name }}
                </div>
              </td>
              <td class="title-cell">{{ item.title }}</td>
              <td><span class="tag" :class="item.typeClass">{{ item.type }}</span></td>
              <td class="time-cell">{{ item.time }}</td>
              <td><span class="status-dot pending"></span> 待审核</td>
              <td>
                <button class="btn-audit">审核</button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import * as echarts from 'echarts'

// --- 数据部分 ---
const currentDate = new Date().toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' })

const auditList = ref([
  { id: '#2021', name: '张晓明', title: '突发家庭变故急需学费支持', type: '助学', typeClass: 'blue', time: '10分钟前' },
  { id: '#2022', name: '李阿姨', title: '重症ICU急需医疗费救命', type: '医疗', typeClass: 'red', time: '1小时前' },
  { id: '#2023', name: '王强', title: '地震灾区物资紧急援助', type: '救灾', typeClass: 'orange', time: '3小时前' },
  { id: '#2024', name: '赵丽', title: '山区小学图书角众筹计划', type: '公益', typeClass: 'green', time: '昨日' },
])

// --- ECharts 配置 ---
const lineChartRef = ref(null)
const pieChartRef = ref(null)
let lineChartInstance = null
let pieChartInstance = null

onMounted(() => {
  initLineChart()
  initPieChart()
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
  if (lineChartInstance) lineChartInstance.dispose()
  if (pieChartInstance) pieChartInstance.dispose()
})

const handleResize = () => {
  lineChartInstance?.resize()
  pieChartInstance?.resize()
}

// 1. 初始化折线图
const initLineChart = () => {
  lineChartInstance = echarts.init(lineChartRef.value)
  const option = {
    tooltip: { trigger: 'axis' },
    grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: ['周一', '周二', '周三', '周四', '周五', '周六', '周日'],
      axisLine: { lineStyle: { color: '#ccc' } }
    },
    yAxis: {
      type: 'value',
      splitLine: { lineStyle: { color: '#f0f0f0' } } // 虚线网格
    },
    series: [
      {
        name: '筹款额',
        type: 'line',
        smooth: true, // 平滑曲线
        symbol: 'circle',
        symbolSize: 8,
        itemStyle: { color: '#FF6B81' }, // 线条颜色：粉色
        areaStyle: {
          // 渐变填充
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(255, 107, 129, 0.5)' },
            { offset: 1, color: 'rgba(255, 107, 129, 0.01)' }
          ])
        },
        data: [120, 132, 101, 134, 90, 230, 210]
      }
    ]
  }
  lineChartInstance.setOption(option)
}

// 2. 初始化饼图
const initPieChart = () => {
  pieChartInstance = echarts.init(pieChartRef.value)
  const option = {
    tooltip: { trigger: 'item' },
    legend: { bottom: '0%', left: 'center' },
    color: ['#FF6B81', '#9F7AEA', '#4299E1', '#48BB78'], // 自定义配色
    series: [
      {
        name: '求助类型',
        type: 'pie',
        radius: ['40%', '70%'], // 环形图
        avoidLabelOverlap: false,
        itemStyle: {
          borderRadius: 10,
          borderColor: '#fff',
          borderWidth: 2
        },
        label: { show: false, position: 'center' },
        emphasis: {
          label: {
            show: true,
            fontSize: 20,
            fontWeight: 'bold'
          }
        },
        data: [
          { value: 1048, name: '医疗救助' },
          { value: 735, name: '助学圆梦' },
          { value: 580, name: '紧急救灾' },
          { value: 484, name: '公益设施' }
        ]
      }
    ]
  }
  pieChartInstance.setOption(option)
}
</script>

<style scoped>
/* 找到原来的 .stat-card 样式，修改如下 */
.stat-card {
  background: white;
  padding: 20px;
  border-radius: 12px;
  display: flex;
  flex-direction: column;
  position: relative;
  box-shadow: 0 4px 12px rgba(0,0,0,0.02);
  
  /* --- 新增：默认状态 --- */
  transition: all 0.3s ease; /* 增加过渡让颜色变化更丝滑 */
  filter: grayscale(100%);   /* 关键代码：默认完全去色（黑白） */
  opacity: 0.8;              /* 可选：稍微降低透明度，更显低调 */
}

/* --- 新增：悬停状态 --- */
.stat-card:hover {
  transform: translateY(-3px); /* 保留之前的上浮效果 */
  filter: grayscale(0%);       /* 关键代码：鼠标放上去恢复颜色 */
  opacity: 1;                  /* 恢复不透明 */
  box-shadow: 0 8px 20px rgba(0,0,0,0.1); /* 加深阴影，强调浮起感 */
}

/* --- 1. 顶部欢迎 --- */
.welcome-section {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: white;
  padding: 20px 30px;
  border-radius: 12px;
  box-shadow: 0 4px 12px rgba(0,0,0,0.02);
}

.welcome-text h2 { font-size: 20px; color: #333; margin-bottom: 5px; }
.welcome-text p { font-size: 14px; color: #888; }

.action-btn {
  padding: 8px 16px;
  border: 1px solid #ddd;
  background: white;
  border-radius: 6px;
  cursor: pointer;
  margin-left: 10px;
  color: #666;
  font-size: 14px;
  transition: all 0.2s;
}
.action-btn:hover { border-color: #FF6B81; color: #FF6B81; }
.action-btn.primary { background: #FF6B81; color: white; border: none; }
.action-btn.primary:hover { background: #E05269; }

/* --- 2. 统计卡片 --- */
.stats-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20px;
}

.stat-card {
  background: white;
  padding: 20px;
  border-radius: 12px;
  display: flex;
  flex-direction: column;
  position: relative;
  box-shadow: 0 4px 12px rgba(0,0,0,0.02);
  transition: transform 0.3s;
}
.stat-card:hover { transform: translateY(-3px); }

.icon-wrapper {
  width: 40px; height: 40px; border-radius: 8px;
  display: flex; align-items: center; justify-content: center;
  font-size: 20px; margin-bottom: 15px;
}
.pink-bg { background: #FFF0F5; color: #FF6B81; }
.purple-bg { background: #F3E8FF; color: #9F7AEA; }
.blue-bg { background: #E6F7FF; color: #4299E1; }
.green-bg { background: #F6FFED; color: #48BB78; }

.stat-info { margin-bottom: 10px; }
.stat-info .label { font-size: 13px; color: #999; display: block; }
.stat-info .value { font-size: 28px; font-weight: bold; color: #333; }

.trend { font-size: 12px; color: #999; }
.trend.up { color: #FF6B81; font-weight: 500; }

/* --- 3. 图表区域 --- */
.charts-row {
  display: grid;
  grid-template-columns: 2fr 1fr; /* 左2右1比例 */
  gap: 20px;
}

.chart-card {
  background: white;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 4px 12px rgba(0,0,0,0.02);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}
.card-header h3 { font-size: 16px; font-weight: bold; color: #333; border-left: 4px solid #FF6B81; padding-left: 10px; }
.link-more {
  font-size: 12px;
  color: #999;
  text-decoration: none; /* 去掉下划线 */
  transition: color 0.2s; /* 增加颜色变化的过渡动画 */
}

/* 必须单独写一个 :hover 规则 */
.link-more:hover {
  color: #FF6B81;
}

.chart-box {
  width: 100%;
  height: 300px;
}

/* --- 4. 表格样式 --- */
.table-card {
  background: white;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 4px 12px rgba(0,0,0,0.02);
}

.data-table { width: 100%; border-collapse: collapse; font-size: 14px; }
.data-table th { text-align: left; padding: 15px 10px; color: #999; font-weight: normal; border-bottom: 1px solid #eee; }
.data-table td { padding: 15px 10px; border-bottom: 1px solid #f9f9f9; color: #333; vertical-align: middle; }

.user-cell { display: flex; align-items: center; gap: 10px; font-weight: 500; }
.avatar-sm { 
  width: 28px; height: 28px; background: #FF6B81; color: white; 
  border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 12px; 
}

.tag { padding: 4px 8px; border-radius: 4px; font-size: 12px; }
.tag.blue { background: #e6f7ff; color: #1890ff; }
.tag.red { background: #fff1f0; color: #f5222d; }
.tag.orange { background: #fff7e6; color: #fa8c16; }
.tag.green { background: #f6ffed; color: #52c41a; }

.status-dot { display: inline-block; width: 6px; height: 6px; border-radius: 50%; margin-right: 5px; vertical-align: middle; }
.status-dot.pending { background: #fa8c16; box-shadow: 0 0 0 2px rgba(250, 140, 22, 0.2); }

.time-cell { color: #999; font-size: 13px; }
.title-cell { max-width: 200px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

.btn-audit {
  padding: 6px 16px;
  background: #FF6B81;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 12px;
  transition: background 0.2s;
}
.btn-audit:hover { background: #E05269; }
</style>