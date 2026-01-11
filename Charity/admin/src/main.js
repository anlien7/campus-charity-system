import './assets/main.css'

import { createApp } from 'vue'
import App from './App.vue'
import router from './router'

import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css' 

const app = createApp(App)

app.use(router)
app.use(ElementPlus) // 👈 别忘了注册插件

app.mount('#app')
