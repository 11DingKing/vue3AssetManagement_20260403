<template>
  <el-container class="main-layout">
    <el-aside :width="isCollapse ? '64px' : '220px'" class="sidebar">
      <div class="logo-area">
        <el-icon :size="28" color="#409eff"><Monitor /></el-icon>
        <span v-show="!isCollapse" class="logo-text">设备资产管理</span>
      </div>
      <el-scrollbar class="sidebar-scroll">
        <el-menu
          :default-active="route.path"
          :collapse="isCollapse"
          :collapse-transition="false"
          :background-color="menuTheme.backgroundColor"
          :text-color="menuTheme.textColor"
          :active-text-color="menuTheme.activeTextColor"
          router
          unique-opened
          class="sidebar-menu"
        >
          <template v-for="item in displayMenuConfig" :key="item.path">
            <el-sub-menu v-if="item.children" :index="item.path">
              <template #title>
                <el-icon><component :is="item.meta.icon" /></el-icon>
                <span>{{ item.meta.title }}</span>
              </template>
              <el-menu-item
                v-for="child in item.children"
                :key="child.path"
                :index="child.path"
              >
                <el-icon><component :is="child.meta.icon" /></el-icon>
                <template #title>{{ child.meta.title }}</template>
              </el-menu-item>
            </el-sub-menu>
            <el-menu-item v-else :index="item.path">
              <el-icon><component :is="item.meta.icon" /></el-icon>
              <template #title>{{ item.meta.title }}</template>
            </el-menu-item>
          </template>
        </el-menu>
      </el-scrollbar>
    </el-aside>

    <el-container class="main-area">
      <el-header class="header">
        <div class="header-left">
          <el-icon class="collapse-btn" :size="20" @click="isCollapse = !isCollapse">
            <Fold v-if="!isCollapse" />
            <Expand v-else />
          </el-icon>
          <el-breadcrumb separator="/">
            <template v-for="(crumb, idx) in breadcrumbs" :key="idx">
              <el-breadcrumb-item>{{ crumb }}</el-breadcrumb-item>
            </template>
          </el-breadcrumb>
        </div>
        <div class="header-right">
          <el-switch
            :model-value="themeStore.isDark"
            @change="themeStore.toggleTheme"
          />
          <el-dropdown trigger="click" @command="handleCommand">
            <div class="user-info">
              <span class="user-name">{{ authStore.username }}</span>
              <el-icon :size="14"><ArrowDown /></el-icon>
            </div>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item command="logout">
                  <el-icon><SwitchButton /></el-icon>退出登录
                </el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </el-header>

      <el-main class="content">
        <router-view v-slot="{ Component }">
          <transition name="fade-transform" mode="out-in">
            <component :is="Component" />
          </transition>
        </router-view>
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useThemeStore } from '@/stores/theme'
import { menuConfig } from '@/router'
import type { AppMenuItem } from '@/types'

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()
const themeStore = useThemeStore()
const isCollapse = ref<boolean>(false)

const displayMenuConfig = computed<AppMenuItem[]>(() => {
  if (authStore.hasSystemAccess) return menuConfig
  return menuConfig.filter(item => item.path !== '/system')
})

const menuTheme = computed(() => ({
  backgroundColor: themeStore.isDark ? '#1d2838' : '#304156',
  textColor: themeStore.isDark ? '#c7d2e2' : '#bfcbd9',
  activeTextColor: '#5aa9ff'
}))

const breadcrumbs = computed<string[]>(() => {
  const crumbs: string[] = []
  const path = route.path
  for (const item of displayMenuConfig.value) {
    if (item.children) {
      const child = item.children.find(menu => menu.path === path)
      if (child) {
        crumbs.push(item.meta.title, child.meta.title)
        return crumbs
      }
    } else if (item.path === path && path !== '/dashboard') {
      crumbs.push(item.meta.title)
      return crumbs
    }
  }
  return crumbs
})

function handleCommand(command: string): void {
  if (command === 'logout') {
    authStore.logout()
    void router.push('/login')
  }
}
</script>

<style lang="scss" scoped>
.main-layout {
  height: 100vh;
  overflow: hidden;
}

.sidebar {
  background: var(--app-sidebar-bg);
  transition: width 0.28s ease;
  overflow: hidden;
  box-shadow: 2px 0 8px rgba(0, 0, 0, 0.15);

  .logo-area {
    height: $header-height;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 10px;
    background: var(--app-sidebar-dark-bg);
    overflow: hidden;
    white-space: nowrap;

    .logo-text {
      color: #fff;
      font-size: 16px;
      font-weight: 600;
      letter-spacing: 1px;
    }
  }

  .sidebar-scroll {
    height: calc(100vh - #{$header-height});
  }

  .sidebar-menu {
    border-right: none;
  }
}

.main-area {
  background: var(--app-bg-color);
  overflow: hidden;
}

.header {
  height: $header-height;
  background: var(--app-header-bg);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 $spacing-lg;
  box-shadow: var(--app-header-shadow);
  border-bottom: 1px solid var(--app-border-color);
  z-index: 10;

  .header-left {
    display: flex;
    align-items: center;
    gap: $spacing-md;

    .collapse-btn {
      cursor: pointer;
      color: var(--app-text-regular);
      transition: color 0.2s;
      &:hover { color: $primary-color; }
    }
  }

  .header-right {
    display: flex;
    align-items: center;
    gap: $spacing-sm;

    .theme-toggle {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 4px 8px;
      border: 1px solid var(--app-border-color);
      border-radius: 999px;
      background: var(--app-header-bg);

      .theme-label {
        font-size: 12px;
        color: var(--app-text-regular);
        white-space: nowrap;
      }
    }

    .user-info {
      display: flex;
      align-items: center;
      gap: 8px;
      cursor: pointer;
      padding: 4px 8px;
      border-radius: $radius-base;
      color: var(--app-text-regular);
      transition: background 0.2s;
      &:hover { background: var(--app-hover-bg); }

      .user-name {
        font-size: $font-size-base;
        color: var(--app-text-primary);
      }
    }
  }
}

.content {
  padding: $spacing-lg;
  overflow-y: auto;
  background: var(--app-bg-color);
}

.fade-transform-enter-active,
.fade-transform-leave-active {
  transition: all 0.25s ease;
}
.fade-transform-enter-from {
  opacity: 0;
  transform: translateX(-10px);
}
.fade-transform-leave-to {
  opacity: 0;
  transform: translateX(10px);
}
</style>
