import { createApp } from 'vue'
import App from './App.vue'
import router from './router' // 新增这一行
import './style.css' // 如果你有全局样式文件

const app = createApp(App)
app.use(router) // 新增这一行
app.mount('#app')