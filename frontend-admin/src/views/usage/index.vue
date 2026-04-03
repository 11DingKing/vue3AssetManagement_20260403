<template>
  <div class="usage-page">
    <div class="page-header">
      <h2 class="page-title">领用记录</h2>
      <el-button type="primary" :icon="Plus" @click="handleAdd">新增记录</el-button>
    </div>

    <div class="search-bar">
      <el-input v-model="searchForm.keyword" placeholder="搜索设备名称 / 领用人" :prefix-icon="Search" clearable style="width: 260px" />
      <el-select v-model="searchForm.status" placeholder="状态" clearable style="width: 140px">
        <el-option label="领用中" :value="1" />
        <el-option label="已归还" :value="2" />
      </el-select>
      <el-button type="primary" :icon="Search" @click="handleSearch">搜索</el-button>
      <el-button :icon="Refresh" @click="handleReset">重置</el-button>
    </div>

    <div class="table-wrapper">
      <el-table :data="pagedData" v-loading="tableLoading"   border max-height="400" style="width: 100%">
        <el-table-column prop="deviceCode" label="设备编号" width="150" align="center" />
        <el-table-column prop="deviceName" label="设备名称" min-width="180" align="center" show-overflow-tooltip />
        <el-table-column prop="borrower" label="领用人" width="100" align="center" />
        <el-table-column prop="departmentName" label="部门" width="120" align="center" />
        <el-table-column prop="borrowDate" label="领用日期" width="120" align="center" />
        <el-table-column prop="returnDate" label="应还日期" width="120" align="center" />
        <el-table-column prop="actualReturnDate" label="实还日期" width="120" align="center">
          <template #default="{ row }">{{ row.actualReturnDate || '-' }}</template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100" align="center">
          <template #default="{ row }">
            <el-tag :type="row.status === 1 ? 'warning' : 'success'" size="small">
              {{ row.status === 1 ? '领用中' : '已归还' }}
            </el-tag>
          </template>
        </el-table-column>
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
        <el-pagination v-model:current-page="pagination.page" v-model:page-size="pagination.size" :page-sizes="[10, 20, 50]" :total="filteredData.length" layout="total, sizes, prev, pager, next, jumper" background />
      </div>
    </div>

    <el-dialog v-model="formVisible" :title="isEdit ? '编辑记录' : '新增记录'" width="560px" :close-on-click-modal="false" @closed="resetForm">
      <el-form ref="formRef" :model="form" :rules="rules" label-width="90px">
        <el-form-item label="设备" prop="deviceId">
          <el-select v-model="form.deviceId" placeholder="请选择设备" filterable style="width: 100%" @change="onDeviceChange">
            <el-option v-for="d in deviceStore.list" :key="d.id" :label="`${d.code} - ${d.name}`" :value="d.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="领用人" prop="borrower"><el-input v-model="form.borrower" placeholder="请输入领用人" clearable /></el-form-item>
        <el-form-item label="部门" prop="departmentName"><el-input v-model="form.departmentName" placeholder="请输入部门" clearable /></el-form-item>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="领用日期" prop="borrowDate">
              <el-date-picker v-model="form.borrowDate" type="date" value-format="YYYY-MM-DD" placeholder="领用日期" style="width: 100%" @change="onBorrowDateChange" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="应还日期" prop="returnDate"><el-date-picker v-model="form.returnDate" type="date" value-format="YYYY-MM-DD" placeholder="应还日期" style="width: 100%" /></el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="实还日期" prop="actualReturnDate"><el-date-picker v-model="form.actualReturnDate" type="date" value-format="YYYY-MM-DD" placeholder="实还日期" style="width: 100%" /></el-form-item>
        <el-form-item label="状态"><el-radio-group v-model="form.status"><el-radio :value="1">领用中</el-radio><el-radio :value="2">已归还</el-radio></el-radio-group></el-form-item>
        <el-form-item label="备注"><el-input v-model="form.remark" type="textarea" :rows="2" placeholder="备注" /></el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="formVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="handleSubmit">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { Plus, Search, Refresh } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox, type FormInstance, type FormRules } from 'element-plus'
import { useUsageStore } from '@/stores/usage'
import { useDeviceStore } from '@/stores/device'
import type { Device, UsageRecord } from '@/types'

interface UsageSearchForm {
  keyword: string
  status: number | null
}

interface PaginationState {
  page: number
  size: number
}

