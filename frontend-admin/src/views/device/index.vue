<template>
  <div class="device-page">
    <div class="page-header">
      <h2 class="page-title">设备管理</h2>
      <el-button type="primary" :icon="Plus" @click="handleAdd">新增设备</el-button>
    </div>

    <div class="search-bar">
      <el-input
        v-model="searchForm.keyword"
        placeholder="搜索名称 / 编号"
        :prefix-icon="Search"
        clearable
        style="width: 240px"
      />
      <el-select
        v-model="searchForm.categoryId"
        placeholder="设备类型"
        clearable
        style="width: 160px"
      >
        <el-option
          v-for="cat in categoryStore.list"
          :key="cat.id"
          :label="cat.name"
          :value="cat.id"
        />
      </el-select>
      <el-select
        v-model="searchForm.status"
        placeholder="设备状态"
        clearable
        style="width: 140px"
      >
        <el-option label="在用" :value="1" />
        <el-option label="维修中" :value="2" />
        <el-option label="已报废" :value="3" />
      </el-select>
      <el-button type="primary" :icon="Search" @click="handleSearch">搜索</el-button>
      <el-button :icon="Refresh" @click="handleReset">重置</el-button>
    </div>

    <div class="table-wrapper">
      <el-table
        :data="pagedData"
        v-loading="tableLoading"
        border
        max-height="400"
        style="width: 100%"
        row-key="id"
      >
        <el-table-column prop="id" label="ID" width="80" align="center" />
        <el-table-column prop="name" label="名称" min-width="180" align="center" show-overflow-tooltip />
        <el-table-column prop="code" label="编号" width="150" align="center" />
        <el-table-column prop="categoryName" label="类型" width="120" align="center" />
        <el-table-column prop="purchaseDate" label="购置日期" width="120" align="center" />
        <el-table-column prop="departmentName" label="所在部门" width="120" align="center" />
        <el-table-column prop="status" label="状态" width="100" align="center">
          <template #default="{ row }">
            <el-tag :type="statusMap[row.status]?.type" size="small" effect="light">
              {{ statusMap[row.status]?.label }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="220" fixed="right" align="center">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click="handleView(row)">
              <el-icon><View /></el-icon>查看
            </el-button>
            <el-button type="primary" link size="small" @click="handleEdit(row)">
              <el-icon><Edit /></el-icon>编辑
            </el-button>
            <el-button type="danger" link size="small" @click="handleDelete(row.id)">
              <el-icon><Delete /></el-icon>删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-wrapper">
        <el-pagination
          v-model:current-page="pagination.page"
          v-model:page-size="pagination.size"
          :page-sizes="[10, 20, 50]"
          :total="filteredData.length"
          layout="total, sizes, prev, pager, next, jumper"
          background
        />
      </div>
    </div>

    <DeviceForm
      v-model:visible="formVisible"
      :edit-data="currentRow"
      @submit="handleSubmit"
    />

    <el-dialog v-model="detailVisible" title="设备详情" width="720px">
      <el-descriptions v-if="detailRow" :column="2" border>
        <el-descriptions-item label="设备ID">{{ detailRow.id }}</el-descriptions-item>
        <el-descriptions-item label="设备编号">{{ detailRow.code }}</el-descriptions-item>
        <el-descriptions-item label="设备名称">{{ detailRow.name }}</el-descriptions-item>
        <el-descriptions-item label="设备分类">{{ detailRow.categoryName || '-' }}</el-descriptions-item>
        <el-descriptions-item label="品牌">{{ detailRow.brand || '-' }}</el-descriptions-item>
        <el-descriptions-item label="型号">{{ detailRow.model || '-' }}</el-descriptions-item>
        <el-descriptions-item label="序列号">{{ detailRow.sn || '-' }}</el-descriptions-item>
        <el-descriptions-item label="所在部门">{{ detailRow.departmentName || '-' }}</el-descriptions-item>
        <el-descriptions-item label="购置日期">{{ detailRow.purchaseDate || '-' }}</el-descriptions-item>
        <el-descriptions-item label="采购价格">{{ typeof detailRow.price === 'number' ? `¥${detailRow.price.toLocaleString()}` : '-' }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="statusMap[detailRow.status]?.type" size="small" effect="light">
            {{ statusMap[detailRow.status]?.label || '-' }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="创建时间">{{ detailRow.createTime || '-' }}</el-descriptions-item>
        <el-descriptions-item label="更新时间">{{ detailRow.updateTime || '-' }}</el-descriptions-item>
        <el-descriptions-item label="备注说明" :span="2">{{ detailRow.description || '-' }}</el-descriptions-item>
      </el-descriptions>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { Plus, Search, Refresh } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useDeviceStore } from '@/stores/device'
import { useCategoryStore } from '@/stores/category'
import type { Device } from '@/types'
import DeviceForm from './DeviceForm.vue'

interface DeviceSearchForm {
  keyword: string
  categoryId: number | null
  status: number | null
}

interface DevicePagination {
  page: number
  size: number
}

const deviceStore = useDeviceStore()
const categoryStore = useCategoryStore()

const statusMap: Record<number, { label: string; type: 'success' | 'warning' | 'danger' }> = {
  1: { label: '在用', type: 'success' },
  2: { label: '维修中', type: 'warning' },
  3: { label: '已报废', type: 'danger' }
}

const searchForm = reactive<DeviceSearchForm>({ keyword: '', categoryId: null, status: null })
const pagination = reactive<DevicePagination>({ page: 1, size: 10 })
const formVisible = ref<boolean>(false)
const detailVisible = ref<boolean>(false)
const currentRow = ref<Device | null>(null)
const detailRow = ref<Device | null>(null)
const filteredData = ref<Device[]>([])
const tableLoading = ref<boolean>(false)

function applyFilter(): void {
  tableLoading.value = true
  let data = [...deviceStore.list]
  if (searchForm.keyword) {
    const kw = searchForm.keyword.toLowerCase()
    data = data.filter(device =>
      device.name.toLowerCase().includes(kw) || device.code.toLowerCase().includes(kw)
    )
  }
  if (searchForm.categoryId !== null) {
    data = data.filter(device => device.categoryId === searchForm.categoryId)
  }
  if (searchForm.status !== null) {
    data = data.filter(device => device.status === searchForm.status)
  }
  filteredData.value = data.sort((a, b) => (b.id ?? 0) - (a.id ?? 0))
  setTimeout(() => { tableLoading.value = false }, 300)
}

const pagedData = computed<Device[]>(() => {
  const start = (pagination.page - 1) * pagination.size
  return filteredData.value.slice(start, start + pagination.size)
})

function handleSearch(): void {
  pagination.page = 1
  applyFilter()
}

function handleReset(): void {
  searchForm.keyword = ''
  searchForm.categoryId = null
  searchForm.status = null
  pagination.page = 1
  applyFilter()
}

function handleAdd(): void {
  currentRow.value = null
  formVisible.value = true
}

function handleView(row: Device): void {
  detailRow.value = { ...row }
  detailVisible.value = true
}

function handleEdit(row: Device): void {
  currentRow.value = { ...row }
  formVisible.value = true
}

async function handleDelete(id: number): Promise<void> {
  try {
    await ElMessageBox.confirm('确定要删除此设备吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    await deviceStore.remove(id)
    ElMessage.success('删除成功')
    applyFilter()
  } catch {
    // 用户取消
  }
}

async function handleSubmit(formData: Device, isEdit: boolean): Promise<void> {
  if (isEdit) {
    await deviceStore.update(formData)
    ElMessage.success('编辑成功')
  } else {
    await deviceStore.add(formData)
    ElMessage.success('新增成功')
  }
  formVisible.value = false
  applyFilter()
}

onMounted(async () => {
  await deviceStore.fetchList()
  await categoryStore.fetchList()
  applyFilter()
})
</script>

<style lang="scss" scoped>
.device-page {
  .search-bar {
    :deep(.el-input),
    :deep(.el-select) {
      margin-right: 0;
    }
  }
}
</style>
