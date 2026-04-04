<template>
  <div class="dashboard-page">
    <div class="page-header">
      <h2 class="page-title">仪表盘</h2>
    </div>

    <el-row :gutter="24" class="stat-row">
      <el-col :xs="24" :sm="12" :lg="6" v-for="item in statCards" :key="item.title">
        <div class="stat-card" :style="{ borderTop: `3px solid ${item.color}` }">
          <div class="stat-info">
            <p class="stat-label">{{ item.title }}</p>
            <p class="stat-value" :style="{ color: item.color }">{{ item.value }}</p>
          </div>
          <div class="stat-icon" :style="{ background: item.color + '15', color: item.color }">
            <el-icon :size="28"><component :is="item.icon" /></el-icon>
          </div>
        </div>
      </el-col>
    </el-row>

    <el-row :gutter="24">
      <el-col :xs="24" :lg="12">
        <div class="card-wrapper chart-card">
          <div class="card-title"><span>设备状态分布</span></div>
          <div ref="pieChartRef" class="chart-container"></div>
        </div>
      </el-col>
      <el-col :xs="24" :lg="12">
        <div class="card-wrapper chart-card">
          <div class="card-title"><span>各部门设备分布</span></div>
          <div ref="barChartRef" class="chart-container"></div>
        </div>
      </el-col>
    </el-row>

    <el-row :gutter="24" class="content-row">
      <el-col :xs="24" :lg="16">
        <div class="card-wrapper content-card">
          <div class="card-title">
            <div>
              <span>最近设备登记</span>
              <label>仅展示前6条数据</label>
            </div>
            <el-button type="primary" link @click="$router.push('/asset/device')">查看全部</el-button>
          </div>
          <div class="recent-device-content" v-loading="tableLoading">
            <el-table v-if="recentDevices.length" :data="recentDevices"   style="width: 100%">
              <el-table-column prop="code" label="设备编号" width="150" />
              <el-table-column prop="name" label="设备名称" min-width="180" />
              <el-table-column prop="categoryName" label="分类" width="100" />
              <el-table-column prop="status" label="状态" width="100">
                <template #default="{ row }">
                  <el-tag :type="statusMap[row.status]?.type" size="small">
                    {{ statusMap[row.status]?.label }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column label="登记时间" width="170">
                <template #default="{ row }">
                  {{ row.updateTime || row.createTime }}
                </template>
              </el-table-column>
            </el-table>
            <el-empty v-else class="card-empty" description="暂无设备登记数据" :image-size="90">
              <el-button type="primary" plain @click="$router.push('/asset/device')">去新增设备</el-button>
            </el-empty>
          </div>
        </div>
      </el-col>

      <el-col :xs="24" :lg="8">
        <div class="card-wrapper content-card">
          <div class="card-title"><span>分类分布</span></div>
          <div v-if="categoryStats.length" class="category-list">
            <div v-for="item in categoryStats" :key="item.name" class="category-item">
              <div class="category-info">
                <span class="category-name">{{ item.name }}</span>
                <span class="category-count">{{ item.count }} 台</span>
              </div>
              <el-progress
                :percentage="item.percent"
                :color="item.color"
                :stroke-width="8"
                :show-text="false"
              />
            </div>
          </div>
          <el-empty v-else class="card-empty" description="暂无分类分布数据" :image-size="90">
            <el-button type="primary" plain @click="$router.push('/asset/category')">去新增分类</el-button>
          </el-empty>
        </div>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import * as echarts from 'echarts'
import { useDeviceStore } from '@/stores/device'
import { useCategoryStore } from '@/stores/category'
import { useDepartmentStore } from '@/stores/department'
import { useThemeStore } from '@/stores/theme'
import type { Category, Department, Device } from '@/types'

interface StatCardItem {
  title: string
  value: number
  icon: string
  color: string
}

interface CategoryStatItem {
  name: string
  count: number
  percent: number
  color: string
}

const deviceStore = useDeviceStore()
const categoryStore = useCategoryStore()
const departmentStore = useDepartmentStore()
const themeStore = useThemeStore()

const statusMap: Record<number, { label: string; type: 'success' | 'warning' | 'danger' }> = {
  1: { label: '在用', type: 'success' },
  2: { label: '维修中', type: 'warning' },
  3: { label: '已报废', type: 'danger' }
}
const progressColors: string[] = ['#409eff', '#67c23a', '#e6a23c', '#f56c6c', '#909399', '#b37feb']

const statCards = computed<StatCardItem[]>(() => {
  const devices = deviceStore.list
  return [
    { title: '设备总数', value: devices.length, icon: 'Monitor', color: '#409eff' },
    { title: '在用设备', value: devices.filter(device => device.status === 1).length, icon: 'CircleCheck', color: '#67c23a' },
    { title: '维修中', value: devices.filter(device => device.status === 2).length, icon: 'Warning', color: '#e6a23c' },
    { title: '已报废', value: devices.filter(device => device.status === 3).length, icon: 'Delete', color: '#f56c6c' }
  ]
})

const recentDevices = computed<Device[]>(() => {
  return [...deviceStore.list]
    .sort((a, b) => {
      const timeA = a.updateTime || a.createTime || ''
      const timeB = b.updateTime || b.createTime || ''
      return timeB.localeCompare(timeA)
    })
    .slice(0, 6)
})

const categoryStats = computed<CategoryStatItem[]>(() => {
  const categories = categoryStore.list
  if (!categories.length) return []
  const total = deviceStore.list.length || 1
  return categories.map((category, index) => {
    const count = deviceStore.list.filter(device => device.categoryId === category.id && (!device.categoryName || device.categoryName === category.name)).length
    return {
      name: category.name,
      count,
      percent: Math.round((count / total) * 100),
      color: progressColors[index % progressColors.length]
    }
  })
})

const statusChartData = computed(() => {
  const devices = deviceStore.list
  return [
    { value: devices.filter(device => device.status === 1).length, name: '在用' },
    { value: devices.filter(device => device.status === 2).length, name: '维修中' },
    { value: devices.filter(device => device.status === 3).length, name: '已报废' }
  ]
})

const departmentChartData = computed(() => {
  const departments = departmentStore.list
  const devices = deviceStore.list
  const names: string[] = []
  const counts: number[] = []
  
  departments.forEach(dept => {
    const count = devices.filter(device => device.departmentId === dept.id).length
    if (count > 0 || dept.status === 1) {
      names.push(dept.name)
      counts.push(count)
    }
  })
  
  return { names, counts }
})

const tableLoading = ref<boolean>(true)
const pieChartRef = ref<HTMLElement | null>(null)
const barChartRef = ref<HTMLElement | null>(null)
let pieChart: echarts.ECharts | null = null
let barChart: echarts.ECharts | null = null

const chartTextColor = computed<string>(() => (themeStore.isDark ? '#c7d2e2' : '#606266'))

function initCharts(): void {
  if (pieChartRef.value) {
    pieChart = echarts.init(pieChartRef.value)
    pieChart.setOption({
      tooltip: { trigger: 'item', formatter: '{b}: {c} 台 ({d}%)' },
      legend: { bottom: 0, textStyle: { color: chartTextColor.value } },
      color: ['#67c23a', '#e6a23c', '#f56c6c'],
      series: [{
        type: 'pie',
        radius: ['40%', '65%'],
        center: ['50%', '45%'],
        label: { show: true, formatter: '{b}\n{c} 台' },
        data: statusChartData.value,
        emphasis: { itemStyle: { shadowBlur: 10, shadowOffsetX: 0, shadowColor: 'rgba(0,0,0,0.2)' } }
      }]
    })
  }

  if (barChartRef.value) {
    const { names, counts } = departmentChartData.value

    barChart = echarts.init(barChartRef.value)
    barChart.setOption({
      tooltip: { trigger: 'axis', formatter: '{b}: {c} 台' },
      grid: { top: 20, right: 20, bottom: 40, left: 60 },
      xAxis: { type: 'category', data: names, axisLabel: { color: chartTextColor.value, rotate: names.length > 5 ? 30 : 0 } },
      yAxis: { type: 'value', minInterval: 1, axisLabel: { color: chartTextColor.value } },
      series: [{
        type: 'bar',
        data: counts,
        barWidth: 36,
        itemStyle: {
          borderRadius: [4, 4, 0, 0],
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: '#409eff' },
            { offset: 1, color: '#79bbff' }
          ])
        }
      }]
    })
  }
}

