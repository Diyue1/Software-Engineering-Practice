import { createApp } from 'vue'
import { createPinia } from 'pinia'
import router from './router'
import App from './App.vue'

// 全局导入Naive UI
import naive from 'naive-ui'

// 通用字体 - 使用本地字体替代vfonts
import './styles/local-fonts.css'
// 绳网UI设计系统 - 融合两个项目
import './styles/interknot-ui-system.css'

const app = createApp(App)
const pinia = createPinia()

app.use(pinia)
app.use(router)
app.use(naive)

app.mount('#app')
