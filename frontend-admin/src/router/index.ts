import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import type { AppMenuItem } from '@/types'

export const menuConfig: AppMenuItem[] = [
  {
    path: '/dashboard',
    name: 'Dashboard',
    component: () => import('@/views/dashboard/index.vue'),
    meta: { title: '仪表盘', icon: 'Odometer' }
  },
  {
    path: '/asset',
    meta: { title: '资产管理', icon: 'Box' },
    children: [
      {
        path: '/asset/device',
        name: 'Device',
        component: () => import('@/views/device/index.vue'),
        meta: { title: '设备列表', icon: 'Monitor' }
      },
      {
        path: '/asset/category',
        name: 'Category',
        component: () => import('@/views/category/index.vue'),
        meta: { title: '设备分类', icon: 'Menu' }
      }
    ]
  },
  {
    path: '/department',
    name: 'Department',
    component: () => import('@/views/department/index.vue'),
    meta: { title: '部门管理', icon: 'OfficeBuilding' }
  },
  {
    path: '/record/usage',
    name: 'Usage',
    component: () => import('@/views/usage/index.vue'),
    meta: { title: '资产领用记录', icon: 'Tickets' }
  },
  {
    path: '/record/repair',
    name: 'Repair',
    component: () => import('@/views/repair/index.vue'),
    meta: { title: '维修记录', icon: 'SetUp' }
  },
  {
    path: '/system',
    meta: { title: '系统设置', icon: 'Setting' },
    children: [
      {
        path: '/system/user',
        name: 'User',
        component: () => import('@/views/system/user.vue'),
        meta: { title: '用户管理', icon: 'User' }
      },
      {
        path: '/system/role',
        name: 'Role',
        component: () => import('@/views/system/role.vue'),
        meta: { title: '角色管理', icon: 'UserFilled' }
      }
    ]
  }
]

function flattenMenuRoutes(menus: AppMenuItem[]): RouteRecordRaw[] {
  const routes: RouteRecordRaw[] = []
  menus.forEach(item => {
    if (item.component) {
      routes.push({
        path: item.path,
        name: item.name,
        component: item.component as RouteRecordRaw['component'],
        meta: item.meta as unknown as RouteRecordRaw['meta']
      })
    }
    if (item.children) {
      routes.push(...flattenMenuRoutes(item.children))
    }
  })
  return routes
}

const routes: RouteRecordRaw[] = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/login/index.vue'),
    meta: { title: '登录', requiresAuth: false }
  },
  {
    path: '/',
    component: () => import('@/layouts/MainLayout.vue'),
    redirect: '/dashboard',
    meta: { requiresAuth: true },
    children: flattenMenuRoutes(menuConfig)
  },
  {
    path: '/:pathMatch(.*)*',
    redirect: '/dashboard'
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach((to, _from, next) => {
  document.title = to.meta.title ? `${String(to.meta.title)} - 设备资产管理系统` : '设备资产管理系统'
  const authStore = useAuthStore()

  if (to.meta.requiresAuth !== false) {
    if (!authStore.isLoggedIn) {
      next('/login')
      return
    }

    const validSession = authStore.syncCurrentUser()
    if (!validSession) {
      next('/login')
      return
    }

    if (!authStore.hasSystemAccess && to.path.startsWith('/system')) {
      next('/dashboard')
      return
    }
  }

  if (to.path === '/login' && authStore.isLoggedIn) {
    next('/dashboard')
    return
  }

  next()
})

export default router
