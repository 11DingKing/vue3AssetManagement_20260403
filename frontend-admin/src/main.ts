import { createApp, type Component } from 'vue'
import { createPinia } from 'pinia'
import ElementPlus from 'element-plus'
import zhCn from 'element-plus/es/locale/lang/zh-cn'
import * as ElementPlusIconsVue from '@element-plus/icons-vue'
import 'element-plus/dist/index.css'
import 'element-plus/theme-chalk/dark/css-vars.css'

import App from './App.vue'
import router from './router'
import './styles/global.scss'
import { initAllMockData } from './utils/mock-data'
import { useThemeStore } from './stores/theme'

initAllMockData()

const app = createApp(App)

for (const [key, component] of Object.entries(ElementPlusIconsVue) as [string, Component][]) {
  app.component(key, component)
}

const pinia = createPinia()

app.use(pinia)
app.use(router)
app.use(ElementPlus, { locale: zhCn })

const themeStore = useThemeStore(pinia)
themeStore.initTheme()

app.mount('#app')