function updateCharts(): void {
  if (pieChart) {
    pieChart.setOption({
      series: [{
        data: statusChartData.value
      }]
    })
  }

  if (barChart) {
    const { names, counts } = departmentChartData.value
    barChart.setOption({
      xAxis: { data: names },
      series: [{ data: counts }]
    })
  }
}

function handleResize(): void {
  pieChart?.resize()
  barChart?.resize()
}

watch(() => themeStore.isDark, async () => {
  await nextTick()
  pieChart?.dispose()
  barChart?.dispose()
  pieChart = null
  barChart = null
  initCharts()
})

watch([() => deviceStore.list, () => departmentStore.list], () => {
  updateCharts()
}, { deep: true })

onMounted(async () => {
  await Promise.all([deviceStore.fetchList(), categoryStore.fetchList(), departmentStore.fetchList()])
  tableLoading.value = false
  await nextTick()
  initCharts()
  window.addEventListener('resize', handleResize)
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', handleResize)
  pieChart?.dispose()
  barChart?.dispose()
})
</script>

<style lang="scss" scoped>
.dashboard-page {
  .stat-row { margin-bottom: $spacing-lg; }

  .stat-card {
    background: var(--app-card-bg);
    border-radius: $radius-base;
    box-shadow: $shadow-card;
    padding: $spacing-lg;
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: $spacing-md;
    transition: box-shadow 0.25s, transform 0.25s;
    &:hover { box-shadow: $shadow-hover; transform: translateY(-2px); }

    .stat-info {
      .stat-label { font-size: $font-size-base; color: var(--app-text-secondary); margin-bottom: 8px; }
      .stat-value { font-size: 28px; font-weight: 700; }
    }
    .stat-icon {
      width: 56px; height: 56px; border-radius: $radius-lg;
      display: flex; align-items: center; justify-content: center;
    }
  }

  .card-wrapper {
    background: var(--app-card-bg);
    border-radius: $radius-base;
    box-shadow: $shadow-card;
    padding: $spacing-lg;
    margin-bottom: $spacing-lg;

    .card-title {
      display: flex; align-items: center; justify-content: space-between;
      margin-bottom: $spacing-md; font-size: $font-size-md; font-weight: 600; color: var(--app-text-primary);
      label { font-weight: 400; color: var(--app-text-secondary); font-size: 12px; margin-left: 16px; }
    }
  }

  .chart-card {
    .chart-container { height: 280px; }
  }

  .content-row {
    display: flex;
    > .el-col { display: flex; }
    .content-card { width: 100%; display: flex; flex-direction: column; height: 380px; }
  }

  .recent-device-content {
    flex: 1; display: flex; flex-direction: column;
  }

  .card-empty {
    flex: 1; display: flex; align-items: center; justify-content: center;
  }

  .category-list {
    flex: 1; overflow-y: auto; padding-right: 4px;
    .category-item {
      margin-bottom: $spacing-md;
      &:last-child { margin-bottom: 0; }
      .category-info {
        display: flex; justify-content: space-between; margin-bottom: 6px;
        .category-name { font-size: $font-size-base; color: var(--app-text-regular); }
        .category-count { font-size: $font-size-sm; color: var(--app-text-secondary); }
      }
    }
  }
}
</style>
