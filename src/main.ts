import { createApp } from 'vue'
import ElementPlus from 'element-plus'
import zhCn from 'element-plus/es/locale/lang/zh-cn'
import 'element-plus/dist/index.css'
import * as ElementPlusIconsVue from '@element-plus/icons-vue'

import App from './App.vue'
import router from './router'
import { setupPinia } from './stores'
import { setupMock } from './mock'
import { setupDirectives } from './directives'

import './styles/global.scss'

const app = createApp(App)

// 全局注册 Element Plus 图标
for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
  app.component(key, component)
}

// Mock 开发环境自动启用
setupMock()

// 状态管理
setupPinia(app)

// 路由
app.use(router)

// Element Plus 中文
app.use(ElementPlus, { locale: zhCn })

// 自定义指令
setupDirectives(app)

app.mount('#app')
