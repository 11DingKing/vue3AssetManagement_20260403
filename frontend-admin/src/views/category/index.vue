<template>
  <div class="category-page">
    <div class="page-header">
      <h2 class="page-title">设备分类</h2>
      <el-button type="primary" :icon="Plus" @click="handleAdd">新增分类</el-button>
    </div>

    <div class="search-bar">
      <el-input
        v-model="searchKeyword"
        placeholder="搜索分类名称 / 编码"
        :prefix-icon="Search"
        clearable
        style="width: 280px"
      />
      <el-select
        v-model="searchStatus"
        placeholder="状态"
        clearable
        style="width: 140px"
      >
        <el-option label="启用" :value="1" />
        <el-option label="禁用" :value="0" />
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
        <el-table-column prop="name" label="分类名称" align="center" min-width="150" />
        <el-table-column prop="code" label="分类编码" align="center" width="140" />
        <el-table-column prop="description" label="描述" align="center" min-width="220" show-overflow-tooltip />
        <el-table-column prop="sort" label="排序" width="80" align="center" />
        <el-table-column prop="status" label="状态" width="100" align="center">
          <template #default="{ row }">
            <el-tag :type="row.status === 1 ? 'success' : 'info'" size="small" effect="light">
              {{ row.status === 1 ? '启用' : '禁用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="创建时间" align="center" width="170" />
        <el-table-column label="操作" width="160" align="center" fixed="right">
          <template #default="{ row }">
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

    <CategoryForm
      v-model:visible="formVisible"
      :edit-data="currentRow"
      @submit="handleSubmit"
    />
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { Plus, Search, Refresh } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useCategoryStore } from '@/stores/category'
import type { Category } from '@/types'
import CategoryForm from './CategoryForm.vue'

interface PaginationState {
  page: number
  size: number
}

const categoryStore = useCategoryStore()

const searchKeyword = ref<string>('')
const searchStatus = ref<number | null>(null)
const pagination = reactive<PaginationState>({ page: 1, size: 10 })
const formVisible = ref<boolean>(false)
const currentRow = ref<Category | null>(null)
const filteredData = ref<Category[]>([])
const tableLoading = ref<boolean>(false)

function applyFilter(): void {
  tableLoading.value = true
  let data = [...categoryStore.list]
  if (searchKeyword.value) {
    const kw = searchKeyword.value.toLowerCase()
    data = data.filter(category =>
      category.name.toLowerCase().includes(kw) || category.code.toLowerCase().includes(kw)
    )
  }
  if (searchStatus.value !== null) {
    data = data.filter(category => category.status === searchStatus.value)
  }
  filteredData.value = data.sort((a, b) => a.sort - b.sort)
  setTimeout(() => { tableLoading.value = false }, 300)
}

const pagedData = computed<Category[]>(() => {
  const start = (pagination.page - 1) * pagination.size
  return filteredData.value.slice(start, start + pagination.size)
})

function handleSearch(): void {
  pagination.page = 1
  applyFilter()
}

function handleReset(): void {
  searchKeyword.value = ''
  searchStatus.value = null
  pagination.page = 1
  applyFilter()
}

function handleAdd(): void {
  currentRow.value = null
  formVisible.value = true
}

function handleEdit(row: Category): void {
  currentRow.value = { ...row }
  formVisible.value = true
}

async function handleDelete(id: number): Promise<void> {
  try {
    await ElMessageBox.confirm('确定要删除此分类吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    await categoryStore.remove(id)
    ElMessage.success('删除成功')
    applyFilter()
  } catch {
    // 用户取消
  }
}

async function handleSubmit(formData: Category, isEdit: boolean): Promise<void> {
  if (isEdit) {
    await categoryStore.update(formData)
    ElMessage.success('编辑成功')
  } else {
    await categoryStore.add(formData)
    ElMessage.success('新增成功')
  }
  formVisible.value = false
  applyFilter()
}

onMounted(async () => {
  await categoryStore.fetchList()
  applyFilter()
})
</script>

<style lang="scss" scoped>
.category-page {
  .search-bar {
    :deep(.el-input),
    :deep(.el-select) {
      margin-right: 0;
    }
  }
}
</style>