const usageStore = useUsageStore()
const deviceStore = useDeviceStore()

const searchForm = reactive<UsageSearchForm>({ keyword: '', status: null })
const pagination = reactive<PaginationState>({ page: 1, size: 10 })
const filteredData = ref<UsageRecord[]>([])
const tableLoading = ref<boolean>(false)
const formVisible = ref<boolean>(false)
const isEdit = ref<boolean>(false)
const submitting = ref<boolean>(false)
const formRef = ref<FormInstance>()

const defaultForm = (): UsageRecord => ({ deviceId: null, deviceName: '', deviceCode: '', borrower: '', departmentName: '', borrowDate: '', returnDate: '', actualReturnDate: '', status: 1, remark: '' })
const form = reactive<UsageRecord>(defaultForm())

function validateReturnDate(_: unknown, value: string, callback: (error?: Error) => void): void {
  if (!value || !form.borrowDate) return callback()
  if (value < form.borrowDate) return callback(new Error('应还日期不能早于领用日期'))
  callback()
}

function validateActualReturnDate(_: unknown, value: string, callback: (error?: Error) => void): void {
  if (!value || !form.borrowDate) return callback()
  if (value < form.borrowDate) return callback(new Error('实还日期不能早于领用日期'))
  callback()
}

const rules: FormRules = {
  deviceId: [{ required: true, message: '请选择设备', trigger: 'change' }],
  borrower: [{ required: true, message: '请输入领用人', trigger: 'blur' }],
  borrowDate: [{ required: true, message: '请选择领用日期', trigger: 'change' }],
  returnDate: [{ validator: validateReturnDate, trigger: 'change' }],
  actualReturnDate: [{ validator: validateActualReturnDate, trigger: 'change' }]
}

function onDeviceChange(id: number): void {
  const device = deviceStore.list.find(item => item.id === id)
  if (device) {
    form.deviceName = device.name
    form.deviceCode = device.code
  }
}

function onBorrowDateChange(): void {
  if (form.returnDate) void formRef.value?.validateField('returnDate')
  if (form.actualReturnDate) void formRef.value?.validateField('actualReturnDate')
}

function applyFilter(): void {
  tableLoading.value = true
  let data = [...usageStore.list]
  if (searchForm.keyword) {
    const kw = searchForm.keyword.toLowerCase()
    data = data.filter(record => record.deviceName?.toLowerCase().includes(kw) || record.borrower?.toLowerCase().includes(kw))
  }
  if (searchForm.status !== null) data = data.filter(record => record.status === searchForm.status)
  filteredData.value = data.sort((a, b) => (b.id ?? 0) - (a.id ?? 0))
  setTimeout(() => { tableLoading.value = false }, 300)
}

const pagedData = computed<UsageRecord[]>(() => {
  const start = (pagination.page - 1) * pagination.size
  return filteredData.value.slice(start, start + pagination.size)
})

function handleSearch(): void { pagination.page = 1; applyFilter() }
function handleReset(): void { searchForm.keyword = ''; searchForm.status = null; pagination.page = 1; applyFilter() }
function handleAdd(): void { isEdit.value = false; Object.assign(form, defaultForm()); formVisible.value = true }
function handleEdit(row: UsageRecord): void { isEdit.value = true; Object.assign(form, { ...row }); formVisible.value = true }
function resetForm(): void { Object.assign(form, defaultForm()); formRef.value?.resetFields() }

async function handleDelete(id: number): Promise<void> {
  try {
    await ElMessageBox.confirm('确定删除此记录吗？', '提示', { type: 'warning', confirmButtonText: '确定', cancelButtonText: '取消' })
    await usageStore.remove(id)
    ElMessage.success('删除成功')
    applyFilter()
  } catch {
    // cancel
  }
}

async function handleSubmit(): Promise<void> {
  const valid = await formRef.value?.validate().catch(() => false)
  if (!valid) return
  submitting.value = true
  try {
    if (isEdit.value) {
      await usageStore.update({ ...form })
      ElMessage.success('编辑成功')
    } else {
      await usageStore.add({ ...form })
      ElMessage.success('新增成功')
    }
    formVisible.value = false
    applyFilter()
  } finally {
    submitting.value = false
  }
}

onMounted(async () => {
  await Promise.all([usageStore.fetchList(), deviceStore.fetchList()])
  applyFilter()
})
</script>
